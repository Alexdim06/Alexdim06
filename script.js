const menuBtn = document.getElementById("menuBtn");
const siteNav = document.getElementById("siteNav");
const navLinks = document.querySelectorAll(".site-nav a");
const yearEl = document.getElementById("year");
const isBulgarian = document.documentElement.lang === "bg";
const t = (en, bg) => (isBulgarian ? bg : en);
const closeMenu = () => {
  if (!menuBtn || !siteNav) return;
  siteNav.classList.remove("open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", t("Open navigation menu", "Отвори менюто"));
};

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

if (menuBtn && siteNav) {
  menuBtn.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    menuBtn.setAttribute("aria-label", isOpen ? t("Close navigation menu", "Затвори менюто") : t("Open navigation menu", "Отвори менюто"));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuBtn.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (!siteNav.contains(event.target) && !menuBtn.contains(event.target)) {
      closeMenu();
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

const revealItems = document.querySelectorAll(".reveal");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${Math.min(index * 18, 140)}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const scrollProgress = document.getElementById("scrollProgress");

if (scrollProgress) {
  const updateScrollProgress = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    scrollProgress.style.width = `${Math.min(progress * 100, 100)}%`;
  };

  updateScrollProgress();
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
}

const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

if (hasFinePointer && !prefersReducedMotion) {
  let pointerFrame;

  window.addEventListener(
    "pointermove",
    (event) => {
      if (pointerFrame) return;

      pointerFrame = window.requestAnimationFrame(() => {
        document.body.classList.add("pointer-active");
        document.body.style.setProperty("--cursor-x", `${event.clientX}px`);
        document.body.style.setProperty("--cursor-y", `${event.clientY}px`);
        pointerFrame = null;
      });
    },
    { passive: true }
  );

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${event.clientX - bounds.left}px`);
      card.style.setProperty("--mouse-y", `${event.clientY - bounds.top}px`);
    });
  });

  const portrait = document.querySelector(".portrait-frame");

  if (portrait) {
    portrait.addEventListener("pointermove", (event) => {
      const bounds = portrait.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      portrait.style.setProperty("--portrait-rx", `${y * -4}deg`);
      portrait.style.setProperty("--portrait-ry", `${x * 5}deg`);
    });

    portrait.addEventListener("pointerleave", () => {
      portrait.style.setProperty("--portrait-rx", "0deg");
      portrait.style.setProperty("--portrait-ry", "0deg");
    });
  }

  document.querySelectorAll("[data-tilt-card]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.transform = `rotateX(${y * -6}deg) rotateY(${x * 8}deg)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("transform");
    });
  });

  document.querySelectorAll(".btn, .nav-cta, .contact-email").forEach((control) => {
    control.addEventListener("pointermove", (event) => {
      const bounds = control.getBoundingClientRect();
      const x = (event.clientX - (bounds.left + bounds.width / 2)) * 0.12;
      const y = (event.clientY - (bounds.top + bounds.height / 2)) * 0.12;
      control.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });

    control.addEventListener("pointerleave", () => {
      control.style.removeProperty("transform");
    });
  });
}

const setScrolledState = () => {
  document.body.classList.toggle("scrolled", window.scrollY > 18);
};

setScrolledState();
window.addEventListener("scroll", setScrolledState, { passive: true });

const sectionLinks = new Map(
  [...navLinks]
    .filter((link) => link.hash)
    .map((link) => [link.hash.slice(1), link])
);
const trackedSections = document.querySelectorAll("main section[id]");

if ("IntersectionObserver" in window && sectionLinks.size) {
  const activeSectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        navLinks.forEach((link) => link.classList.remove("active"));
        sectionLinks.get(entry.target.id)?.classList.add("active");
      });
    },
    { rootMargin: "-32% 0px -58% 0px", threshold: 0 }
  );

  trackedSections.forEach((section) => activeSectionObserver.observe(section));
}

const counters = document.querySelectorAll("[data-count]");

