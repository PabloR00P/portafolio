(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("nav-mobile");

  const setMenu = (open) => {
    if (!toggle || !mobileNav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    mobileNav.hidden = !open;
    document.body.classList.toggle("nav-open", open);
  };

  toggle?.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const onScroll = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const glow = document.getElementById("cursor-glow");
  if (glow && !reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        document.body.classList.add("has-pointer");
        glow.style.left = `${event.clientX}px`;
        glow.style.top = `${event.clientY}px`;
      },
      { passive: true }
    );
  }

  const reveals = document.querySelectorAll(".reveal");
  if (!reduceMotion && "IntersectionObserver" in window) {
    reveals.forEach((el) => el.classList.add("is-pending"));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.remove("is-pending");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  const flowCopy = [
    {
      kicker: "Etapa 01 · Trigger",
      title: "Todo empieza con una señal real del negocio.",
      body: "Un pedido, una cita, un mensaje o una llamada. El sistema captura el disparador y lo pone en movimiento, sin copiar datos a mano.",
    },
    {
      kicker: "Etapa 02 · Integración",
      title: "Las piezas dejan de trabajar aisladas.",
      body: "WhatsApp, paneles, bases de datos y APIs se conectan para que la información viaje de un sistema a otro con claridad.",
    },
    {
      kicker: "Etapa 03 · Procesamiento",
      title: "La regla corre donde tiene que correr.",
      body: "Inventario, cobros, agenda o una respuesta con IA: el proceso se ejecuta con la lógica del negocio, no con pasos sueltos.",
    },
    {
      kicker: "Etapa 04 · Resultado",
      title: "La operación avanza con un resultado usable.",
      body: "Una confirmación, una cotización o un seguimiento. El flujo cierra el ciclo y deja al equipo listo para el siguiente caso.",
    },
  ];

  const flowNodes = [...document.querySelectorAll(".flow-node")];
  const flowDetail = document.getElementById("flow-detail");
  const pulse = document.getElementById("flow-pulse");
  let activeStep = 0;
  let pulseTimer = 0;

  const renderStep = (index) => {
    activeStep = index;
    const copy = flowCopy[index];
    flowNodes.forEach((node, i) => {
      const on = i === index;
      node.classList.toggle("is-active", on);
      node.setAttribute("aria-pressed", String(on));
    });
    if (flowDetail && copy) {
      flowDetail.innerHTML = `
        <p class="flow-detail-kicker">${copy.kicker}</p>
        <h3>${copy.title}</h3>
        <p>${copy.body}</p>
      `;
    }
    if (pulse) {
      const positions = ["12.5%", "37.5%", "62.5%", "87.5%"];
      pulse.style.left = positions[index];
    }
  };

  flowNodes.forEach((node) => {
    node.addEventListener("click", () => {
      renderStep(Number(node.dataset.step || 0));
    });
  });

  if (!reduceMotion && flowNodes.length) {
    pulseTimer = window.setInterval(() => {
      renderStep((activeStep + 1) % flowNodes.length);
    }, 3200);
    flowNodes.forEach((node) => {
      node.addEventListener("click", () => {
        window.clearInterval(pulseTimer);
      });
    });
  }

  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const pointer = { x: 0, y: 0, active: false };
  let nodes = [];
  let pulses = [];
  let width = 0;
  let height = 0;
  let raf = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = width < 700 ? 28 : 52;
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.6 + 1.1,
    }));
    pulses = [];
  };

  const neighbors = (index, maxDist) => {
    const origin = nodes[index];
    const found = [];
    for (let i = 0; i < nodes.length; i += 1) {
      if (i === index) continue;
      const dx = origin.x - nodes[i].x;
      const dy = origin.y - nodes[i].y;
      const dist = Math.hypot(dx, dy);
      if (dist < maxDist) found.push({ i, dist });
    }
    return found;
  };

  const spawnPulse = () => {
    if (nodes.length < 2) return;
    const from = Math.floor(Math.random() * nodes.length);
    const near = neighbors(from, width < 700 ? 120 : 160);
    if (!near.length) return;
    const to = near[Math.floor(Math.random() * near.length)].i;
    pulses.push({ from, to, t: 0, speed: 0.012 + Math.random() * 0.01 });
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const maxDist = width < 700 ? 120 : 160;

    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      if (!reduceMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
        if (pointer.active) {
          const dx = pointer.x - a.x;
          const dy = pointer.y - a.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160) {
            a.x += dx * 0.004;
            a.y += dy * 0.004;
          }
        }
      }

      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist > maxDist) continue;
        const alpha = 1 - dist / maxDist;
        ctx.strokeStyle = `rgba(122, 240, 255, ${0.08 + alpha * 0.18})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(122, 240, 255, 0.85)";
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduceMotion) {
      pulses = pulses.filter((pulseItem) => pulseItem.t <= 1);
      pulses.forEach((pulseItem) => {
        const a = nodes[pulseItem.from];
        const b = nodes[pulseItem.to];
        if (!a || !b) return;
        pulseItem.t += pulseItem.speed;
        const x = a.x + (b.x - a.x) * pulseItem.t;
        const y = a.y + (b.y - a.y) * pulseItem.t;
        ctx.fillStyle = "rgba(61, 124, 255, 0.95)";
        ctx.beginPath();
        ctx.arc(x, y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };

  const loop = () => {
    draw();
    if (!reduceMotion) raf = window.requestAnimationFrame(loop);
  };

  resize();
  draw();
  if (!reduceMotion) {
    loop();
    window.setInterval(spawnPulse, 700);
  }

  window.addEventListener("resize", () => {
    resize();
    draw();
  });

  canvas.parentElement?.addEventListener(
    "pointermove",
    (event) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    },
    { passive: true }
  );

  canvas.parentElement?.addEventListener("pointerleave", () => {
    pointer.active = false;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(raf);
    } else if (!reduceMotion) {
      loop();
    }
  });
})();
