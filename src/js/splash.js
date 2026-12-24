/**
 * ============================================================
 *  ÉCRAN D'OUVERTURE 3D — Three.js (WebGL) + shaders GLSL + GSAP
 * ============================================================
 *  Posé PAR-DESSUS le site (div.splash, position fixed, z-index 9999) :
 *  il ne touche à aucun contenu de la page et se retire tout seul.
 *
 *  Calques (static/splash/, même cadrage 1600 × 908 pour les 3 premiers,
 *  ce qui garantit qu'ils se superposent au pixel près) :
 *    hm.webp          → monogramme HM doré
 *    typographie.webp → MANSOURI Hager · balance · AVOCATE
 *    laurier.webp     → branche de laurier seule (plan 160 × 24 segments)
 *    voile.webp       → velours vert émeraude (plan 64 × 64 segments, plein écran)
 *  Pour changer de logo : remplacer ces fichiers en gardant le même cadrage.
 *  L'axe de la tige est recalculé automatiquement à partir de l'image du laurier.
 *
 *  Chorégraphie (une seule timeline GSAP, ≈ 4,2 s) — d'après la vidéo de référence :
 *    0,0 → 1,1 s  logo complet sur le velours qui respire ; la caméra avance doucement
 *    1,1 → 3,1 s  LE LAURIER SE DÉTACHE DU MONOGRAMME ET FILE VERS LA DROITE COMME UN SERPENT :
 *                 chaque point glisse le long de la tige elle-même, puis d'une route ondulée ;
 *                 la queue de la tige passe exactement là où se trouvaient les feuilles
 *    2,5 → 4,2 s  OUVERTURE EN DEUX BATTANTS : le velours et le logo se fendent au centre,
 *                 les battants glissent vers les côtés (ombre sur la tranche) et le site
 *                 apparaît en grandissant derrière eux
 *  Aucune paillette, aucun éclat, aucune lueur.
 * ============================================================
 */