if ("IntersectionObserver" in window && counters.length && !prefersReducedMotion) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const counter = entry.target;
        const target = Number(counter.dataset.count);
        const suffix = counter.dataset.suffix || "";
        const startedAt = performance.now();
        const duration = 900;

        const updateCounter = (now) => {
          const progress = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = `${Math.round(target * eased)}${suffix}`;
          if (progress < 1) {
            window.requestAnimationFrame(updateCounter);
          }
        };

        window.requestAnimationFrame(updateCounter);
        observer.unobserve(counter);
      });
    },
    { threshold: 0.8 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

const clockEl = document.querySelector("[data-sofia-clock]");

if (clockEl) {
  const updateSofiaClock = () => {
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Sofia",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date());

    clockEl.textContent = `${t("Sofia", "София")} · ${time}`;
  };

  updateSofiaClock();
  window.setInterval(updateSofiaClock, 30000);
}

const feedEl = document.querySelector("[data-feed]");
const feedTimeEl = document.querySelector("[data-feed-time]");
const feedMessages = [
  "Deployment completed",
  "Workflow synced",
  "Analytics event received",
  "Team update delivered"
];

const uveDemo = document.querySelector("[data-extension-demo]");

if (uveDemo) {
  const tabs = [...uveDemo.querySelectorAll("[data-demo-tab]")];
  const panels = [...uveDemo.querySelectorAll("[data-demo-panel]")];
  const indicator = uveDemo.querySelector("[data-demo-tab-indicator]");
  const settings = uveDemo.querySelector("[data-demo-settings]");
  const settingsBtn = uveDemo.querySelector("[data-demo-settings-toggle]");
  const powerBtn = uveDemo.querySelector("[data-demo-power]");
  const speedBadge = uveDemo.querySelector("[data-demo-speed-badge]");
  const volumeValue = uveDemo.querySelector("[data-demo-volume-value]");
  const volumeZone = uveDemo.querySelector("[data-demo-volume-zone]");
  const volumeWrap = uveDemo.querySelector(".extension-volume");
  const volumeInput = uveDemo.querySelector("[data-demo-volume]");
  const statusText = uveDemo.querySelector("[data-demo-status-text]");
  const overline = uveDemo.querySelector("[data-demo-overline]");
  let speed = 2;

  const prettySpeed = (value) => `${value.toFixed(2)}×`;

  const setTab = (name) => {
    const index = Math.max(tabs.findIndex((tab) => tab.dataset.demoTab === name), 0);
    tabs.forEach((tab, tabIndex) => {
      const active = tabIndex === index;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.demoPanel !== name;
    });
    if (settings) settings.hidden = true;
    if (settingsBtn) settingsBtn.setAttribute("aria-expanded", "false");
    if (indicator) indicator.style.setProperty("--tab-index", String(index));
  };

  const setSpeed = (value) => {
    speed = Math.min(16, Math.max(0.1, Math.round(value * 100) / 100));
    if (speedBadge) speedBadge.textContent = prettySpeed(speed);
    uveDemo.querySelectorAll("[data-demo-speed]").forEach((button) => {
      button.classList.toggle("is-active", Number(button.dataset.demoSpeed) === speed);
    });
  };

  const setVolume = (value) => {
    const numeric = Number(value);
    const percent = numeric <= 1 ? numeric * 60 : 60 + ((numeric - 1) / 5) * 40;
    volumeWrap?.style.setProperty("--range-percent", `${percent}%`);
    if (volumeValue) volumeValue.textContent = `${Math.round(numeric * 100)}%`;
    if (volumeZone) {
      const zone = numeric === 0 ? "Mute" : numeric <= 1 ? "Player" : "Boost";
      volumeZone.textContent = zone;
      volumeZone.dataset.zone = zone.toLowerCase();
    }
    volumeWrap?.classList.toggle("is-boosted", numeric > 1);
    volumeWrap?.classList.toggle("is-muted", numeric === 0);
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => setTab(tab.dataset.demoTab));
  });

  uveDemo.querySelectorAll("[data-demo-speed]").forEach((button) => {
    button.addEventListener("click", () => setSpeed(Number(button.dataset.demoSpeed)));
  });

  uveDemo.querySelectorAll("[data-demo-step]").forEach((button) => {
    button.addEventListener("click", () => setSpeed(speed + Number(button.dataset.demoStep)));
  });

  uveDemo.querySelectorAll("[data-demo-template]").forEach((button) => {
    button.addEventListener("click", () => {
      uveDemo.querySelectorAll("[data-demo-template]").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      setSpeed(Number(button.dataset.speed));
      if (volumeInput) {
        volumeInput.value = button.dataset.volume;
        setVolume(button.dataset.volume);
      }
      const label = uveDemo.querySelector("[data-demo-template-label]");
      if (label) label.textContent = button.childNodes[0].textContent.trim();
    });
  });

  volumeInput?.addEventListener("input", () => setVolume(volumeInput.value));

  powerBtn?.addEventListener("click", () => {
    const enabled = !uveDemo.classList.contains("is-demo-disabled");
    uveDemo.classList.toggle("is-demo-disabled", enabled);
    powerBtn.classList.toggle("is-on", !enabled);
    powerBtn.setAttribute("aria-pressed", String(!enabled));
    if (statusText) statusText.textContent = enabled ? "Enhancements paused" : "Enhancements enabled";
    if (overline) overline.textContent = enabled ? "PAUSED ON THIS PAGE" : "ACTIVE ON THIS PAGE";
  });

  settingsBtn?.addEventListener("click", () => {
    if (!settings) return;
    const open = settings.hidden;
    settings.hidden = !open;
    panels.forEach((panel) => {
      panel.hidden = open ? true : panel.dataset.demoPanel !== "controls";
    });
    settingsBtn.setAttribute("aria-expanded", String(open));
  });

  uveDemo.querySelectorAll("[data-demo-switch]").forEach((button) => {
    button.addEventListener("click", () => {
      const on = button.classList.toggle("is-on");
      button.setAttribute("aria-pressed", String(on));
    });
  });

  uveDemo.querySelector("[data-demo-subtitle-find]")?.addEventListener("click", () => {
    const status = uveDemo.querySelector("[data-demo-subtitle-status]");
    if (status) status.textContent = "Found 3 caption tracks on this page.";
  });

  uveDemo.querySelector("[data-demo-subtitle-apply]")?.addEventListener("click", () => {
    const status = uveDemo.querySelector("[data-demo-subtitle-status]");
    if (status) status.textContent = "Applied selected captions.";
  });

  uveDemo.querySelector("[data-demo-subtitle-search]")?.addEventListener("click", () => {
    const status = uveDemo.querySelector("[data-demo-subtitle-status]");
    if (status) status.textContent = "OpenSubtitles search ready for this title.";
  });

  setTab("controls");
  setVolume(volumeInput?.value || 1);
}

