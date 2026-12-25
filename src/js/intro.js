/**
 * ============================================================
 *  OUVERTURE DU SITE (≈ 2,4 s, une seule fois par onglet, seulement si l'on arrive sur l'accueil)
 * ============================================================
 *  La décision est prise AVANT l'affichage par le petit script du <head> (partials.mjs) :
 *  sessionStorage « mh_intro_seen_v1 » est posé dès la première page vue, quelle qu'elle soit ;
 *  la classe html.intro-on n'est ajoutée que si cette première page est l'accueil, avec animations permises.
 *  Jamais rejouée ensuite : retour à l'accueil, clic sur le logo, rechargement, historique, bfcache.
 *
 *  Calques (static/splash/) :
 *    voile.webp, typographie.webp, hm.webp  → deux panneaux identiques coupés au centre (DOM)
 *    tige.webp      → la tige « redressée » (pixels d'origine prélevés le long de sa ligne centrale)
 *    feuilles.webp  → chaque feuille isolée, base à gauche ; laurier.json (injecté au build) : attaches, angles
 *  Le laurier est redessiné à chaque image sur un <canvas> :
 *    - la ligne centrale garde sa longueur : elle est décrite par l'angle de chacun de ses 63 segments ;
 *    - ses poses (repos, pointe redressée, déploiement, vague en S, inversion, sortie) sont des jeux de
 *      paramètres interpolés en douceur (Hermite) : la phase avance, donc la vague voyage le long de la tige ;
 *    - la tige est redessinée en fines tranches posées le long de la courbe (épaisseur et dorure d'origine) ;
 *    - chaque feuille reste attachée à son point de la tige, suit la tangente locale, et sa pointe fléchit
 *      avec un léger retard proportionnel à la distance à la base. Aucune rotation de groupe, aucun rebond.
 *  Superposition (bureau, ms) : 0–240 amorce · 240–600 pointe · 600–1080 vague · dès 770 ouverture des
 *  panneaux · 1080–2040 détachement et sortie à droite, avec une traînée qui s'estompe · 2400 accueil
 *  découvert (mobile : × 0,875).
 *  Non bloquant : aria-hidden, pointer-events:none ; un clic, toucher, défilement ou touche le retire
 *  immédiatement sans annuler l'action. Garde-fou de suppression 0,9 s après la fin prévue.
 * ============================================================
 */
