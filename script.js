const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function setupHeroCanvas() {
  const canvas = document.querySelector("[data-hero-canvas]");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;

  let width = 0;
  let height = 0;
  let frameId = 0;

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, bounds.width);
    height = Math.max(1, bounds.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const drawRibbon = (time, offset, color, amplitude) => {
    const t = time * 0.00022 + offset;
    context.beginPath();
    for (let index = 0; index <= 170; index += 1) {
      const progress = index / 170;
      const x = progress * width;
      const wave = Math.sin(progress * Math.PI * 2.1 + t) * amplitude;
      const ripple = Math.cos(progress * Math.PI * 6 - t * 1.7) * amplitude * 0.13;
      const y = height * 0.5 + wave + ripple;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.strokeStyle = color;
    context.lineWidth = 1.2;
    context.stroke();
  };

  const draw = (time = 0) => {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = "screen";
    drawRibbon(time, 0, "rgba(255,230,107,.52)", height * 0.14);
    drawRibbon(time, 2.1, "rgba(255,138,177,.44)", height * 0.22);
    drawRibbon(time, 4.2, "rgba(146,214,255,.4)", height * 0.19);
    context.globalCompositeOperation = "source-over";
    if (!reduceMotion.matches) frameId = window.requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener("resize", resize, { passive: true });
  reduceMotion.addEventListener?.("change", () => {
    window.cancelAnimationFrame(frameId);
    draw();
  });
}

function setupPrimaryNavigation() {
  const nav = document.querySelector(".nav-pill");
  if (!nav) return;

  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const entries = links
    .map((link) => {
      const target = document.querySelector(link.getAttribute("href"));
      return target ? { link, target } : null;
    })
    .filter(Boolean);

  if (!entries.length) return;

  let frame = 0;

  const setActive = (activeLink) => {
    links.forEach((link) => {
      if (link === activeLink) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  const updateActiveLink = () => {
    frame = 0;
    const navBottom = nav.getBoundingClientRect().bottom;
    const marker = window.scrollY + navBottom + 18;
    let activeEntry = entries[0];

    entries.forEach((entry) => {
      if (entry.target.offsetTop <= marker) activeEntry = entry;
    });

    if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight) {
      activeEntry = entries[entries.length - 1];
    }
    setActive(activeEntry.link);
  };

  const scheduleUpdate = () => {
    if (frame) return;
    frame = window.requestAnimationFrame(updateActiveLink);
  };

  links.forEach((link) => {
    link.addEventListener("click", () => {
      setActive(link);
      window.requestAnimationFrame(scheduleUpdate);
    });
  });

  updateActiveLink();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
  window.addEventListener("hashchange", scheduleUpdate);
}

function setupHeroScroll() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const onScroll = () => {
    const {top, height} = hero.getBoundingClientRect();
    hero.style.setProperty("--hero-scroll", reduceMotion.matches ? 0 : clamp(-top / height));
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  reduceMotion.addEventListener?.("change", onScroll);
}

function setupCaseReveal() {
  if (!document.body.classList.contains("case-page")) return;
  const targets = [...document.querySelectorAll(".case-section__head, .case-step, .metric, .gallery-item, .phone-card, .compare-grid > figure")];
  if (!targets.length || reduceMotion.matches) return;

  targets.forEach((target, index) => {
    target.dataset.reveal = "";
    target.style.transitionDelay = `${Math.min(index % 5, 4) * 55}ms`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-revealed");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8%", threshold: 0.08 });

  targets.forEach((target) => observer.observe(target));
}

setupHeroCanvas();
setupPrimaryNavigation();
setupHeroScroll();
setupCaseReveal();