if (feedEl && !prefersReducedMotion) {
  let feedIndex = 0;
  const feedParent = feedEl.closest(".dashboard-feed");

  window.setInterval(() => {
    feedIndex = (feedIndex + 1) % feedMessages.length;
    feedParent?.classList.add("is-swapping");

    window.setTimeout(() => {
      const marker = feedEl.querySelector("i");
      feedEl.textContent = "";
      if (marker) feedEl.append(marker);
      feedEl.append(` ${feedMessages[feedIndex]}`);
      if (feedTimeEl) feedTimeEl.textContent = "just now";
      feedParent?.classList.remove("is-swapping");
    }, 220);
  }, 3200);
}

const speedDemo = document.querySelector("[data-speed-demo]");

if (speedDemo) {
  const range = speedDemo.querySelector("input");
  const bars = [...speedDemo.querySelectorAll("[data-speed-wave] i")];
  const clipSeconds = 60;
  let position = 0;
  let last = 0;
  let visible = false;

  bars.forEach((bar, index) => {
    const height = index % 12 > 9 ? 8 : 25 + 70 * Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.63));
    bar.style.height = `${height}%`;
  });

  const drawBars = () => bars.forEach((bar, index) => bar.classList.toggle("played", index / bars.length < position));

  const showSpeed = () => {
    const speed = Number(range.value);
    const minutes = 60 / speed;
    const time = minutes < 10 ? minutes.toFixed(1).replace(".0", "") : Math.round(minutes);
    speedDemo.querySelector("[data-speed-value]").textContent = `${speed.toFixed(2)}×`;
    speedDemo.querySelector("[data-speed-note]").textContent = t(`A 60-minute lecture takes ${time} minutes.`, `Лекция от 60 минути отнема ${String(time).replace(".", ",")} минути.`);
    range.setAttribute("aria-valuetext", t(`${speed.toFixed(2)} times speed`, `Скорост ${speed.toFixed(2)} пъти`));
  };

  const play = (now) => {
    if (!visible) return;
    position = (position + ((now - last) / 1000) * (Number(range.value) / clipSeconds)) % 1;
    last = now;
    drawBars();
    window.requestAnimationFrame(play);
  };

  range.addEventListener("input", showSpeed);
  showSpeed();

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    position = 0.4;
    drawBars();
  } else {
    new IntersectionObserver(([entry]) => {
      const wasVisible = visible;
      visible = entry.isIntersecting;
      if (visible && !wasVisible) {
        last = performance.now();
        window.requestAnimationFrame(play);
      }
    }).observe(speedDemo);
  }
}

