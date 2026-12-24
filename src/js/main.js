/* ============================================================
   CABINET HM — INTERACTIONS ET ANIMATIONS
   ------------------------------------------------------------
   Bibliothèques (copiées dans /js/vendor au build) :
   GSAP + ScrollTrigger (animations au défilement), Lenis (défilement fluide).

   Sommaire
    0. Réglages communs
    1. Défilement fluide (Lenis) + liens d'ancre
    2. Sticky Nav : en-tête fixe, section active, progression, barre mobile
    2 bis. Drop Down Menu « Expertises »
    3. Menu mobile plein écran
    3 bis. Date, moment de la journée et météo de Lyon   [data-day]
    4. Titres qui se dévoilent mot à mot   [data-split]
    5. Apparitions au défilement            [data-reveal]
    6. Mot qui change dans le hero          [data-rotator]
    7. Bandeau défilant                     [data-marquee]
    8. Manifeste qui s'éclaire mot à mot    [data-words]
    9. Parallaxe des images                 [data-parallax]
   10. Compteurs                            [data-count]
   11. Onglets Vision / Engagements / Valeurs [data-tabs]
   12. Expertises : cartes en cascade      .exp-card
   13. Arc Lyon ↔ Casablanca                [data-bridge]
   14. Ligne des étapes « Méthode »        [data-method]
   15. Frise du parcours                    [data-timeline]
   16. Tilt Card (inclinaison + reflet) + boutons aimantés [data-tilt] [data-magnetic]
   17. FAQ animée                           .faq details
   18. Formulaire de contact (Netlify Forms) [data-form]

   Toutes les animations sont coupées si l'utilisateur a demandé
   « réduire les animations » dans son système : le contenu reste complet.
   ============================================================ */
