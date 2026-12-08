(() => {
  const isSecureOrigin = window.location.protocol === "https:"
    || window.location.hostname === "localhost"
    || window.location.hostname === "127.0.0.1";
  if ("serviceWorker" in navigator && isSecureOrigin) {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Falha ao registrar o service worker do Domfalatudo.", error);
    });
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function enableBookRotation() {
    document.querySelectorAll("[data-interactive-book]").forEach((book) => {
      let rotationY = 26;
      let rotationX = -7;
      let drag = null;
      let inertiaFrame = 0;

      function setRotation() {
        book.style.setProperty("--rotacao-y", `${rotationY}deg`);
        book.style.setProperty("--rotacao-x", `${rotationX}deg`);
        const side = Math.cos(rotationY * Math.PI / 180) < 0
          ? "contracapa"
          : "capa";
        book.setAttribute(
          "aria-label",
          `Livro 3D mostrando a ${side} de Dominic: Memórias. Arraste para girar ou use as setas do teclado.`
        );
      }

      function stopInertia() {
        if (inertiaFrame) {
          window.cancelAnimationFrame(inertiaFrame);
          inertiaFrame = 0;
        }
        book.classList.remove("is-inertial");
      }

      function snapToFace() {
        rotationY = Math.round(rotationY / 180) * 180;
        rotationX = -7;
        stopInertia();
        setRotation();
      }

      function coast(velocity) {
        if (Math.abs(velocity) < 0.02) {
          inertiaFrame = 0;
          snapToFace();
          return;
        }

        rotationY += velocity * 16;
        velocity *= 0.86;
        setRotation();
        inertiaFrame = window.requestAnimationFrame(() => coast(velocity));
      }

      function finishDrag(event, allowInertia) {
        if (!drag || event.pointerId !== drag.pointerId) {
          return;
        }

        const velocity = drag.velocity;
        drag = null;
        book.classList.remove("is-dragging");

        if (!prefersReducedMotion && allowInertia && Math.abs(velocity) >= 0.02) {
          book.classList.add("is-inertial");
          coast(velocity);
        } else {
          snapToFace();
        }
      }

      book.addEventListener("pointerdown", (event) => {
        if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) {
          return;
        }

        stopInertia();
        drag = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          startRotationY: rotationY,
          startRotationX: rotationX,
          lastX: event.clientX,
          lastTime: performance.now(),
          velocity: 0
        };
        book.classList.add("is-dragging");
        book.setPointerCapture(event.pointerId);
        event.preventDefault();
      });

      book.addEventListener("pointermove", (event) => {
        if (!drag || event.pointerId !== drag.pointerId) {
          return;
        }

        const now = performance.now();
        const elapsed = Math.max(1, now - drag.lastTime);
        drag.velocity = clamp((event.clientX - drag.lastX) * 0.8 / elapsed, -0.65, 0.65);
        drag.lastX = event.clientX;
        drag.lastTime = now;
        rotationY = drag.startRotationY + (event.clientX - drag.startX) * 0.8;
        rotationX = clamp(
          drag.startRotationX + (drag.startY - event.clientY) * 0.18,
          -15,
          15
        );
        setRotation();
      });

      book.addEventListener("pointerup", (event) => finishDrag(event, true));
      book.addEventListener("pointercancel", (event) => finishDrag(event, false));
      book.addEventListener("lostpointercapture", (event) => finishDrag(event, false));
      book.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 36 : 18;
        if (event.key === "ArrowLeft") {
          rotationY -= step;
        } else if (event.key === "ArrowRight") {
          rotationY += step;
        } else if (event.key === "ArrowUp") {
          rotationX = clamp(rotationX - step / 2, -15, 15);
        } else if (event.key === "ArrowDown") {
          rotationX = clamp(rotationX + step / 2, -15, 15);
        } else if (event.key === "Home") {
          rotationY = 26;
          rotationX = -7;
        } else {
          return;
        }

        stopInertia();
        setRotation();
        event.preventDefault();
      });

      setRotation();
    });
  }

  const progressBar = document.createElement("div");
  progressBar.className = "scroll-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);
  document.body.classList.add("scroll-effects-ready");

  const revealFrames = [...document.querySelectorAll("[data-scroll-reveal] .livro-revelacao-frame")];
  const scrubItems = [...document.querySelectorAll("[data-scroll-scrub]")];
  const readingParagraphs = [...document.querySelectorAll(
    "main p:not(.livro-passo):not(.livro-revelacao-legenda)"
  )];
  const horizontalSections = [...document.querySelectorAll("[data-horizontal-scroll]")].map((section) => ({
    section,
    viewport: section.querySelector(".faixa-horizontal-janela"),
    track: section.querySelector(".faixa-horizontal-trilho"),
    distance: 0
  }));

  function prepareHorizontalSections() {
    horizontalSections.forEach((item) => {
      if (!item.viewport || !item.track || prefersReducedMotion || window.innerWidth <= 760) {
        item.distance = 0;
        item.section.style.setProperty("--horizontal-distance", "0px");
        item.track.style.removeProperty("transform");
        return;
      }

      item.distance = Math.max(0, item.track.scrollWidth - item.viewport.clientWidth);
      item.section.style.setProperty("--horizontal-distance", `${item.distance}px`);
    });
  }

  function updateScrollEffects() {
    const maxPageScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pageProgress = maxPageScroll > 0 ? clamp(window.scrollY / maxPageScroll, 0, 1) : 0;
    progressBar.style.transform = `scaleX(${pageProgress})`;

    revealFrames.forEach((frame) => {
      if (prefersReducedMotion) {
        frame.style.setProperty("--reveal-inset", "0%");
        frame.style.setProperty("--reveal-opacity", "1");
        frame.style.setProperty("--reveal-scale", "1");
        return;
      }

      const rect = frame.getBoundingClientRect();
      const start = window.innerHeight * 0.9;
      const end = window.innerHeight * 0.2;
      const progress = clamp(
        (start - rect.top) / (rect.height + start - end),
        0,
        1
      );
      frame.style.setProperty("--reveal-inset", `${(1 - progress) * 14}%`);
      frame.style.setProperty("--reveal-opacity", `${0.78 + progress * 0.22}`);
      frame.style.setProperty("--reveal-scale", `${0.96 + progress * 0.04}`);
    });

    scrubItems.forEach((item) => {
      if (prefersReducedMotion) {
        item.style.setProperty("--scroll-progress", "1");
        return;
      }

      const rect = item.getBoundingClientRect();
      const start = window.innerHeight * 0.9;
      const end = window.innerHeight * 0.3;
      const progress = clamp(
        (start - rect.top) / (rect.height + start - end),
        0,
        1
      );
      item.style.setProperty("--scroll-progress", `${progress}`);
    });

    readingParagraphs.forEach((paragraph) => {
      paragraph.classList.add("palavra-leitura");
      if (prefersReducedMotion) {
        paragraph.style.setProperty("--leitura", "1");
        return;
      }

      const rect = paragraph.getBoundingClientRect();
      const center = rect.top + rect.height / 2;
      const focus = window.innerHeight * 0.5;
      const range = Math.max(window.innerHeight * 0.45, 1);
      paragraph.style.setProperty("--leitura", `${clamp(1 - Math.abs(center - focus) / range, 0, 1)}`);
    });

    horizontalSections.forEach((item) => {
      if (!item.distance || prefersReducedMotion || window.innerWidth <= 760) {
        return;
      }

      const rect = item.section.getBoundingClientRect();
      const scrollRange = Math.max(item.section.offsetHeight - window.innerHeight, 1);
      const progress = clamp(-rect.top / scrollRange, 0, 1);
      item.track.style.transform = `translate3d(${-item.distance * progress}px, 0, 0)`;
    });
  }

  let updateScheduled = false;
  function scheduleUpdate() {
    if (updateScheduled) {
      return;
    }

    updateScheduled = true;
    window.requestAnimationFrame(() => {
      updateScheduled = false;
      updateScrollEffects();
    });
  }

  enableBookRotation();
  prepareHorizontalSections();
  updateScrollEffects();
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", () => {
    prepareHorizontalSections();
    scheduleUpdate();
  });
})();