const reaction = document.querySelector("[data-reaction]");

if (reaction) {
  const proTime = 281;
  const shareBtn = document.querySelector("[data-share]");
  const shareLabel = shareBtn.textContent;
  let timer;
  let shownAt = 0;
  let result = 0;

  const show = (state, title, hint) => {
    reaction.dataset.state = state;
    shareBtn.hidden = state !== "done";
    shareBtn.textContent = shareLabel;
    reaction.querySelector("[data-reaction-title]").textContent = title;
    reaction.querySelector("[data-reaction-hint]").textContent = hint;
  };

  const press = (now) => {
    if (reaction.dataset.state === "go") {
      if (!shownAt) return;
      const time = Math.max(1, Math.round(now - shownAt));
      const gap = time - proTime;
      const verdict = gap < 0
        ? t("You beat the pro!", "Изпревари професионалиста!")
        : gap === 0
          ? t("Exactly as fast as the pro.", "Точно колкото професионалиста.")
          : t(`The pro was ${gap} ms faster.`, `Професионалистът е с ${gap} ms по-бърз.`);
      result = time;
      show("done", `${time} ms`, `${verdict} ${t("Press to try again", "Натисни за нов опит")}`);
    } else if (reaction.dataset.state === "wait") {
      window.clearTimeout(timer);
      show("early", t("Too early", "Твърде рано"), t("Wait for the color. Press to try again", "Изчакай цвета. Натисни за нов опит"));
    } else {
      show("wait", t("Wait for it…", "Изчакай…"), t("Press when the panel turns lime", "Натисни, когато полето светне"));
      timer = window.setTimeout(() => {
        shownAt = 0;
        show("go", t("Now!", "Сега!"), t("Press!", "Натисни!"));
        window.requestAnimationFrame((frame) => { shownAt = frame; });
      }, 1200 + Math.random() * 2000);
    }
  };

  const drawResult = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const pen = canvas.getContext("2d");
    const write = (text, x, y, size, color, weight = 800) => {
      pen.fillStyle = color;
      do pen.font = `${weight} ${size}px Manrope, sans-serif`;
      while (pen.measureText(text).width > 1000 - x && (size -= 4) > 20);
      pen.fillText(text, x, y);
    };
    pen.fillStyle = "#0b0d0c";
    pen.fillRect(0, 0, 1080, 1350);
    pen.fillStyle = "#c8ff47";
    pen.fillRect(0, 0, 1080, 16);
    write(t("My reaction time", "Моята реакция"), 80, 170, 56, "#f3f1e9", 700);
    write(`${result} ms`, 70, 440, 270, "#c8ff47");
    const longest = Math.max(result, proTime);
    [[t("Me", "Аз"), result, "#c8ff47"], [t("A pro", "Професионалист"), proTime, "#5b6354"]].forEach(([name, time, color], row) => {
      const y = 580 + row * 170;
      write(`${name}, ${time} ms`, 80, y, 40, "#f3f1e9", 600);
      pen.fillStyle = color;
      pen.fillRect(80, y + 28, (920 * time) / longest, 56);
    });
    write(t("Can you beat me?", "Можеш ли по-бързо?"), 80, 1060, 96, "#f3f1e9");
    write("alexdim06.github.io/Alexdim06", 80, 1190, 46, "#c8ff47", 700);
    write(t("Made by Aleksandar Dimitrov", "Направено от Александър Димитров"), 80, 1260, 36, "#a5a69f", 600);
    return new Promise((resolve) => { canvas.toBlob(resolve, "image/png"); });
  };

  shareBtn.addEventListener("click", async () => {
    const blob = await drawResult();
    const file = new File([blob], `reaction-${result}-ms.png`, { type: "image/png" });
    const url = `https://alexdim06.github.io/Alexdim06/${t("", "bg/")}#beat-281`;
    const data = { files: [file], text: t(`I reacted in ${result} ms. Can you beat me? ${url}`, `Реагирах за ${result} ms. Можеш ли по-бързо? ${url}`) };

    if (navigator.canShare?.(data)) {
      try {
        await navigator.share(data);
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    shareBtn.textContent = t("Picture saved", "Картинката е запазена");
  });

  // React on press, not release, so the time is honest. Start on click, so scrolling past on a phone does nothing.
  let handled = false;
  reaction.addEventListener("pointerdown", (event) => {
    handled = event.button === 0 && ["wait", "go"].includes(reaction.dataset.state);
    if (handled) press(event.timeStamp);
  });
  reaction.addEventListener("click", (event) => {
    if (!handled) press(event.timeStamp);
    handled = false;
  });
  reaction.addEventListener("keydown", (event) => {
    if (event.key !== " " && event.key !== "Enter") return;
    event.preventDefault();
    if (!event.repeat) press(event.timeStamp);
  });
  reaction.addEventListener("keyup", (event) => {
    if (event.key === " ") event.preventDefault();
  });
}

// Conway's Game of Life on a grid whose edges wrap around. Cells are 0 or 1.
const nextGeneration = (cells, columns) => {
  const rows = cells.length / columns;
  return cells.map((alive, index) => {
    const x = index % columns;
    const y = (index - x) / columns;
    let neighbours = -alive;
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        neighbours += cells[((y + dy + rows) % rows) * columns + ((x + dx + columns) % columns)];
      }
    }
    return neighbours === 3 || (alive && neighbours === 2) ? 1 : 0;
  });
};