(() => {
  "use strict";

  /* ---------- 0. RÉGLAGES COMMUNS ---------- */
  const root = document.documentElement;

  /* ---------- 0. ÉCRAN D'OUVERTURE 3D (js/splash.js : Three.js + shaders + GSAP) ----------
     Le logo statique s'affiche tout de suite ; dès que la scène WebGL est prête, elle prend le relais.
     Sans WebGL (ou si le chargement traîne), une version CSS de secours joue la même chorégraphie.
     Un clic ou une touche passe l'animation. */
  const seal = document.querySelector("[data-seal]");
  // Retour sur l'accueil avec le bouton « Précédent » : on recharge pour rejouer l'ouverture
  if (location.pathname === "/") addEventListener("pageshow", (e) => { if (e.persisted && root.classList.contains("motion")) location.reload(); });
  if (seal && getComputedStyle(seal).display !== "none") {
    let gl = null, finished = false;
    const finish = () => { if (finished) return; finished = true; root.classList.add("seal-skip"); seal.remove(); removeEventListener("keydown", skip); };
    const skip = () => { gl ? gl.skip() : finish(); };
    const fallback = () => { if (gl || finished) return; seal.classList.add("is-css"); setTimeout(finish, 4300); };
    seal.addEventListener("click", skip);
    addEventListener("keydown", skip, { once: true });
    const timer = setTimeout(fallback, 1600);   // la 3D a 1,6 s pour être prête, sinon version CSS
    import("/js/splash.js")
      .then(({ playSplash }) => {
        if (finished || seal.classList.contains("is-css")) return;
        const s = playSplash(seal, { onDone: finish });
        return s.ready.then(() => { clearTimeout(timer); gl = s; });
      })
      .catch(() => { clearTimeout(timer); fallback(); });
  } else if (seal) seal.remove();

  const MOTION = root.classList.contains("motion");
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  root.classList.add("js-ready");

  /* ---------- 1. DÉFILEMENT FLUIDE ---------- */
  let lenis = null;
  if (MOTION && typeof window.Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  // Liens d'ancre (#contact, /#expertises…) : défilement doux + focus sur la cible (clavier, lecteurs d'écran)
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    closeMenu(false);
    const done = () => {
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    };
    // Si la page a bougé sans Lenis (touche Fin, saut direct…), on le recale d'abord sur la position réelle
    if (lenis && Math.abs(lenis.animatedScroll - window.scrollY) > 2) lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    if (lenis) lenis.scrollTo(target, { duration: 1.4, onComplete: done }); // décalage = scroll-padding-top (70 px, hauteur de l'en-tête)
    else { target.scrollIntoView({ behavior: MOTION ? "smooth" : "auto" }); done(); }
    history.pushState(null, "", url.hash);
  });

  /* ---------- 2. STICKY NAV ---------- */
  const header = $("[data-header]");
  const bar = $(".progress span");
  const dock = $(".dock");
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("is-solid", y > 40); // fond crème + hauteur réduite une fois la page défilée
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (dock) dock.classList.toggle("is-visible", y > innerHeight * 0.6);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  // Section active : le lien du menu correspondant est souligné (accueil uniquement)
  if (location.pathname === "/" && "IntersectionObserver" in window) {
    const links = $$('.nav a.nav-link[href^="/#"], .nav .dd-btn');
    const targetOf = (l) => (l.classList.contains("dd-btn") ? "expertises" : l.getAttribute("href").slice(2));
    const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((l) => (targetOf(l) === en.target.id ? l.setAttribute("aria-current", "location") : l.getAttribute("aria-current") === "location" && l.removeAttribute("aria-current")));
    }), { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((l) => { const s = document.getElementById(targetOf(l)); if (s) spy.observe(s); });
  }

  /* ---------- 2 bis. DROP DOWN MENU « EXPERTISES » ---------- */
  $$("[data-dropdown]").forEach((dd) => {
    const btn = $(".dd-btn", dd), panel = $(".dd-panel", dd);
    let timer;
    const open = () => { clearTimeout(timer); panel.hidden = false; btn.setAttribute("aria-expanded", "true"); };
    const close = (focusBtn = false) => { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); if (focusBtn) btn.focus(); };
    btn.addEventListener("click", () => (panel.hidden ? open() : close()));
    if (FINE) {
      dd.addEventListener("pointerenter", open);
      dd.addEventListener("pointerleave", () => (timer = setTimeout(close, 180)));
    }
    dd.addEventListener("keydown", (e) => {
      const items = $$("a", panel);
      const i = items.indexOf(document.activeElement);
      if (e.key === "Escape" && !panel.hidden) { e.preventDefault(); close(true); }
      if (e.key === "ArrowDown") { e.preventDefault(); open(); items[Math.min(i + 1, items.length - 1)].focus(); }
      if (e.key === "ArrowUp" && i > -1) { e.preventDefault(); i === 0 ? btn.focus() : items[i - 1].focus(); }
    });
    dd.addEventListener("focusout", (e) => { if (!dd.contains(e.relatedTarget)) close(); });
  });

  /* ---------- 3. MENU MOBILE ---------- */
  const burger = $("[data-burger]");
  const menu = $("[data-menu]");
  function openMenu() {
    menu.hidden = false;
    requestAnimationFrame(() => menu.classList.add("is-open"));
    burger.setAttribute("aria-expanded", "true");
    $("[data-burger-label]").textContent = "Fermer le menu";
    document.body.classList.add("menu-open");
    lenis && lenis.stop();
    setTimeout(() => $("a", menu)?.focus(), 250);
  }
  function closeMenu(returnFocus = true) {
    if (!menu || menu.hidden) return;
    menu.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    $("[data-burger-label]").textContent = "Ouvrir le menu";
    document.body.classList.remove("menu-open");
    lenis && lenis.start();
    setTimeout(() => (menu.hidden = true), MOTION ? 700 : 0);
    if (returnFocus) burger.focus();
  }
  burger?.addEventListener("click", () => (burger.getAttribute("aria-expanded") === "true" ? closeMenu() : openMenu()));
  menu?.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && burger?.getAttribute("aria-expanded") === "true") closeMenu();
    // Garde le focus dans le menu ouvert
    if (e.key === "Tab" && document.body.classList.contains("menu-open")) {
      const items = [burger, ...$$("a", menu)];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });

  /* ---------- 3 bis. DATE, MOMENT DE LA JOURNÉE ET MÉTÉO DE LYON (ouverture) ----------
     La photo du moment présent est choisie dans l'en-tête (partials.mjs, MOMENT_BOOT), pour tout le site.
     Ici : date du jour, moment de la journée et météo (fonction Netlify /api/meteo, cache 15 min).
     Si la météo n'est pas disponible, elle n'est simplement pas affichée. */
  const day = $("[data-day]");
  if (day) {
    const dateEl = $("[data-day-date]", day);
    const momentEl = $("[data-day-moment]", day);
    const date = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    dateEl.textContent = date.charAt(0).toUpperCase() + date.slice(1);
    if (root.dataset.moment) momentEl.textContent = `${root.dataset.moment.charAt(0).toUpperCase()}${root.dataset.moment.slice(1)} à Lyon`;
    fetch("/api/meteo", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((m) => {
        if (typeof m.temperature !== "number") return;
        $("[data-day-temp]", day).textContent = `${m.temperature} °C${m.label ? `, ${m.label}` : ""}`;
        $("[data-day-weather]", day).hidden = false;
      })
      .catch(() => {});
  }

  /* ---------- 4. TITRES MOT À MOT ---------- */
  $$("[data-split]").forEach((el) => {
    let n = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(part);
            const sw = document.createElement("span");
            sw.className = "sw";
            const inner = document.createElement("span");
            inner.textContent = part;
            sw.style.setProperty("--d", n++);
            sw.append(inner);
            frag.append(sw);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") walk(child);
      });
    };
    walk(el);
    // La ponctuation collée à un mot en italique (« explique, ») reste sur la même ligne
    const sws = $$(".sw", el);
    sws.forEach((sw, k) => {
      if (k && /^[,.;:!?»)]/.test(sw.textContent) && sw.previousSibling?.nodeType !== 3) {
        sws[k - 1].firstChild.textContent += sw.textContent;
        sw.remove();
      }
    });
  });

  /* ---------- 5. APPARITIONS AU DÉFILEMENT ---------- */
  if (MOTION && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      }),
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    $$("[data-reveal], [data-split]").forEach((el, i) => {
      // léger décalage entre éléments voisins
      const sibs = el.parentElement ? $$(":scope > [data-reveal]", el.parentElement) : [];
      const k = sibs.indexOf(el);
      if (k > 0) el.style.transitionDelay = `${Math.min(k, 5) * 90}ms`;
      io.observe(el);
    });
  } else {
    $$("[data-reveal], [data-split]").forEach((el) => el.classList.add("is-in"));
  }

  /* ---------- 6. MOT QUI CHANGE (hero) ---------- */
  const rot = $("[data-rotator]");
  if (rot && MOTION && hasGsap) {
    const words = $$("span", rot);
    let i = 0;
    gsap.set(words, { yPercent: 100, opacity: 0 });
    gsap.set(words[0], { yPercent: 0, opacity: 1 });
    setInterval(() => {
      const cur = words[i];
      i = (i + 1) % words.length;
      gsap.to(cur, { yPercent: -100, opacity: 0, duration: 0.7, ease: "power3.inOut" });
      gsap.fromTo(words[i], { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "power3.inOut" });
    }, 2400);
  }

  if (!hasGsap || !MOTION) {
    initTabs(); initFaq(); initForm();
    return; // pas d'animations au défilement : le site reste entièrement utilisable
  }

  /* ---------- 7. BANDEAU DÉFILANT (accélère avec le défilement) ---------- */
  const mq = $("[data-marquee]");
  if (mq) {
    const loop = gsap.to(mq, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
    ScrollTrigger.create({
      onUpdate: (self) => {
        const v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
        gsap.to(loop, { timeScale: (self.direction || 1) * (1 + Math.abs(v)), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: self.direction || 1, duration: 1.2, delay: 0.3 });
      },
    });
  }

  /* ---------- 8. MANIFESTE MOT À MOT ---------- */
  $$("[data-words]").forEach((el) => {
    const walk = (node) => [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((p) => {
          if (!p) return;
          if (/^\s+$/.test(p)) return f.append(p);
          const s = document.createElement("span"); s.className = "w"; s.textContent = p; f.append(s);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(el);
    gsap.to($$(".w", el), { color: (i, w) => getComputedStyle(root).getPropertyValue(w.closest("em") ? "--royal" : "--ink").trim(), stagger: 0.08, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } });
  });

  /* ---------- 9. PARALLAXE ---------- */
  $$("[data-parallax]").forEach((el) => {
    const speed = parseFloat(el.dataset.parallax || "0.15") || 0.15;
    gsap.fromTo(el, { yPercent: -speed * 60 }, {
      yPercent: speed * 60, ease: "none",
      scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* ---------- 10. COMPTEURS ---------- */
  $$("[data-count]").forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: 0 };
    el.textContent = "0";
    gsap.to(o, { v: end, duration: 1.6, ease: "power2.out", onUpdate: () => (el.textContent = Math.round(o.v)), scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  initTabs();

  /* ---------- 12. EXPERTISES : les 4 cartes apparaissent en cascade ---------- */
  const expCards = $$(".exp-card");
  if (expCards.length) gsap.from(expCards, { y: 60, opacity: 0, rotate: 2, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".exp-track", start: "top 80%", once: true } });

  /* ---------- 13. ARC LYON ↔ CASABLANCA ---------- */
  const bridge = $("[data-bridge]");
  if (bridge) {
    const path = $("[data-arc]", bridge);
    const dot = $("[data-arc-dot]", bridge);
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const st = { trigger: $(".bridge-stage", bridge), start: "top 75%", end: "bottom 45%", scrub: 1 };
    gsap.to(path, {
      strokeDashoffset: 0, ease: "none", scrollTrigger: st,
      onUpdate() {
        const p = path.getPointAtLength(len * this.progress());
        dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y);
      },
    });
    gsap.from($(".city-a", bridge), { xPercent: -30, opacity: 0, rotate: -4, scrollTrigger: { ...st, end: "center 55%" } });
    gsap.from($(".city-b", bridge), { xPercent: 30, opacity: 0, rotate: 4, scrollTrigger: { ...st, end: "center 55%" } });
  }

  /* ---------- 14. LIGNE DES ÉTAPES « MÉTHODE » ---------- */
  const fill = $("[data-steps-fill]");
  if (fill) gsap.to(fill, { scaleX: 1, ease: "none", scrollTrigger: { trigger: "[data-method] .steps", start: "top 80%", end: "bottom 60%", scrub: true } });

  /* ---------- 15. FRISE DU PARCOURS ---------- */
  $$("[data-timeline]").forEach((tl) => {
    gsap.to($("[data-timeline-fill]", tl), { scaleY: 1, ease: "none", scrollTrigger: { trigger: tl, start: "top 65%", end: "bottom 65%", scrub: true } });
    $$("[data-tl]", tl).forEach((item) => {
      gsap.from(item, { x: 40, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: item, start: "top 85%", once: true } });
      ScrollTrigger.create({ trigger: item, start: "top 65%", onToggle: (s) => item.classList.toggle("is-active", s.isActive || s.progress === 1), onLeave: () => item.classList.add("is-active"), onLeaveBack: () => item.classList.remove("is-active") });
    });
  });

  /* ---------- 16. CARTES INCLINABLES & BOUTONS AIMANTÉS (souris uniquement) ---------- */
  if (FINE) {
    // Tilt Card : la carte suit le pointeur en 3D, un reflet lumineux suit la souris, retour élastique
    $$("[data-tilt]").forEach((el) => {
      const glareEl = $(".tilt-glare", el);
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(el, { rotateY: x * 12, rotateX: -y * 12, scale: 1.02, transformPerspective: 900, duration: 0.5, ease: "power3.out" });
        if (glareEl) { el.style.setProperty("--gx", `${(x + 0.5) * 100}%`); el.style.setProperty("--gy", `${(y + 0.5) * 100}%`); }
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { rotateX: 0, rotateY: 0, scale: 1, duration: 1, ease: "elastic.out(1, 0.45)" }));
    });
    $$("[data-magnetic]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: "power3.out" });
      });
      el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" }));
    });
  }

  initFaq();
  initForm();

  // Recalcule les positions une fois les images chargées
  addEventListener("load", () => ScrollTrigger.refresh());

  /* ---------- 11. ONGLETS ---------- */
  function initTabs() {
    $$("[data-tabs]").forEach((box) => {
      const tabs = $$('[role="tab"]', box);
      const ink = $(".tab-ink", box);
      const moveInk = (t) => { if (ink) { ink.style.width = t.offsetWidth + "px"; ink.style.transform = `translateX(${t.offsetLeft}px)`; } };
      const select = (t, focus = true) => {
        tabs.forEach((x) => {
          const on = x === t;
          x.setAttribute("aria-selected", on);
          x.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(x.getAttribute("aria-controls"));
          panel.hidden = !on;
          if (on && MOTION && hasGsap) gsap.fromTo(panel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" });
        });
        moveInk(t);
        if (focus) t.focus();
      };
      tabs.forEach((t, i) => {
        t.addEventListener("click", () => select(t, false));
        t.addEventListener("keydown", (e) => {
          const map = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 };
          if (e.key in map) { e.preventDefault(); select(tabs[map[e.key]]); }
        });
      });
      moveInk(tabs.find((t) => t.getAttribute("aria-selected") === "true") || tabs[0]);
      addEventListener("resize", () => moveInk(tabs.find((t) => t.getAttribute("aria-selected") === "true")));
    });
  }

  /* ---------- 17. FAQ ANIMÉE ---------- */
  function initFaq() {
    if (!MOTION || !hasGsap) return;
    $$(".faq details").forEach((d) => {
      const sum = $("summary", d), body = $(".faq-a", d);
      sum.addEventListener("click", (e) => {
        e.preventDefault();
        if (d.open) {
          gsap.to(body, { height: 0, duration: 0.45, ease: "power3.inOut", onComplete: () => { d.open = false; gsap.set(body, { clearProps: "height" }); } });
        } else {
          d.open = true;
          gsap.from(body, { height: 0, duration: 0.55, ease: "power3.out", clearProps: "height" });
        }
      });
    });
  }

  /* ---------- 18. FORMULAIRE DE CONTACT ---------- */
  function initForm() {
    const form = $("[data-form]");
    if (!form) return;
    const done = $("[data-done]");
    const summary = $("[data-summary]", form);
    const live = $("[data-live]", form);
    const status = $("[data-status]", form);
    const label = $("[data-submit-label]", form);
    const submit = $(".btn-submit", form);
    const LABELS = { objet: "Objet", nom: "Nom et prénom", email: "E-mail", telephone: "Téléphone", consentement: "Consentement" };
    const touched = new Set();

    const rules = {
      objet: (v) => (!v ? "Choisissez l'objet de votre demande." : ""),
      nom: (v) => (!v.trim() ? "Indiquez votre nom." : v.trim().length < 2 ? "Votre nom doit comporter au moins 2 caractères." : ""),
      email: (v) => (!v.trim() ? "Indiquez votre adresse e-mail." : !/^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i.test(v.trim()) ? "L'adresse e-mail n'est pas valide. Exemple : nom@domaine.fr" : ""),
      telephone: (v) => (!v.trim() ? "Indiquez un numéro où Me Mansouri peut vous rappeler." : !/^\+?[0-9 .()-]{6,20}$/.test(v.trim()) ? "Le numéro de téléphone n'est pas valide. Exemple : 06 12 34 56 78" : ""),
      consentement: (_, el) => (!el.checked ? "Vous devez accepter le traitement de vos données pour envoyer votre demande." : ""),
    };
    const input = (name) => form.elements[name];
    /* Groupe de pastilles (boutons radio) : l'état d'erreur se pose sur le groupe, le focus va à la première pastille */
    const group = (name) => $(`[data-chips="${name}"]`, form);
    const target = (name) => group(name) || input(name);
    const first = (name) => (group(name) ? $("input", group(name)) : input(name));

    function check(name, announce = false) {
      const el = target(name);
      const msg = rules[name](input(name).value, input(name));
      const err = $(`#${name}-err`, form);
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      const base = (el.getAttribute("aria-describedby") || "").split(" ").filter((x) => x && x !== `${name}-err`);
      if (msg) base.push(`${name}-err`);
      if (base.length) el.setAttribute("aria-describedby", base.join(" ")); else el.removeAttribute("aria-describedby");
      err.textContent = msg; err.hidden = !msg;
      if (msg && announce) live.textContent = `${LABELS[name]} : ${msg}`;
      return msg;
    }
    Object.keys(rules).forEach((name) => {
      if (group(name)) { $$("input", group(name)).forEach((r) => r.addEventListener("change", () => { touched.add(name); check(name); })); return; }
      const el = input(name);
      el.addEventListener("blur", () => { touched.add(name); check(name, true); });
      el.addEventListener(el.type === "checkbox" ? "change" : "input", () => { if (touched.has(name)) check(name); });
    });

    /* Étapes : une question à la fois ; on ne passe à l'étape suivante que si l'étape en cours est valide */
    const steps = $$("[data-step]", form);
    const prog = $$("[data-progress] li", form);
    const stepOf = (n) => Number(first(n).closest("[data-step]").dataset.step);
    let cur = 1;
    const show = (n, focus = true) => {
      cur = n;
      steps.forEach((st) => (st.hidden = Number(st.dataset.step) !== n));
      prog.forEach((li, i) => { li.classList.toggle("is-current", i + 1 === n); li.classList.toggle("is-done", i + 1 < n); if (i + 1 === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
      if (focus) { const f = $("input:not([type=hidden]), textarea", steps[n - 1]); f?.focus({ preventScroll: true }); live.textContent = `Étape ${n} sur 3`; }
    };
    if (steps.length) { form.classList.add("is-steps"); show(1, false); }
    $$("[data-next]", form).forEach((b) => b.addEventListener("click", () => {
      const bad = Object.keys(rules).filter((n) => stepOf(n) === cur).map((n) => (touched.add(n), [n, check(n, true)])).filter(([, m]) => m);
      if (bad.length) { first(bad[0][0]).focus(); return; }
      summary.hidden = true; show(cur + 1);
    }));
    $$("[data-prev]", form).forEach((b) => b.addEventListener("click", () => show(cur - 1)));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submit.getAttribute("aria-disabled") === "true") return;
      const errors = Object.keys(rules).map((n) => [n, check(n)]).filter(([, m]) => m);
      Object.keys(rules).forEach((n) => touched.add(n));
      if (errors.length) {
        summary.innerHTML = `<h4>${errors.length === 1 ? "1 champ est à corriger" : `${errors.length} champs sont à corriger`}</h4><ul>${errors
          .map(([n, m]) => `<li><a href="#${first(n).id}">${LABELS[n]} : ${m}</a></li>`)
          .join("")}</ul>`;
        if (steps.length) show(stepOf(errors[0][0]), false);
        summary.hidden = false;
        summary.focus();
        $$("a", summary).forEach((a) => a.addEventListener("click", (ev) => { ev.preventDefault(); ev.stopPropagation(); $(a.getAttribute("href")).focus(); }));
        return;
      }
      summary.hidden = true;
      submit.setAttribute("aria-disabled", "true");
      label.textContent = "Envoi en cours…";
      status.className = "form-status";
      status.textContent = "Envoi de votre demande en cours…";
      try {
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(new FormData(form)).toString(),
        });
        if (!res.ok) throw new Error(String(res.status));
        prepareCalendar(new FormData(form));
        status.textContent = "";
        form.hidden = true;
        done.hidden = false;
        done.focus();
        form.reset();
      } catch {
        status.className = "form-status is-error";
        status.textContent = "Votre demande n'a pas pu être envoyée. Vérifiez votre connexion et réessayez, ou contactez le cabinet via LinkedIn.";
      } finally {
        submit.setAttribute("aria-disabled", "false");
        label.textContent = "Envoyer ma demande";
      }
    });
    // Date minimale du créneau : aujourd'hui
    const dmin = $("[data-date-min]", form);
    if (dmin) dmin.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    /* Ajout à l'agenda du visiteur (Google Agenda + fichier .ics pour Apple / Outlook), si un jour a été choisi */
    function prepareCalendar(fd) {
      const box = $("[data-cal]", done); if (!box) return;
      const day = fd.get("date_souhaitee"); box.hidden = !day; if (!day) return;
      const t = { Matin: "09:00", Midi: "12:00", "Après-midi": "14:00", "Fin de journée": "17:00" }[String(fd.get("creneau") || "Matin").split(" (")[0]] || "09:00";
      const [y, mo, d] = day.split("-").map(Number), [h, mi] = t.split(":").map(Number);
      const start = new Date(y, mo - 1, d, h, mi), end = new Date(start.getTime() + 36e5);
      const z = (x) => x.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
      const title = "Rendez-vous (à confirmer) — Cabinet MANSOURI Avocat";
      const where = "55 rue Édouard Herriot, 69002 Lyon";
      const details = "Demande envoyée depuis avocat-mansouri.com. Horaire à confirmer par le cabinet.";
      $("[data-cal-google]", box).href = "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) + "&dates=" + z(start) + "/" + z(end) + "&location=" + encodeURIComponent(where) + "&details=" + encodeURIComponent(details);
      const esc = (v) => v.replace(/[,;\\]/g, (c) => "\\" + c);
      const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cabinet MANSOURI Avocat//FR", "BEGIN:VEVENT", "UID:" + Date.now() + "@avocat-mansouri.com", "DTSTAMP:" + z(new Date()), "DTSTART:" + z(start), "DTEND:" + z(end), "SUMMARY:" + esc(title), "LOCATION:" + esc(where), "DESCRIPTION:" + esc(details), "STATUS:TENTATIVE", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      const a = $("[data-cal-ics]", box);
      if (a.dataset.url) URL.revokeObjectURL(a.dataset.url);
      a.href = a.dataset.url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
      a.download = "rendez-vous-cabinet-mansouri.ics";
    }
    $("[data-again]", done)?.addEventListener("click", () => {
      done.hidden = true; form.hidden = false; touched.clear(); if (steps.length) show(1, false);
      Object.keys(rules).forEach((n) => { target(n).removeAttribute("aria-invalid"); $(`#${n}-err`, form).hidden = true; });
      first("objet").focus();
    });
  }
})();
