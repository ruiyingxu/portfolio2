const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const cursor = document.querySelector(".cursor");
const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");
const cursorLabel = document.querySelector(".cursor-label");
const intro = document.querySelector(".intro");
const cursorGallery = document.querySelector(".cursor-gallery");
const heroSection = document.querySelector(".hero");

menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  mobileMenu.classList.toggle("is-open", !isOpen);
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
  });
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
const yearElement = document.querySelector("#year");
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

const initBorderGlowCards = (selector) => {
  const cards = document.querySelectorAll(selector);

  const getEdgeProximity = (element, x, y) => {
    const width = element.clientWidth;
    const height = element.clientHeight;
    const centerX = width / 2;
    const centerY = height / 2;
    const dx = x - centerX;
    const dy = y - centerY;
    let kx = Infinity;
    let ky = Infinity;

    if (dx !== 0) {
      kx = centerX / Math.abs(dx);
    }

    if (dy !== 0) {
      ky = centerY / Math.abs(dy);
    }

    return Math.min(Math.max(1 / Math.min(kx, ky), 0), 1);
  };

  const getCursorAngle = (element, x, y) => {
    const centerX = element.clientWidth / 2;
    const centerY = element.clientHeight / 2;
    const dx = x - centerX;
    const dy = y - centerY;

    if (dx === 0 && dy === 0) {
      return 45;
    }

    let degrees = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
    if (degrees < 0) {
      degrees += 360;
    }

    return degrees;
  };

  cards.forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const edge = getEdgeProximity(card, x, y);
      const angle = getCursorAngle(card, x, y);

      card.style.setProperty("--edge-proximity", `${(edge * 100).toFixed(3)}`);
      card.style.setProperty("--cursor-angle", `${angle.toFixed(3)}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--edge-proximity", "0");
    });
  });
};

if (window.matchMedia("(pointer: fine)").matches) {
  initBorderGlowCards(".about-fact-card");
  initBorderGlowCards(".about-tool-pill");
  initBorderGlowCards(".contact-form-card");
}

const initProcessStickyReveal = () => {
  const layouts = document.querySelectorAll(".process-sticky-layout");

  layouts.forEach((layout) => {
    const steps = [...layout.querySelectorAll(".process-step")];
    const visuals = [...layout.querySelectorAll(".process-visual-card")];

    if (!steps.length || !visuals.length) {
      return;
    }

    const setActive = (index) => {
      steps.forEach((step, stepIndex) => {
        step.classList.toggle("is-active", stepIndex === index);
      });

      visuals.forEach((visual, visualIndex) => {
        visual.classList.toggle("is-active", visualIndex === index);
      });
    };

    setActive(0);

    if (window.matchMedia("(max-width: 900px)").matches) {
      return;
    }

    const stepObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visibleEntries.length) {
          return;
        }

        const activeIndex = steps.indexOf(visibleEntries[0].target);
        if (activeIndex >= 0) {
          setActive(activeIndex);
        }
      },
      {
        threshold: [0.35, 0.55, 0.75],
        rootMargin: "-12% 0px -28% 0px"
      }
    );

    steps.forEach((step) => stepObserver.observe(step));
  });
};

initProcessStickyReveal();

window.addEventListener("load", () => {
  const isHomePage = document.body.dataset.page === "home";
  const readyDelay = isHomePage ? 1540 : 1180;
  const introHideDelay = isHomePage ? 1860 : 1950;

  window.setTimeout(() => document.body.classList.replace("is-loading", "is-ready"), readyDelay);
  window.setTimeout(() => {
    if (intro) {
      intro.style.display = "none";
    }
  }, introHideDelay);
});

if (window.matchMedia("(pointer: fine)").matches && cursor) {
  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;
  let lastTrailX = -1000;
  let lastTrailY = -1000;
  let trailIndex = 0;
  let trailTicking = false;

  const parseColor = (value) => {
    if (!value || value === "transparent") {
      return null;
    }

    const rgbaMatch = value.match(/rgba?\(([^)]+)\)/i);
    if (rgbaMatch) {
      const channels = rgbaMatch[1]
        .replace(/\//g, " ")
        .replace(/,/g, " ")
        .split(/\s+/)
        .filter(Boolean)
        .map((channel, index) => {
          if (channel.endsWith("%")) {
            const percentage = Number.parseFloat(channel);
            return index < 3 ? percentage * 2.55 : percentage / 100;
          }
          return Number(channel);
        });
      if (channels.slice(0, 3).some(Number.isNaN)) {
        return null;
      }
      const alphaValue = channels[3];
      const alpha = alphaValue === undefined ? 1 : alphaValue > 1 ? alphaValue / 100 : alphaValue;
      return alpha > 0.08 ? channels.slice(0, 3) : null;
    }

    const hexMatch = value.trim().match(/^#([0-9a-f]{3,8})$/i);
    if (!hexMatch) {
      return null;
    }

    const hex = hexMatch[1];
    const expanded = hex.length <= 4 ? [...hex].map((part) => part + part).join("") : hex;
    const alpha = expanded.length === 8 ? parseInt(expanded.slice(6), 16) / 255 : 1;
    if (alpha <= 0.08) {
      return null;
    }

    return [
      parseInt(expanded.slice(0, 2), 16),
      parseInt(expanded.slice(2, 4), 16),
      parseInt(expanded.slice(4, 6), 16)
    ];
  };

  const getLuminance = ([red, green, blue]) => {
    const channel = (value) => {
      const normalized = value / 255;
      return normalized <= 0.03928
        ? normalized / 12.92
        : ((normalized + 0.055) / 1.055) ** 2.4;
    };

    return 0.2126 * channel(red) + 0.7152 * channel(green) + 0.0722 * channel(blue);
  };

  const getCursorTone = (x, y) => {
    if (x < 0 || y < 0) {
      return "dark";
    }

    const elements = document.elementsFromPoint(Math.round(x), Math.round(y));
    for (const element of elements) {
      if (element.closest(".cursor, .cursor-gallery")) {
        continue;
      }

      let current = element;
      while (current && current !== document.documentElement) {
        const computed = window.getComputedStyle(current);
        const background = parseColor(computed.backgroundColor);
        if (background) {
          return getLuminance(background) > 0.62 ? "light" : "dark";
        }

        const backgroundImage = computed.backgroundImage;
        const colors = backgroundImage && backgroundImage !== "none"
          ? [...backgroundImage.matchAll(/rgba?\([^)]*\)|#[0-9a-f]{3,8}/gi)]
            .map(([match]) => parseColor(match))
            .filter(Boolean)
          : [];
        if (colors.length) {
          const average = colors.reduce((total, color) => total + getLuminance(color), 0) / colors.length;
          return average > 0.62 ? "light" : "dark";
        }

        current = current.parentElement;
      }
    }

    return "dark";
  };

  const updateCursorTone = () => {
    cursor.classList.toggle("is-light", getCursorTone(mouseX, mouseY) === "light");
  };

  const trailSources = [
    { src: "./assets/home-gallery/home-gallery-spring.png", alt: "Spring record cover artwork" },
    { src: "./assets/home-gallery/home-gallery-harmoni.png", alt: "Harmoni vehicle mockup" },
    { src: "./assets/home-gallery/home-gallery-exhibit.png", alt: "Exhibit poster installation" },
    { src: "./assets/home-gallery/home-gallery-autumn.png", alt: "Autumn record cover artwork" },
    { src: "./assets/home-gallery/home-gallery-record.png", alt: "Record and album artwork" },
    { src: "./assets/home-gallery/home-gallery-type-poster.png", alt: "Typography poster artwork" },
    { src: "./assets/home-gallery/home-gallery-th.png", alt: "Green record cover artwork" },
    { src: "./assets/home-gallery/home-gallery-allerpal.png", alt: "AllerPal mobile interface" },
    { src: "./assets/home-gallery/home-gallery-botanical.png", alt: "Botanical typography poster" },
    { src: "./assets/home-gallery/home-gallery-forma-package.png", alt: "Forma package design" }
  ];

  const canSpawnTrail = () => {
    if (document.body.dataset.page !== "home" || !cursorGallery || trailSources.length === 0) {
      return false;
    }
    if (document.body.classList.contains("is-loading")) {
      return false;
    }
    if (!heroSection) {
      return true;
    }

    const bounds = heroSection.getBoundingClientRect();
    return mouseY >= bounds.top && mouseY <= bounds.bottom;
  };

  const spawnTrailCard = () => {
    const distance = Math.hypot(mouseX - lastTrailX, mouseY - lastTrailY);
    if (distance < 78 || !canSpawnTrail()) {
      trailTicking = false;
      return;
    }

    const source = trailSources[trailIndex % trailSources.length];
    const card = document.createElement("figure");
    const image = document.createElement("img");
    const directionX = (trailIndex % 2 === 0 ? -1 : 1) * (26 + Math.random() * 44);
    const directionY = -22 - Math.random() * 40;
    const rotation = (Math.random() * 18 - 9).toFixed(2);

    card.className = "cursor-gallery-card";
    card.style.left = `${mouseX}px`;
    card.style.top = `${mouseY}px`;
    card.style.setProperty("--offset-x", `${directionX}px`);
    card.style.setProperty("--offset-y", `${directionY}px`);
    card.style.setProperty("--rotation", `${rotation}deg`);

    image.src = source.src;
    image.alt = source.alt;
    image.loading = "eager";

    card.append(image);
    cursorGallery.append(card);

    lastTrailX = mouseX;
    lastTrailY = mouseY;
    trailIndex += 1;

    window.setTimeout(() => card.remove(), 1650);
    if (cursorGallery.childElementCount > 12) {
      cursorGallery.firstElementChild?.remove();
    }

    trailTicking = false;
  };

  const renderCursor = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
    cursorRing.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    cursorLabel.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    window.requestAnimationFrame(renderCursor);
  };

  window.addEventListener("pointermove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.classList.remove("is-hidden");
    updateCursorTone();

    if (!trailTicking) {
      trailTicking = true;
      window.requestAnimationFrame(spawnTrailCard);
    }
  });
  window.addEventListener("scroll", updateCursorTone, { passive: true });
  window.addEventListener("resize", updateCursorTone);
  document.addEventListener("pointerleave", () => cursor.classList.add("is-hidden"));
  document.addEventListener("pointerenter", () => cursor.classList.remove("is-hidden"));

  document.querySelectorAll("a, button").forEach((element) => {
    const viewTarget = element.classList.contains("project-image") || element.classList.contains("contact-title");
    element.addEventListener("pointerenter", () => {
      const isEmailTarget = element.classList.contains("contact-title");
      cursor.classList.add("is-hovering");
      cursor.classList.toggle("is-viewing", viewTarget);
      cursor.classList.toggle("is-email", isEmailTarget);
      cursorLabel.textContent = isEmailTarget ? "Email" : "View";
    });
    element.addEventListener("pointerleave", () => cursor.classList.remove("is-hovering", "is-viewing", "is-email"));
  });

  renderCursor();
}
