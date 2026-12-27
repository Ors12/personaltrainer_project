document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ===== Mobil menü: kattintás után bezárul ===== */
  const collapseEl = document.getElementById("mainNav");
  document.querySelectorAll("#mainNav .nav-link, #mainNav .dropdown-item, #mainNav .nav-cta").forEach(link => {
    link.addEventListener("click", () => {
      if (collapseEl.classList.contains("show") && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(collapseEl).hide();
      }
    });
  });

  /* ===== Fix menü: kompakt mód, haladásjelző, aktív menüpont ===== */
  const navbar = document.getElementById("siteNav");
  const progress = navbar.querySelector(".scroll-progress");
  const sections = [...document.querySelectorAll("header[id], section[id]")];
  const links = [...document.querySelectorAll("#mainNav .nav-link[href^='#'], #mainNav .dropdown-item")];
  const parentLink = document.querySelector("[data-parent-link]");
  const aboutGroup = ["about", "results", "services", "audience", "process", "gallery", "partners"];

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    navbar.classList.toggle("scrolled", y > 40);
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

    let current = "home";
    sections.forEach(sec => { if (y >= sec.offsetTop - 140) current = sec.id; });
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
    parentLink.classList.toggle("active", aboutGroup.includes(current));
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ===== Hero: egérkövető mélységhatás ===== */
  const visual = document.querySelector(".hero-arch");
  const hero = document.querySelector(".hero");
  if (visual && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    hero.addEventListener("mousemove", e => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const yy = (e.clientY - r.top) / r.height - 0.5;
      visual.style.transform = `perspective(1200px) rotateY(${x * 6}deg) rotateX(${-yy * 6}deg)`;
    });
    hero.addEventListener("mouseleave", () => { visual.style.transform = ""; });
    visual.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)";
  }

  /* ===== Számláló animáció ===== */
  const countUp = el => {
    if (el.dataset.done) return;
    el.dataset.done = "1";
    const target = parseInt(el.dataset.count, 10);
    if (reduceMotion || isNaN(target)) return;
    const start = performance.now(), dur = 1500;
    const step = now => {
      const t = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(step);
    };
    el.textContent = "0";
    requestAnimationFrame(step);
  };

  /* ===== Görgetéses megjelenés (lépcsőzetes) ===== */
  const revealEls = [...document.querySelectorAll("[data-reveal]")];
  const groupCount = new Map();
  revealEls.forEach(el => {
    const group = el.closest(".row, .container") || document.body;
    const i = groupCount.get(group) || 0;
    groupCount.set(group, i + 1);
    el.style.setProperty("--d", `${Math.min(i, 6) * 90}ms`);
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    document.documentElement.classList.add("js-reveal");
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll("[data-count]").forEach(countUp);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(el => io.observe(el));
  }

  /* ===== Galéria: hibás kép kezelése + Bootstrap modal/carousel ===== */
  const tiles = [...document.querySelectorAll(".g-tile")];
  tiles.forEach(tile => {
    const img = tile.querySelector("img");
    const fail = () => tile.classList.add("no-img");
    img.addEventListener("error", fail);
    if (img.complete && img.naturalWidth === 0) fail();
  });
  const modalEl = document.getElementById("galleryModal");
  const carouselEl = document.getElementById("galleryCarousel");
  tiles.forEach(tile => {
    tile.addEventListener("click", () => {
      if (tile.classList.contains("no-img") || !window.bootstrap) return;
      const carousel = bootstrap.Carousel.getOrCreateInstance(carouselEl, { ride: false, interval: false });
      carousel.to(parseInt(tile.dataset.index, 10));
      bootstrap.Modal.getOrCreateInstance(modalEl).show();
    });
  });
  modalEl.addEventListener("keydown", e => {
    if (!window.bootstrap) return;
    const carousel = bootstrap.Carousel.getOrCreateInstance(carouselEl);
    if (e.key === "ArrowLeft") carousel.prev();
    if (e.key === "ArrowRight") carousel.next();
  });


  /* ===== Szolgáltatás kártya: a választott szolgáltatás előre kitöltése az űrlapon ===== */
  document.querySelectorAll("[data-goal]").forEach(link => {
    link.addEventListener("click", () => {
      const sel = document.getElementById("goal");
      if (sel) sel.value = link.dataset.goal;
    });
  });

  /* ===== Kapcsolati űrlap (Bootstrap validáció + email előkészítés) ===== */
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");
  const submitBtn = document.getElementById("formSubmit");
  const submitLabel = submitBtn.innerHTML;
  const mailLink = document.querySelector('a[href^="mailto:"]');
  const fallbackEmail = mailLink ? mailLink.getAttribute("href").replace("mailto:", "") : "";

  const setStatus = (msg, type) => {
    statusEl.textContent = msg;
    statusEl.classList.remove("is-ok", "is-error");
    if (type) statusEl.classList.add(type);
  };

  const openMailApp = data => {
    const subject = encodeURIComponent("Személyi edzés érdeklődés – " + data.name);
    const body = encodeURIComponent(
      `Név: ${data.name}\nEmail: ${data.email}\nCél: ${data.goal}\n\nÜzenet:\n${data.message || "Nincs megadva."}`
    );
    window.location.href = `mailto:${fallbackEmail}?subject=${subject}&body=${body}`;
  };

  form.addEventListener("submit", async event => {
    event.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) return;

    const data = Object.fromEntries(new FormData(form).entries());
    submitBtn.disabled = true;
    submitBtn.innerHTML = "Küldés...";
    setStatus("", null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json().catch(() => ({}));

      if (res.ok && result.ok) {
        form.reset();
        form.classList.remove("was-validated");
        setStatus("Köszönöm az üzeneted! Hamarosan jelentkezem.", "is-ok");
      } else if (["not_configured", "send_failed"].includes(result.error) && fallbackEmail) {
        // Ha a szerveres küldés nincs beállítva vagy nem sikerül: levelezőprogram megnyitása
        setStatus("Megnyitjuk az email alkalmazásodat az előkészített üzenettel.", null);
        openMailApp(data);
      } else {
        setStatus(`Most nem sikerült elküldeni. Kérlek, próbáld újra, vagy írj ide: ${fallbackEmail}`, "is-error");
      }
    } catch (err) {
      setStatus(`Most nem sikerült elküldeni. Kérlek, próbáld újra, vagy írj ide: ${fallbackEmail}`, "is-error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = submitLabel;
    }
  });
});
