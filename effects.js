// Decoration only: without WebGL 2 the page keeps its plain backgrounds and images.
const createShader = (parent, fragment, maxScale) => {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;

  const program = gl.createProgram();
  const vertex = "#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}";
  [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, `#version 300 es\nprecision highp float;out vec4 color;${fragment}`]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Shader skipped", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  canvas.className = "shader";
  canvas.setAttribute("aria-hidden", "true");
  parent.prepend(canvas);
  canvas.addEventListener("webglcontextlost", () => canvas.remove());

  return {
    gl,
    canvas,
    set: (name, ...values) => gl[`uniform${values.length}f`](gl.getUniformLocation(program, name), ...values),
    draw() {
      const scale = Math.min(window.devicePixelRatio, maxScale);
      const width = Math.round(canvas.clientWidth * scale);
      const height = Math.round(canvas.clientHeight * scale);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      this.set("size", width, height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
};

// Calls step(seconds) on every frame while the element is on screen.
const animateWhileVisible = (element, step) => {
  let frame = 0;
  let last = 0;
  const loop = (now) => {
    step(Math.min((now - last) / 1000, 0.1));
    last = now;
    frame = window.requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    window.cancelAnimationFrame(frame);
    if (!entry.isIntersecting) return;
    last = performance.now();
    frame = window.requestAnimationFrame(loop);
  }).observe(element);
};

const noise = `
  float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}`;

const contours = `
  uniform vec2 size,pointer;uniform float time,strength,quiet;${noise}
  void main(){
    vec2 uv=gl_FragCoord.xy/size;
    vec2 p=gl_FragCoord.xy/size.y;
    float near=exp(-dot(p-pointer,p-pointer)*14.)*strength;
    vec2 q=p*1.7+vec2(time*.05,-time*.03);
    float height=noise(q+noise(q*1.6-time*.04)*1.4)+.35*noise(q*2.3+time*.06)+near*.55;
    float level=height*11.;
    float line=1.-smoothstep(.5,1.6,abs(fract(level)-.5)/fwidth(level));
    float light=.16+.34*smoothstep(.45,1.1,height)+near*.5;
    light*=mix(quiet,1.,smoothstep(.15,.85,uv.x))*smoothstep(0.,.22,uv.y);
    float a=line*light+near*.07;
    color=vec4(vec3(.784,1.,.278)*a,a);
  }`;

const addContours = (parent, quiet, speed) => {
  const shader = createShader(parent, contours, 1.5);
  if (!shader) return;
  const pointer = { x: 0.5, y: 0.5, toX: 0.5, toY: 0.5, strength: 0, on: 0 };
  let time = 20;

  const step = (seconds) => {
    const ease = 1 - Math.exp(-seconds * 6);
    time += seconds * speed();
    pointer.x += (pointer.toX - pointer.x) * ease;
    pointer.y += (pointer.toY - pointer.y) * ease;
    pointer.strength += (pointer.on - pointer.strength) * ease;
    shader.set("time", time);
    shader.set("pointer", pointer.x, pointer.y);
    shader.set("strength", pointer.strength);
    shader.set("quiet", quiet);
    shader.draw();
  };

  if (prefersReducedMotion) {
    new ResizeObserver(() => step(0)).observe(parent);
    return;
  }
  parent.addEventListener("pointermove", (event) => {
    const box = shader.canvas.getBoundingClientRect();
    pointer.toX = (event.clientX - box.left) / box.height;
    pointer.toY = (box.bottom - event.clientY) / box.height;
    pointer.on = 1;
  });
  ["pointerleave", "pointercancel"].forEach((type) => parent.addEventListener(type, () => { pointer.on = 0; }));
  animateWhileVisible(parent, step);
};

const heroSection = document.querySelector(".hero");
const speedPanel = document.querySelector("[data-speed-demo]");
if (heroSection) addContours(heroSection, 0.2, () => 1.6);
// The panel flows at the speed chosen on the slider.
if (speedPanel) addContours(speedPanel, 0.6, () => 1.6 * Number(speedPanel.querySelector("input").value));

// Shows the image in the site color and lets the real colors through around the pointer.
const reveal = `
  uniform sampler2D image;uniform vec2 size,pointer,cover,offset;uniform float radius,time;${noise}
  vec3 tone(float l){
    vec3 a=vec3(.04,.05,.045),b=vec3(.11,.135,.10),c=vec3(.25,.31,.19),d=vec3(.50,.60,.36),e=vec3(.86,.94,.70);
    l*=4.;return l<1.?mix(a,b,l):l<2.?mix(b,c,l-1.):l<3.?mix(c,d,l-2.):mix(d,e,l-3.);
  }
  void main(){
    vec2 uv=vec2(gl_FragCoord.x,size.y-gl_FragCoord.y)/size;
    vec2 p=uv*size/size.y;
    float edge=distance(p,pointer)+(noise(p*5.+time*.5)-.5)*.22;
    float open=1.-smoothstep(radius-.05,radius,edge);
    float rim=open*(1.-open)*4.;
    vec3 real=texture(image,uv*cover+offset+rim*.012).rgb;
    color=vec4(mix(tone(dot(real,vec3(.213,.715,.072))),real,open)+vec3(.784,1.,.278)*rim*.35,1.);
  }`;

const addReveal = (image) => {
  const media = image.parentElement;
  const shader = createShader(media, reveal, 2);
  if (!shader) return;
  const { gl } = shader;
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((wrap) => gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE));
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

  let radius = 0;
  let target = 0;
  let time = 0;
  let drawnSize = "";
  let pointer = [0.5, 0.5];

  if (hasFinePointer) {
    media.addEventListener("pointermove", (event) => {
      const box = media.getBoundingClientRect();
      pointer = [(event.clientX - box.left) / box.height, (event.clientY - box.top) / box.height];
      target = 0.42;
    });
    media.addEventListener("pointerleave", () => { target = 0; });
  } else {
    // A phone has no hover, so the colors open when the image reaches the middle of the screen.
    new IntersectionObserver(([entry]) => {
      pointer = [media.clientWidth / media.clientHeight / 2, 0.5];
      target = entry.isIntersecting ? 1.4 : 0;
    }, { rootMargin: "-45% 0px" }).observe(media);
  }

  animateWhileVisible(media, (seconds) => {
    const currentSize = `${media.clientWidth}x${media.clientHeight}`;
    if (radius === 0 && target === 0 && drawnSize === currentSize) return;
    drawnSize = currentSize;
    radius += (target - radius) * (1 - Math.exp(-seconds * (hasFinePointer ? 5 : 2.2)));
    if (target === 0 && radius < 0.005) radius = 0;
    time += seconds;

    // Same framing as object-fit: cover with this image's object-position.
    const boxRatio = media.clientWidth / media.clientHeight;
    const imageRatio = image.naturalWidth / image.naturalHeight;
    const cover = [Math.min(1, boxRatio / imageRatio), Math.min(1, imageRatio / boxRatio)];
    const position = getComputedStyle(image).objectPosition.split(" ").map((value) => parseFloat(value) / 100);
    shader.set("cover", ...cover);
    shader.set("offset", (1 - cover[0]) * position[0], (1 - cover[1]) * position[1]);
    shader.set("pointer", ...pointer);
    shader.set("radius", radius === 0 ? -1 : radius);
    shader.set("time", time);
    shader.draw();
  });
};

if (!prefersReducedMotion) {
  document.querySelectorAll("[data-reveal-color]").forEach((image) => {
    const start = () => addReveal(image);
    if (image.complete && image.naturalWidth) start();
    else image.addEventListener("load", start, { once: true });
  });
}