const life = document.querySelector("[data-life]");

if (life) {
  const cellSize = 12;
  const pen = life.getContext("2d");
  const toggle = document.querySelector("[data-life-toggle]");
  let columns = 0;
  let cells = new Uint8Array();
  let playing = !prefersReducedMotion;
  let visible = false;

  const draw = () => {
    pen.clearRect(0, 0, life.width, life.height);
    pen.fillStyle = "#c8ff47";
    cells.forEach((alive, index) => {
      if (alive) pen.fillRect((index % columns) * cellSize + 1, Math.floor(index / columns) * cellSize + 1, cellSize - 2, cellSize - 2);
    });
  };
  const shuffle = () => {
    cells = cells.map(() => (Math.random() < 0.22 ? 1 : 0));
    draw();
  };
  const showState = () => {
    toggle.textContent = playing ? t("Pause", "Пауза") : t("Play", "Пусни");
  };

  new ResizeObserver(() => {
    if (life.width === life.clientWidth && life.height === life.clientHeight) return;
    life.width = life.clientWidth;
    life.height = life.clientHeight;
    columns = Math.max(3, Math.floor(life.width / cellSize));
    cells = new Uint8Array(columns * Math.max(3, Math.floor(life.height / cellSize)));
    shuffle();
  }).observe(life);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  }).observe(life);

  setInterval(() => {
    if (!playing || !visible || document.hidden) return;
    cells = nextGeneration(cells, columns);
    draw();
  }, 120);

  life.addEventListener("click", (event) => {
    const x = Math.floor(event.offsetX / cellSize);
    const y = Math.floor(event.offsetY / cellSize);
    const rows = cells.length / columns;
    [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]].forEach(([dx, dy]) => {
      cells[((y + dy) % rows) * columns + ((x + dx) % columns)] = 1;
    });
    draw();
  });
  toggle.addEventListener("click", () => {
    playing = !playing;
    showState();
  });
  document.querySelector("[data-life-shuffle]").addEventListener("click", shuffle);
  showState();
}
