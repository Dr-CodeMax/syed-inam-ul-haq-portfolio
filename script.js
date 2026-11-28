/* =========================================================
   SIH PORTFOLIO — INTERACTIONS
   Mobile navigation, scroll reveals, active section, footer year
   ========================================================= */

(() => {
  "use strict";

  // Full-viewport engineering environment, independent of content animations.
  const environmentCanvas = document.querySelector(".engineering-canvas");
  const environmentContext = environmentCanvas && environmentCanvas.getContext("2d", { alpha: false });
  if (environmentCanvas && environmentContext) {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarsePointer = window.matchMedia("(pointer: coarse)");
    const pointer = { x: 0.5, y: 0.42, targetX: 0.5, targetY: 0.42 };
    const networkSettings = {
      desktopDensity: 0.000205,
      mobileDensity: 0.000075,
      desktopMin: 170,
      desktopMax: 285,
      mobileMin: 42,
      mobileMax: 76,
      desktopLinkDistance: 116,
      mobileLinkDistance: 72,
      desktopPointerRadius: 178,
      mobilePointerRadius: 110,
    };
    const codeSamples = [
      "const", "async", "await", "function()", "return", "API", "JSON", "React",
      "FastAPI", "Python", "JavaScript", "SQL", "HTTP", "</>", "{}", "[]",
      "=>", "01010", "class", "import", "export", "useEffect()",
    ];
    const circuits = [
      [[0.01, 0.2], [0.07, 0.2], [0.07, 0.28], [0.14, 0.28]],
      [[0.99, 0.25], [0.92, 0.25], [0.92, 0.33], [0.86, 0.33]],
      [[0.02, 0.72], [0.09, 0.72], [0.09, 0.65], [0.16, 0.65]],
      [[0.98, 0.75], [0.91, 0.75], [0.91, 0.68], [0.84, 0.68]],
      [[0.16, 0.02], [0.16, 0.08], [0.22, 0.08]],
      [[0.84, 0.98], [0.84, 0.92], [0.78, 0.92]],
      [[0.02, 0.46], [0.045, 0.46], [0.045, 0.52], [0.1, 0.52]],
      [[0.98, 0.54], [0.955, 0.54], [0.955, 0.48], [0.9, 0.48]],
    ];
    const particles = [];
    const code = [];
    const random = (() => {
      let seed = 9137;
      return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    })();
    let width = 0;
    let height = 0;
    let ratio = 1;
    let frame = 0;
    let lastTime = 0;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let pointerActive = false;
    let visible = !document.hidden;
    let running = false;
    let cellSize = 112;
    let columns = 1;
    let rows = 1;
    let cells = [];
    let scrollFrame = 0;
    let resizeFrame = 0;
    const lineBins = Array.from({ length: 6 }, () => []);
    const cursorLineBins = Array.from({ length: 3 }, () => []);
    const lineAlpha = [0.045, 0.065, 0.09, 0.13, 0.19, 0.28];

    const makeParticles = () => {
      particles.length = 0;
      const area = width * height;
      const compact = coarsePointer.matches || width < 760;
      const count = compact
        ? Math.max(networkSettings.mobileMin, Math.min(networkSettings.mobileMax, Math.round(area * networkSettings.mobileDensity)))
        : Math.max(networkSettings.desktopMin, Math.min(networkSettings.desktopMax, Math.round(area * networkSettings.desktopDensity)));
      for (let i = 0; i < count; i += 1) {
        const depth = 0.28 + random() * 0.72;
        particles.push({
          x: random() * width,
          y: random() * height,
          vx: (random() - 0.5) * (4 + depth * 8),
          vy: (random() - 0.5) * (4 + depth * 8),
          radius: 0.55 + random() * (0.9 + depth * 0.65),
          alpha: 0.13 + random() * 0.36,
          depth,
          gold: random() > 0.66,
          bright: random() > 0.94,
          renderX: 0,
          renderY: 0,
          cell: 0,
        });
      }
      columns = Math.ceil(width / cellSize);
      rows = Math.ceil(height / cellSize);
      cells = Array.from({ length: columns * rows }, () => []);
    };

    const makeCode = () => {
      code.length = 0;
      const count = coarsePointer.matches || width < 760 ? 6 : width < 1050 ? 10 : 16;
      for (let i = 0; i < count; i += 1) {
        const sideLane = i % 4;
        const laneX = [0.035, 0.12, 0.88, 0.965][sideLane];
        code.push({
          text: codeSamples[(i * 7 + Math.floor(random() * codeSamples.length)) % codeSamples.length],
          x: laneX + (random() - 0.5) * 0.035,
          y: random(),
          speed: 3 + random() * 8,
          drift: (random() - 0.5) * 0.8,
          phase: random() * Math.PI * 2,
          size: 8 + random() * 3,
          color: random() > 0.48 ? "210, 180, 108" : "85, 189, 139",
          alpha: 0.1 + random() * 0.07,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      ratio = Math.min(window.devicePixelRatio || 1, coarsePointer.matches ? 1.25 : 1.6);
      cellSize = width < 760 ? 72 : 116;
      environmentCanvas.width = Math.max(1, Math.round(width * ratio));
      environmentCanvas.height = Math.max(1, Math.round(height * ratio));
      environmentContext.setTransform(ratio, 0, 0, ratio, 0, 0);
      makeParticles();
      makeCode();
      if (motionPreference.matches) draw(0, true);
    };

    const drawBlueprint = (time, staticFrame, scroll) => {
      const ctx = environmentContext;
      const shiftX = staticFrame ? 0 : (pointer.x - 0.5) * 5;
      const shiftY = staticFrame ? 0 : (scroll - 0.5) * 14 + (pointer.y - 0.5) * 4;
      ctx.save();
      ctx.translate(shiftX, shiftY);
      ctx.strokeStyle = "rgba(210, 180, 108, 0.022)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      const gridStep = width < 760 ? 62 : 76;
      for (let x = -gridStep; x < width + gridStep; x += gridStep) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = -gridStep; y < height + gridStep; y += gridStep) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      for (let i = 0; i < circuits.length; i += 1) {
        const path = circuits[i];
        const first = path[0];
        ctx.beginPath();
        ctx.moveTo(first[0] * width, first[1] * height);
        for (let j = 1; j < path.length; j += 1) ctx.lineTo(path[j][0] * width, path[j][1] * height);
        ctx.strokeStyle = "rgba(210, 180, 108, 0.075)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
        const pulse = staticFrame ? 0 : (time * 0.000035 + i * 0.19) % 1;
        ctx.setLineDash([3, 19]);
        ctx.lineDashOffset = -pulse * 22;
        ctx.strokeStyle = "rgba(240, 217, 149, 0.24)";
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
        for (let j = 0; j < path.length; j += 1) {
          const point = path[j];
          ctx.beginPath();
          ctx.arc(point[0] * width, point[1] * height, j === 0 || j === path.length - 1 ? 2 : 1.4, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(210, 180, 108, 0.19)";
          ctx.fill();
        }
      }
      ctx.restore();
    };

    const drawCode = (time, staticFrame, scroll) => {
      const ctx = environmentContext;
      ctx.save();
      ctx.font = '500 10px "DM Mono", monospace';
      ctx.textBaseline = "middle";
      for (let i = 0; i < code.length; i += 1) {
        const item = code[i];
        const seconds = staticFrame ? 0 : time / 1000;
        const travel = item.y * (height + 30) - seconds * item.speed - scroll * height * 0.018;
        const wrapped = ((travel % (height + 30)) + height + 30) % (height + 30);
        const y = wrapped - 15;
        const drift = staticFrame ? 0 : Math.sin(seconds * 0.08 + item.phase) * item.drift * 30;
        const x = item.x * width + drift + (staticFrame ? 0 : Math.sin(seconds * 0.22 + item.phase) * 8 + (pointer.x - 0.5) * 7);
        ctx.font = `500 ${item.size}px "DM Mono", monospace`;
        ctx.fillStyle = `rgba(${item.color}, ${staticFrame ? item.alpha * 0.72 : item.alpha * (0.76 + Math.sin(seconds * 0.45 + item.phase) * 0.24)})`;
        ctx.fillText(item.text, x, y);
      }
      ctx.restore();
    };

    const drawNetwork = (time, delta, staticFrame, scroll) => {
      const ctx = environmentContext;
      const pointerX = pointer.x * width;
      const pointerY = pointer.y * height;
      const influenceRadius = width < 760 ? networkSettings.mobilePointerRadius : networkSettings.desktopPointerRadius;
      const maxDistance = width < 760 ? networkSettings.mobileLinkDistance : networkSettings.desktopLinkDistance;
      const maxDistanceSq = maxDistance * maxDistance;
      for (let i = 0; i < cells.length; i += 1) cells[i].length = 0;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (!staticFrame) {
          p.x += p.vx * delta;
          p.y += p.vy * delta;
          if (!coarsePointer.matches && pointerActive) {
            const scrollOffset = scroll - 0.5;
            const dx = pointerX - (p.x + scrollOffset * p.depth * 12);
            const dy = pointerY - (p.y + scrollOffset * p.depth * 18);
            const distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < influenceRadius && distance > 0.1) {
              const strength = (1 - distance / influenceRadius) * (p.depth > 0.6 ? 15 : 9);
              p.vx += (dx / distance) * strength * delta;
              p.vy += (dy / distance) * strength * delta;
            }
          }
          const damping = Math.pow(0.998, delta * 60);
          p.vx *= damping;
          p.vy *= damping;
          const speedSq = p.vx * p.vx + p.vy * p.vy;
          if (speedSq > 20 * 20) {
            const scale = 20 / Math.sqrt(speedSq);
            p.vx *= scale;
            p.vy *= scale;
          }
          if (p.x < -4) p.x = width + 4;
          else if (p.x > width + 4) p.x = -4;
          if (p.y < -4) p.y = height + 4;
          else if (p.y > height + 4) p.y = -4;
        }
        const parallax = staticFrame ? 0 : scroll - 0.5;
        p.renderX = p.x + parallax * p.depth * 12;
        p.renderY = p.y + parallax * p.depth * 18;
        const col = Math.min(columns - 1, Math.max(0, Math.floor(p.renderX / cellSize)));
        const row = Math.min(rows - 1, Math.max(0, Math.floor(p.renderY / cellSize)));
        const index = row * columns + col;
        p.cell = index;
        cells[index].push(i);
      }

      for (let i = 0; i < lineBins.length; i += 1) lineBins[i].length = 0;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const baseCol = p.cell % columns;
        const baseRow = Math.floor(p.cell / columns);
        const px = p.renderX;
        const py = p.renderY;
        for (let cy = Math.max(0, baseRow - 1); cy <= Math.min(rows - 1, baseRow + 1); cy += 1) {
          for (let cx = Math.max(0, baseCol - 1); cx <= Math.min(columns - 1, baseCol + 1); cx += 1) {
            const bucket = cells[cy * columns + cx];
            for (let k = 0; k < bucket.length; k += 1) {
              const j = bucket[k];
              if (j <= i) continue;
              const q = particles[j];
              const qx = q.renderX;
              const qy = q.renderY;
              const dx = qx - px;
              const dy = qy - py;
              const distSq = dx * dx + dy * dy;
              if (distSq > maxDistanceSq) continue;
              const distance = Math.sqrt(distSq);
              const proximity = 1 - distance / maxDistance;
              let brightness = proximity * ((p.alpha + q.alpha) * 0.5 + 0.3);
              const pointerDx = (px + qx) * 0.5 - pointerX;
              const pointerDy = (p.y + q.y) * 0.5 - pointerY;
              const pointerDistance = pointerDx * pointerDx + pointerDy * pointerDy;
              if (!staticFrame && pointerActive && pointerDistance < influenceRadius * influenceRadius) {
                brightness += 0.3 * (1 - Math.sqrt(pointerDistance) / influenceRadius);
              }
              const bin = Math.min(5, Math.max(0, Math.floor(brightness * 8)));
              const path = lineBins[bin];
              path.push(px, py, qx, qy);
            }
          }
        }
      }
      for (let b = 0; b < lineBins.length; b += 1) {
        const segments = lineBins[b];
        if (!segments.length) continue;
        ctx.beginPath();
        for (let i = 0; i < segments.length; i += 4) {
          ctx.moveTo(segments[i], segments[i + 1]);
          ctx.lineTo(segments[i + 2], segments[i + 3]);
        }
        ctx.strokeStyle = b >= 4 ? `rgba(240, 217, 149, ${lineAlpha[b]})` : `rgba(112, 173, 130, ${lineAlpha[b]})`;
        ctx.lineWidth = b >= 4 ? 0.8 : 0.62;
        ctx.stroke();
      }

      for (let i = 0; i < cursorLineBins.length; i += 1) cursorLineBins[i].length = 0;
      if (!staticFrame && pointerActive && !coarsePointer.matches) {
        for (let i = 0; i < particles.length; i += 1) {
          const p = particles[i];
          const dx = p.renderX - pointerX;
          const dy = p.renderY - pointerY;
          const distanceSq = dx * dx + dy * dy;
          if (distanceSq >= influenceRadius * influenceRadius) continue;
          const proximity = 1 - Math.sqrt(distanceSq) / influenceRadius;
          const bin = proximity > 0.66 ? 0 : proximity > 0.33 ? 1 : 2;
          cursorLineBins[bin].push(pointerX, pointerY, p.renderX, p.renderY);
        }
        const cursorAlpha = [0.19, 0.12, 0.065];
        for (let b = 0; b < cursorLineBins.length; b += 1) {
          const segments = cursorLineBins[b];
          if (!segments.length) continue;
          ctx.beginPath();
          for (let i = 0; i < segments.length; i += 4) {
            ctx.moveTo(segments[i], segments[i + 1]);
            ctx.lineTo(segments[i + 2], segments[i + 3]);
          }
          ctx.strokeStyle = `rgba(240, 217, 149, ${cursorAlpha[b]})`;
          ctx.lineWidth = b === 0 ? 0.85 : 0.65;
          ctx.stroke();
        }
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const x = p.renderX;
        const y = p.renderY;
        const dx = x - pointerX;
        const dy = y - pointerY;
        const near = !staticFrame && pointerActive && dx * dx + dy * dy < influenceRadius * influenceRadius;
        const twinkle = staticFrame ? 0 : (Math.sin(time * 0.001 + i * 1.71) + 1) * 0.08;
        ctx.beginPath();
        ctx.arc(x, y, p.radius + (near ? 0.6 : 0), 0, Math.PI * 2);
        ctx.fillStyle = near || p.bright
          ? `rgba(240, 217, 149, ${Math.min(0.88, p.alpha + 0.28 + twinkle)})`
          : p.gold
            ? `rgba(210, 180, 108, ${p.alpha + twinkle})`
            : `rgba(85, 189, 139, ${p.alpha + twinkle * 0.6})`;
        ctx.fill();
      }

      if (!staticFrame && pointerActive && !coarsePointer.matches) {
        const halo = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, influenceRadius);
        halo.addColorStop(0, "rgba(240, 217, 149, 0.055)");
        halo.addColorStop(0.48, "rgba(210, 180, 108, 0.022)");
        halo.addColorStop(1, "rgba(210, 180, 108, 0)");
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, influenceRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    function draw(time, staticFrame = false, delta = 0) {
      environmentContext.fillStyle = "#061d15";
      environmentContext.fillRect(0, 0, width, height);
      drawBlueprint(time, staticFrame, scrollCurrent);
      drawCode(time, staticFrame, scrollCurrent);
      drawNetwork(time, delta, staticFrame, scrollCurrent);
    }

    const animate = (time) => {
      if (!running) return;
      const delta = Math.min((time - (lastTime || time)) / 1000, 0.05);
      lastTime = time;
      const ease = 1 - Math.pow(0.001, delta);
      pointer.x += (pointer.targetX - pointer.x) * ease;
      pointer.y += (pointer.targetY - pointer.y) * ease;
      scrollCurrent += (scrollTarget - scrollCurrent) * Math.min(1, delta * 3.5);
      draw(time, false, delta);
      frame = window.requestAnimationFrame(animate);
    };
    const start = () => {
      if (running || !visible || motionPreference.matches) return;
      running = true;
      lastTime = 0;
      frame = window.requestAnimationFrame(animate);
    };
    const stop = () => {
      running = false;
      if (frame) window.cancelAnimationFrame(frame);
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
      frame = 0;
      scrollFrame = 0;
      resizeFrame = 0;
      lastTime = 0;
    };
    const handleMotionPreference = () => {
      stop();
      if (motionPreference.matches) draw(0, true);
      else start();
    };
    const handlePointer = (event) => {
      if (coarsePointer.matches) return;
      pointer.targetX = event.clientX / Math.max(width, 1);
      pointer.targetY = event.clientY / Math.max(height, 1);
      pointerActive = true;
      const card = event.target.closest && event.target.closest(".expertise-card, .project-card");
      if (card) {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
        card.style.setProperty("--spot-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
      }
      const profile = event.target.closest && event.target.closest(".hero-aside");
      if (profile) {
        const bounds = profile.getBoundingClientRect();
        profile.style.setProperty("--profile-spot-x", `${((event.clientX - bounds.left) / bounds.width) * 100}%`);
        profile.style.setProperty("--profile-spot-y", `${((event.clientY - bounds.top) / bounds.height) * 100}%`);
      }
    };
    const handlePointerLeave = () => { pointerActive = false; };
    const handleScroll = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        scrollTarget = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      });
    };
    const handleResize = () => {
      if (resizeFrame) return;
      resizeFrame = window.requestAnimationFrame(() => {
        resizeFrame = 0;
        resize();
      });
    };
    const handleVisibility = () => {
      visible = !document.hidden;
      if (visible) start();
      else stop();
    };
    const handlePageHide = (event) => {
      stop();
      if (event.persisted) return;
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("orientationchange", handleResize);
      window.removeEventListener("pointermove", handlePointer);
      window.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("pageshow", handleVisibility);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (motionPreference.removeEventListener) motionPreference.removeEventListener("change", handleMotionPreference);
      else motionPreference.removeListener(handleMotionPreference);
    };

    resize();
    handleScroll();
    window.addEventListener("resize", handleResize, { passive: true });
    window.addEventListener("orientationchange", handleResize, { passive: true });
    window.addEventListener("pointermove", handlePointer, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    if (motionPreference.addEventListener) motionPreference.addEventListener("change", handleMotionPreference);
    else motionPreference.addListener(handleMotionPreference);
    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handleVisibility);
    if (!motionPreference.matches) start();
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const siteHeader = document.querySelector(".site-header");
  const scrollProgress = document.querySelector(".scroll-progress");
  const navItems = navLinks ? navLinks.querySelectorAll('a[href^="#"]') : [];

  const revealItems = document.querySelectorAll(".reveal");
  const yearElement = document.querySelector("#current-year");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  // Automatically update the copyright year.
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }

  // Keep the sticky navigation tactile and show reading progress.
  let scrollFrame = 0;
  const updateScrollState = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => {
      scrollFrame = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;

      if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
      if (scrollProgress) scrollProgress.style.width = `${Math.min(progress, 1) * 100}%`;
    });
  };

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState, { passive: true });
  updateScrollState();

  // ========================================
  // MOBILE NAVIGATION
  // ========================================

  const closeMenu = () => {
    if (!menuToggle || !navLinks) return;

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");

    navLinks.classList.remove("open");
    document.body.classList.remove("menu-open");
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.setAttribute("aria-expanded", String(!isOpen));

      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Open navigation menu" : "Close navigation menu",
      );

      navLinks.classList.toggle("open", !isOpen);

      document.body.classList.toggle("menu-open", !isOpen);
    });

    // Close the menu after clicking a navigation link.
    navItems.forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    // Close the menu using the Escape key.
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const wasOpen = menuToggle.getAttribute("aria-expanded") === "true";

        closeMenu();

        if (wasOpen) {
          menuToggle.focus();
        }
      }
    });

    // Close the menu when clicking outside it.
    document.addEventListener("click", (event) => {
      if (
        navLinks.classList.contains("open") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    // Reset mobile navigation when returning to desktop width.
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) {
        closeMenu();
      }
    });
  }

  // ========================================
  // SCROLL REVEAL ANIMATIONS
  // ========================================

  // Respect reduced-motion preferences and support browsers
  // without IntersectionObserver.
  if ("IntersectionObserver" in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");

            // Animate an element only once.
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -28px 0px",
      },
    );

    revealItems.forEach((item, index) => {
      // Add a subtle stagger to nearby elements.
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 65}ms`;

      revealObserver.observe(item);
    });
  } else {
    // Keep all content visible if animations are unavailable
    // or the visitor prefers reduced motion.
    revealItems.forEach((item) => {
      item.classList.add("is-visible");
    });
  }

  // ========================================
  // ACTIVE NAVIGATION SECTION
  // ========================================

  const sections = document.querySelectorAll("main section[id]");

  if ("IntersectionObserver" in window && sections.length && navItems.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const activeHref = `#${entry.target.id}`;

          navItems.forEach((link) => {
            if (link.getAttribute("href") === activeHref) {
              link.setAttribute("aria-current", "location");
            } else {
              link.removeAttribute("aria-current");
            }
          });
        });
      },
      {
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0,
      },
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }
})();