(() => {
  const root = document.documentElement;
  const host = document.querySelector("[data-intro]");
  if (!host) return;
  if (!root.classList.contains("intro-on")) { host.remove(); return; }

  const DATA = /*__LAURIER__*/ null;
  const mobile = Math.min(innerWidth, innerHeight) < 700;
  // Durée : ≈ 2,4 s sur ordinateur, ≈ 2,1 s sur mobile (toutes les étapes sont étirées dans la même proportion)
  const SPEED = mobile ? 2.1 : 2.4;
  const TOTAL = 1000 * SPEED;
  let done = false, raf = 0, guard = 0;
  const y0scroll = scrollY;

  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    clearTimeout(guard);
    STOP.forEach((e) => removeEventListener(e, finish, true));
    removeEventListener("scroll", onScroll, true);
    root.classList.remove("intro-on");
    host.remove();
    dispatchEvent(new Event("intro:done"));   // main.js initialise alors les effets du site
  };
  const onScroll = () => { if (Math.abs(scrollY - y0scroll) > 2) finish(); };
  // Toute interaction retire l'ouverture tout de suite ; l'action elle-même n'est jamais annulée
  const STOP = ["pointerdown", "touchstart", "wheel", "keydown"];
  STOP.forEach((e) => addEventListener(e, finish, { capture: true, passive: true }));
  addEventListener("scroll", onScroll, { capture: true, passive: true });
  addEventListener("pageshow", (e) => { if (e.persisted) finish(); });
  // Contrôle image par image réservé aux tests (window.__INTRO_MANUAL__ posé par le banc d'essai)
  const MANUAL = !!window.__INTRO_MANUAL__;
  if (!MANUAL) guard = setTimeout(finish, TOTAL + 900);   // garde-fou absolu

  if (!DATA) { finish(); return; }
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => res(i)); i.onerror = rej; i.src = src; });
  // Ressources en retard (> 300 ms) ou en erreur : on montre directement le site
  const late = new Promise((_, rej) => { if (!MANUAL) setTimeout(() => rej(new Error("tard")), 300); });
  Promise.race([Promise.all([load("/splash/tige.webp"), load("/splash/feuilles.webp")]), late])
    .then(([tige, atlas]) => { if (!done) start(tige, atlas); })
    .catch(finish);

  function start(tige, atlas) {
    const canvas = host.querySelector("canvas");
    const panels = host.querySelectorAll("[data-panel]");
    const ctx = canvas.getContext("2d", { alpha: true, desynchronized: true });
    if (!ctx) return finish();
    const dpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 2);   // assez net, sans surcharger les téléphones
    const vw = innerWidth, vh = innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    // Même cadre que le logo HTML (07-motion.css) : la largeur s'adapte à l'écran ET à sa hauteur
    // (portrait : 90 % de la largeur ; paysage bas, ex. téléphone couché : limité par la hauteur)
    const portrait = vh >= vw;
    const logoW = Math.min(vw * (portrait ? 0.9 : 0.78), 680, vh * 1.09), k = logoW / DATA.w;
    const ox = (vw - logoW) / 2, oy = (vh - DATA.h * k) / 2;
    const A = dpr * k, E = dpr * ox, F = dpr * oy;

    /* ---- ligne centrale au repos : angles des segments ---- */
    const R = DATA.rest, N = R.length, SEG = DATA.L / (N - 1);
    const thR = new Float32Array(N - 1);
    for (let i = 0; i < N - 1; i++) thR[i] = Math.atan2(R[i + 1][1] - R[i][1], R[i + 1][0] - R[i][0]);
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

    /* ---- poses (paramètres) ----
       w : part de la vague (0 = forme du logo) · tip : redressement de la pointe · amp, kk, ph : vague
       base : orientation générale · px, py : position de la queue (repère de l'image du logo, y vers le bas) */
    const rightEdge = (vw - ox) / k;            // bord droit de l'écran dans le repère du logo
    const P = (t, o) => ({ t: t * SPEED, w: 0, tip: 0, amp: 0.45, kk: 1.15, ph: 0, base: -0.05, px: R[0][0], py: R[0][1], ...o });
    const poses = [
      P(0, {}),                                                                  // repos (= logo)
      P(180, { tip: 0.45, px: R[0][0] + 8, py: R[0][1] - 6 }),                   // pointe redressée
      P(330, { w: 0.55, tip: 0.3, ph: 0.9, px: R[0][0] + 150, py: R[0][1] - 70 }), // déploiement vers la droite
      P(470, { w: 1, amp: 0.55, kk: 1.2, ph: 2.0, px: R[0][0] + 390, py: 250 }),   // vague en S
      P(630, { w: 1, amp: 0.5, kk: 1.2, ph: 2.0 + Math.PI, px: R[0][0] + 760, py: 236 }), // inversion de courbure
      P(850, { w: 1, amp: 0.38, kk: 1.2, ph: 2.0 + 2 * Math.PI, px: rightEdge + 60, py: 226 }), // sortie à droite
      P(1000, { w: 1, amp: 0.34, kk: 1.2, ph: 2.0 + 2.6 * Math.PI, px: rightEdge + 600, py: 222 }),
    ];
    const KEYS = ["w", "tip", "amp", "kk", "ph", "base", "px", "py"];
    // Interpolation d'Hermite (Catmull-Rom non uniforme) : vitesses continues, pas d'à-coup aux poses
    const at = (t) => {
      let j = 0;
      while (j < poses.length - 2 && t > poses[j + 1].t) j++;
      const a = poses[j], b = poses[j + 1], h = b.t - a.t;
      const u = Math.min(1, Math.max(0, (t - a.t) / h));
      const pa = poses[j - 1], pb = poses[j + 2];
      const out = {};
      for (const key of KEYS) {
        const ma = pa ? ((b[key] - pa[key]) / (b.t - pa.t)) * h : (b[key] - a[key]) * 0.6;   // amorce immédiate
        const mb = pb ? ((pb[key] - a[key]) / (pb.t - a.t)) * h : (b[key] - a[key]);
        const u2 = u * u, u3 = u2 * u;
        out[key] = (2 * u3 - 3 * u2 + 1) * a[key] + (u3 - 2 * u2 + u) * ma + (-2 * u3 + 3 * u2) * b[key] + (u3 - u2) * mb;
      }
      return out;
    };

    /* ---- courbe à l'instant t : points et angles (longueur constante) ---- */
    const X = new Float32Array(N), Y = new Float32Array(N), TH = new Float32Array(N - 1);
    const curve = (q) => {
      X[0] = q.px; Y[0] = q.py;
      for (let i = 0; i < N - 1; i++) {
        const s = (i + 0.5) / (N - 1);
        const logo = thR[i] - q.tip * sm(0.5, 1, s);
        const wave = q.base + q.amp * Math.cos(2 * Math.PI * q.kk * s - q.ph);
        TH[i] = logo + (wave - logo) * q.w;
        X[i + 1] = X[i] + SEG * Math.cos(TH[i]);
        Y[i + 1] = Y[i] + SEG * Math.sin(TH[i]);
      }
    };
    // point et angle (lissé entre segments voisins) à l'abscisse normalisée s
    const frame = (s) => {
      const f = Math.min(N - 1.0001, Math.max(0, s * (N - 1)));
      const i = Math.floor(f), r = f - i;
      const x = X[i] + (X[i + 1] - X[i]) * r, y = Y[i] + (Y[i + 1] - Y[i]) * r;
      const c = Math.min(N - 2, Math.max(0, f - 0.5));
      const i0 = Math.floor(c), r0 = c - i0, i1 = Math.min(N - 2, i0 + 1);
      let d = TH[i1] - TH[i0];
      if (d > Math.PI) d -= 2 * Math.PI; else if (d < -Math.PI) d += 2 * Math.PI;
      return [x, y, TH[i0] + d * r0];
    };

    /* ---- feuilles : retard de la pointe (souplesse) ---- */
    const leaves = DATA.leaves.map((l) => ({ ...l, lag: null, tau: 22 + l.w * 0.12 }));
    const STRIPS = 4;
    const half = DATA.half, TW = tige.naturalWidth, DU = 5;

    const boxes = [];   // zones (px du canvas) occupées par la branche aux dernières images
    let t0 = 0, last = 0;
    const draw = (now) => {
      if (done) return;
      if (!t0) { t0 = now; last = now; }
      const t = now - t0, dt = Math.min(50, now - last); last = now;
      if (t >= TOTAL) return finish();
      render(t, dt);
      raf = requestAnimationFrame(draw);
    };
    if (MANUAL) { let prevT = 0; window.__introSeek = (t) => { render(t, Math.max(1, Math.min(50, t - prevT))); prevT = t; }; return; }
    raf = requestAnimationFrame(draw);

    function drawLaurel(t, alpha, update, dt) {
      curve(at(t));
      if (update) {
        let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
        for (let i = 0; i < N; i += 4) { a = Math.min(a, X[i]); c = Math.max(c, X[i]); b = Math.min(b, Y[i]); d = Math.max(d, Y[i]); }
        const m = 150;   // portée des feuilles autour de la tige (px du logo)
        boxes.push([Math.max(0, E + A * (a - m)), Math.max(0, F + A * (b - m)), Math.min(canvas.width, E + A * (c + m)), Math.min(canvas.height, F + A * (d + m))]);
      }
      ctx.globalAlpha = alpha;
      // tige : tranches de 5 px posées le long de la courbe
      for (let u = 0; u < TW; u += DU) {
        const [x, y, a] = frame(u / DATA.L);
        const c = Math.cos(a), s = Math.sin(a);
        ctx.setTransform(A * c, A * s, -A * s, A * c, E + A * x, F + A * y);
        const w = Math.min(DU + 0.8, TW - u);
        ctx.drawImage(tige, u, 0, w, 2 * half, 0, -half, w, 2 * half);
      }
      // feuilles : base attachée, angle relatif à la tangente locale, pointe qui fléchit avec retard
      for (const l of leaves) {
        const [x, y, a] = frame(l.s);
        const target = l.axis + (a - l.stem);
        if (l.lag === null) l.lag = target;
        if (update) l.lag += (target - l.lag) * (1 - Math.exp(-dt / l.tau));
        const bend = Math.max(-0.5, Math.min(0.5, l.lag - target)) * 0.75;
        const c = Math.cos(target), s = Math.sin(target);
        ctx.setTransform(A * c, A * s, -A * s, A * c, E + A * x, F + A * y);
        const ax = l.ax, ay = l.ay, bx = l.bx, by = l.by, len = l.w - bx;
        ctx.drawImage(atlas, ax, ay, bx, l.h, -bx, -by, bx, l.h);   // talon avant l'attache
        const sw = len / STRIPS;
        let prev = 0;
        for (let j = 0; j < STRIPS; j++) {
          const cur = bend * ((j + 1) / STRIPS) ** 2;                  // courbure croissante vers la pointe
          ctx.rotate(cur - prev); prev = cur;
          ctx.drawImage(atlas, ax + bx + j * sw, ay, Math.min(sw + 0.8, len - j * sw), l.h, 0, -by, Math.min(sw + 0.8, len - j * sw), l.h);
          ctx.translate(sw, 0);
        }
      }
      ctx.globalAlpha = 1;
    }

    function render(t, dt) {
      // panneaux : ouverture au centre à partir de 32 % de la durée, finie à la fin
      const o0 = 320 * SPEED, o1 = TOTAL;
      const ou = Math.min(1, Math.max(0, (t - o0) / (o1 - o0)));
      const open = ou < 0.5 ? 4 * ou * ou * ou : 1 - Math.pow(-2 * ou + 2, 3) / 2;
      panels[0].style.transform = `translate3d(${-open * vw * 0.52}px,0,0)`;
      panels[1].style.transform = `translate3d(${open * vw * 0.52}px,0,0)`;
      host.style.setProperty("--edge", Math.min(1, ou * 6).toFixed(3));

      // Traînée : l'image précédente n'est pas effacée d'un coup, elle s'estompe (≈ 0,12 s),
      // ce qui laisse un sillage doré derrière la branche quand elle accélère vers la droite
      // (seule la zone parcourue par la branche pendant les ~0,5 dernières secondes est traitée)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0,0,0,${(1 - Math.exp(-dt / 120)).toFixed(3)})`;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const b of boxes) { x0 = Math.min(x0, b[0]); y0 = Math.min(y0, b[1]); x1 = Math.max(x1, b[2]); y1 = Math.max(y1, b[3]); }
      if (x1 > x0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      if (boxes.length > 30) boxes.shift();
      ctx.globalCompositeOperation = "source-over";
      ctx.imageSmoothingQuality = "high";
      // Une position intermédiaire (opacité réduite) seulement quand la branche file vite vers la sortie :
      // la traînée reste continue sans doubler le travail pendant le reste de l'animation
      if (!mobile && t > 0.45 * TOTAL) drawLaurel(t - dt / 2, 0.45, false, dt);
      drawLaurel(t, 1, true, dt);
      if (!host.classList.contains("is-live")) host.classList.add("is-live");   // le canvas remplace le laurier fixe
    }
  }
})();