// Imports ciblés : le fichier final ne contient que l'utile
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import { Scene } from "three/src/scenes/Scene.js";
import { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
import { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { TextureLoader } from "three/src/loaders/TextureLoader.js";
import { Vector2 } from "three/src/math/Vector2.js";
import { LinearFilter } from "three/src/constants.js";

const ASPECT = 908 / 1600;   // cadrage commun des calques du logo
const SPINE_N = 96;          // nombre de points de l'axe de la tige

/* ---------- Battants (velours + logo) : chaque calque existe en deux exemplaires, gauche et droit ----------
   uSide = -1 (battant gauche) ou +1 (droit) ; uSeam = abscisse de la fente ; uOpen = écartement (px).
   Chaque exemplaire ne garde que sa moitié, mesurée AVANT le glissement : au repos, les deux moitiés
   se recollent au pixel près. */
const DOOR_VERT = /* glsl */ `
  uniform float uOpen; uniform float uSide; uniform float uTime; uniform float uWave;
  varying vec2 vUv; varying float vX0; varying float vShade;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Onde de tissu (velours seulement : uWave = 1)
    float w = (sin(uv.x * 7.0 + uv.y * 2.0 + uTime * 0.9) * 10.0 + cos(uv.y * 9.0 - uTime * 0.7) * 7.0) * uWave;
    p.z += w;
    vShade = w / 34.0;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vX0 = world.x;                       // position avant ouverture
    world.x += uSide * uOpen;            // glissement du battant
    world.z -= uOpen * 0.08 * uWave;     // le velours recule légèrement en s'ouvrant (profondeur)
    gl_Position = projectionMatrix * viewMatrix * world;
  }`;
const DOOR_FRAG = /* glsl */ `
  uniform sampler2D uMap; uniform float uSide; uniform float uSeam; uniform float uOpacity; uniform float uOpen;
  uniform vec2 uCover; uniform float uWave;
  varying vec2 vUv; varying float vX0; varying float vShade;
  void main() {
    float side = (vX0 - uSeam) * uSide;  // distance à la fente, du côté de ce battant
    if (side < 0.0) discard;
    vec2 uv = mix(vUv, (vUv - 0.5) * uCover + 0.5, uWave);
    vec4 t = texture2D(uMap, uv);
    vec3 col = t.rgb * (0.92 + vShade * 0.35);
    // Tranche du battant : ombre douce qui n'apparaît que lorsque la porte s'entrouvre
    col *= 1.0 - (1.0 - smoothstep(0.0, 90.0, side)) * 0.5 * smoothstep(0.0, 40.0, uOpen);
    float a = t.a * uOpacity;
    if (a < 0.004) discard;
    gl_FragColor = vec4(col * a, a);     // alpha prémultiplié
  }`;

/* ---------- Laurier : un serpent qui suit sa propre tige ----------
   road(x) = hauteur de la tige à l'abscisse x (lue dans l'image), prolongée au-delà de la pointe par une
   ondulation. Chaque point du laurier est repéré par son écart perpendiculaire à la route ; quand la branche
   avance de uD, il se replace à x + uD sur la route avec le même écart : la tige glisse dans son propre
   sillon et les feuilles l'accompagnent, comme un serpent. */
const LAUREL_VERT = /* glsl */ `
  uniform float uSpine[${SPINE_N}];
  uniform float uX0; uniform float uX1;
  uniform float uD; uniform float uTime;
  varying vec2 vUv;
  float spineAt(float x) {
    float f = clamp((x - uX0) / (uX1 - uX0), 0.0, 1.0) * ${(SPINE_N - 1).toFixed(1)};
    int i = int(floor(f)); float k = fract(f);
    float a = uSpine[0]; float b = uSpine[0];
    for (int j = 0; j < ${SPINE_N}; j++) { if (j == i) a = uSpine[j]; if (j == i + 1) b = uSpine[j]; }
    if (i >= ${SPINE_N - 1}) b = a;
    return mix(a, b, k);
  }
  float road(float x) {
    if (x <= uX1) return spineAt(x);
    float e = spineAt(uX1);
    float slope = (e - spineAt(uX1 - 0.04)) / 0.04;
    float dx = x - uX1;
    return e + slope * dx * exp(-dx * 4.0)
             + sin(dx * 9.0) * 0.05 * smoothstep(0.0, 0.25, dx)
             + sin(dx * 3.1 + 0.6) * 0.03 * smoothstep(0.0, 0.5, dx);
  }
  // Normale adoucie (× 0,55) : les feuilles suivent la courbe sans se froisser
  vec2 normalAt(float x) { return normalize(vec2(-0.55 * (road(x + 0.006) - road(x - 0.006)) / 0.012, 1.0)); }
  void main() {
    vUv = uv;
    vec3 p = position;
    float x0 = p.x;
    float dist = (p.y - road(x0)) * normalAt(x0).y;   // écart perpendiculaire à la tige
    float x1 = x0 + uD;
    vec2 q = vec2(x1, road(x1)) + normalAt(x1) * dist;
    p.xy = q;
    // Vie du ruban : légère torsion 3D pendant le trajet
    float env = smoothstep(0.0, 0.08, uD);
    p.z += (sin(x1 * 10.0 - uTime * 2.0) * 0.025 + dist * sin(x1 * 6.0) * 0.3) * env;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const LAUREL_FRAG = /* glsl */ `
  uniform sampler2D uMap; varying vec2 vUv;
  void main() { vec4 t = texture2D(uMap, vUv); if (t.a < 0.004) discard; gl_FragColor = vec4(t.rgb * t.a, t.a); }`;

/** Axe de la tige, lu dans l'image du laurier : pour chaque colonne, centre de la matière dorée, lissé. */
function spineFrom(image) {
  const W = 400, H = Math.round(W * ASPECT);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0, W, H);
  const px = g.getImageData(0, 0, W, H).data;
  const col = []; let first = -1, last = -1;
  for (let x = 0; x < W; x++) {
    let s = 0, m = 0;
    for (let y = 0; y < H; y++) { const a = px[(y * W + x) * 4 + 3]; if (a > 40) { s += a; m += a * y; } }
    col.push(s > 0 ? m / s : null);
    if (s > 0) { if (first < 0) first = x; last = x; }
  }
  if (first < 0) { first = 0; last = W - 1; }
  const sm = [];
  for (let x = first; x <= last; x++) {
    let s = 0, n = 0;
    for (let k = -14; k <= 14; k++) { const v = col[x + k]; if (v != null) { s += v; n++; } }
    sm.push(n ? s / n : (sm.length ? sm[sm.length - 1] : H / 2));
  }
  const toX = (x) => x / W - 0.5, toY = (y) => ASPECT / 2 - (y / H) * ASPECT;
  const spine = [];
  for (let i = 0; i < SPINE_N; i++) spine.push(toY(sm[Math.round((i / (SPINE_N - 1)) * (sm.length - 1))]));
  return { spine, x0: toX(first), x1: toX(last) };
}

export function playSplash(host, { onDone } = {}) {
  const gsap = window.gsap;
  if (!gsap) throw new Error("GSAP absent");
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { throw new Error("WebGL indisponible"); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));   // DPR plafonné à 2
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = "srgb-linear";   // couleurs des images restituées telles quelles
  renderer.domElement.className = "splash-canvas";

  const root = document.documentElement;
  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 10, 20000);
  const loader = new TextureLoader();
  const load = (src) => new Promise((res, rej) => loader.load(src, (t) => { t.minFilter = LinearFilter; t.generateMipmaps = false; res(t); }, undefined, rej));

  // Uniformes partagés par tous les battants (déclarés avant size() / layout())
  const shared = { uOpen: { value: 0 }, uSeam: { value: 0 }, uTime: { value: 0 } };
  // 1 unité de la scène = 1 pixel CSS au plan z = 0
  let vw = innerWidth, vh = innerHeight, dist = 1;
  const size = () => {
    vw = innerWidth; vh = innerHeight;
    dist = vh / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.aspect = vw / vh; camera.position.set(0, 0, dist); camera.updateProjectionMatrix();
    renderer.setSize(vw, vh, false);
  };
  size();

  const disposables = [];
  const track = (x) => (disposables.push(x), x);
  const cam = { dolly: 0 };
  const time = { t: 0 };
  const veils = [], logos = [];
  let laurel = null, logoW = 600, spine = null, veilAspect = 1.5;

  const doorMat = (map, side, wave) => track(new ShaderMaterial({
    vertexShader: DOOR_VERT, fragmentShader: DOOR_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
    uniforms: { uMap: { value: map }, uSide: { value: side }, uWave: { value: wave }, uOpacity: { value: 1 }, uCover: { value: new Vector2(1, 1) }, ...shared },
  }));

  const layout = () => {
    if (!laurel) return;
    const screen = vw / vh;
    for (const v of veils) {
      const s = ((dist + 60) / dist) * 1.15;   // plus grand que l'écran : aucun bord visible pendant l'onde
      v.scale.set(vw * s, vh * s, 1);
      v.material.uniforms.uCover.value.set(screen > veilAspect ? 1 : screen / veilAspect, screen > veilAspect ? veilAspect / screen : 1);
    }
    logoW = Math.min(vw * 0.78, 680);
    // Chaque plan est agrandi selon sa profondeur : vus de face, ils se superposent exactement
    for (const m of [...logos, laurel]) {
      const k = (dist - m.userData.z) / dist;
      m.scale.set(logoW * k, logoW * k, logoW * k);
      m.position.z = m.userData.z;
    }
  };

  const build = ([tVeil, tHm, tTypo, tLaurel]) => {
    [tVeil, tHm, tTypo, tLaurel].forEach(track);
    veilAspect = tVeil.image.width / tVeil.image.height;
    spine = spineFrom(tLaurel.image);
    const gVeil = track(new PlaneGeometry(1, 1, 64, 64)), gLogo = track(new PlaneGeometry(1, ASPECT));
    for (const side of [-1, 1]) {
      const v = new Mesh(gVeil, doorMat(tVeil, side, 1)); v.position.z = -60; v.renderOrder = 0; scene.add(v); veils.push(v);
      for (const [tex, z, order] of [[tTypo, 0, 1], [tHm, 40, 2]]) {
        const m = new Mesh(gLogo, doorMat(tex, side, 0)); m.userData.z = z; m.renderOrder = order; scene.add(m); logos.push(m);
      }
    }
    laurel = new Mesh(track(new PlaneGeometry(1, ASPECT, 160, 24)), track(new ShaderMaterial({
      vertexShader: LAUREL_VERT, fragmentShader: LAUREL_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
      uniforms: { uMap: { value: tLaurel }, uSpine: { value: spine.spine }, uX0: { value: spine.x0 }, uX1: { value: spine.x1 }, uD: { value: 0 }, uTime: shared.uTime },
    })));
    laurel.userData.z = 80; laurel.renderOrder = 3; scene.add(laurel);
    layout();
  };

  const render = () => {
    time.t += gsap.ticker.deltaRatio(60) / 60;
    shared.uTime.value = time.t;
    camera.position.z = dist * (1 - cam.dolly);   // la caméra avance lentement vers le logo
    renderer.render(scene, camera);
  };

  let tl, done = false;
  const cleanup = () => {
    if (done) return; done = true;
    tl?.kill(); gsap.ticker.remove(render); removeEventListener("resize", onResize);
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove();
    root.classList.remove("splash-zoom");
    onDone?.();
  };
  const onResize = () => { size(); layout(); };
  addEventListener("resize", onResize);

  const ready = Promise.all(["/splash/voile.webp", "/splash/hm.webp", "/splash/typographie.webp", "/splash/laurier.webp"].map(load)).then((tex) => {
    build(tex);
    host.appendChild(renderer.domElement);
    render();                                  // première image identique au logo statique
    host.classList.add("is-gl");               // le canvas remplace la version HTML
    gsap.ticker.add(render);
    const L = laurel.material.uniforms;
    // Distance (en largeurs de logo) pour que la queue de la tige sorte entièrement par la droite
    const travel = vw / 2 / logoW - spine.x0 + 0.2;
    tl = gsap.timeline({ onComplete: cleanup });
    tl.to(cam, { dolly: 0.045, duration: 3.2, ease: "sine.inOut" }, 0)
      .to(L.uD, { value: travel, duration: 2.0, ease: "power2.inOut" }, 1.1)
      .add(() => root.classList.remove("splash-zoom"), 2.5)   // le site grandit derrière les battants
      .to(shared.uOpen, { value: vw * 0.62, duration: 1.7, ease: "power3.inOut" }, 2.5)
      .add(() => host.classList.add("is-open"), 3.1);          // le site redevient cliquable
  });
  return { ready, skip: cleanup };
}
