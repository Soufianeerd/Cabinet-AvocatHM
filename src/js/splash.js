/**
 * ============================================================
 *  ÉCRAN D'OUVERTURE 3D — Three.js (WebGL) + shaders GLSL + GSAP
 * ============================================================
 *  Posé PAR-DESSUS le site (div.splash, position fixed, z-index 9999) :
 *  il ne touche à aucun contenu de la page et se retire tout seul.
 *
 *  Calques (static/splash/, même cadrage 1600 × 908 pour les 3 premiers,
 *  ce qui garantit qu'ils se superposent au pixel près) :
 *    hm.webp          → monogramme HM doré 3D            (plan, profondeur moyenne)
 *    typographie.webp → MANSOURI Hager · balance · AVOCATE (plan, au fond)
 *    laurier.webp     → branche de laurier seule          (plan 80 × 20 segments, au premier plan)
 *    voile.webp       → velours vert émeraude             (plan 64 × 64 segments, plein écran)
 *  Pour changer de logo : remplacer ces fichiers en gardant le même cadrage.
 *
 *  Chronologie (une seule timeline GSAP, ≈ 2,5 s) :
 *    0,00 s  logo complet, le velours « respire » (onde de tissu dans le vertex shader)
 *    0,40 s  la branche ondule en S, se tord légèrement en 3D et file vers la droite
 *            comme un ruban, de la pointe de la tige jusqu'à la dernière feuille
 *    0,85 s  HM et typographie s'effacent en dérivant doucement vers l'avant
 *    0,95 s  rideau : le velours s'ouvre de gauche à droite, bord adouci et drapé
 *            (calculé dans le fragment shader du voile)
 *    ≈2,5 s  arrêt du rendu, libération de la mémoire GPU, retrait du DOM
 *  Aucune paillette, aucun éclat, aucune lueur.
 * ============================================================
 */
// Imports ciblés (au lieu de « three » entier) : le fichier final ne contient que l'utile
import { WebGLRenderer } from "three/src/renderers/WebGLRenderer.js";
import { Scene } from "three/src/scenes/Scene.js";
import { PerspectiveCamera } from "three/src/cameras/PerspectiveCamera.js";
import { PlaneGeometry } from "three/src/geometries/PlaneGeometry.js";
import { ShaderMaterial } from "three/src/materials/ShaderMaterial.js";
import { Mesh } from "three/src/objects/Mesh.js";
import { Group } from "three/src/objects/Group.js";
import { TextureLoader } from "three/src/loaders/TextureLoader.js";
import { Vector2 } from "three/src/math/Vector2.js";
import { LinearFilter } from "three/src/constants.js";

/* ---------- Shaders du voile de velours ---------- */
const VEIL_VERT = /* glsl */ `
  uniform float uTime; uniform float uWipe;
  varying vec2 vUv; varying float vShade;
  void main() {
    vUv = uv;
    vec3 p = position;
    // Onde de tissu : deux houles lentes croisées + un pli qui se creuse à l'ouverture
    float w1 = sin(uv.x * 7.0 + uv.y * 2.0 + uTime * 0.9) * 10.0;
    float w2 = cos(uv.y * 9.0 - uTime * 0.7) * 7.0;
    float fold = sin((uv.x - uWipe) * 18.0) * 22.0 * smoothstep(0.0, 0.25, uWipe) * (1.0 - uWipe);
    p.z += w1 + w2 + fold;
    vShade = (w1 + w2 + fold) / 40.0;          // pente approximative → ombrage du drapé
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const VEIL_FRAG = /* glsl */ `
  uniform sampler2D uMap; uniform float uWipe; uniform float uTime; uniform vec2 uCover;
  varying vec2 vUv; varying float vShade;
  void main() {
    // Image « cover » : remplit l'écran sans déformation
    vec2 uv = (vUv - 0.5) * uCover + 0.5;
    vec3 col = texture2D(uMap, uv).rgb;
    col *= 0.92 + vShade * 0.35;                  // relief du tissu, jamais d'éclat
    // Rideau : bord diagonal doux et ondulé, qui balaie de gauche à droite
    float edge = mix(-0.35, 1.35, uWipe);
    float d = vUv.x + (vUv.y - 0.5) * 0.22 + sin(vUv.y * 7.0 + uTime * 1.4) * 0.018;
    float a = smoothstep(edge - 0.09, edge + 0.09, d);
    // Ombre portée du bord du rideau sur lui-même (profondeur du drapé)
    col *= mix(1.0, 0.7, (1.0 - smoothstep(edge, edge + 0.25, d)) * step(0.001, uWipe));
    gl_FragColor = vec4(col, a);
  }`;

/* ---------- Shaders des plans du logo (HM, typographie) ---------- */
const LOGO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LOGO_FRAG = /* glsl */ `
  uniform sampler2D uMap; uniform float uOpacity; uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec4 t = texture2D(uMap, vUv);
    // Reflet spéculaire très doux qui glisse sur le métal (≤ 10 %, aucune étincelle)
    float band = exp(-pow((vUv.x - 0.15 - uTime * 0.18) * 3.2, 2.0));
    t.rgb *= 1.0 + band * 0.10;
    gl_FragColor = vec4(t.rgb, t.a * uOpacity);
    if (gl_FragColor.a < 0.004) discard;
  }`;

/* ---------- Shaders de la branche de laurier (ruban organique) ---------- */
const LAUREL_VERT = /* glsl */ `
  uniform float uP;        // progression 0 → 1
  uniform float uW;        // largeur du plan (px)
  uniform float uTravel;   // distance de sortie (px)
  varying vec2 vUv; varying float vFade;
  void main() {
    vUv = uv;
    vec3 p = position;
    float u = uv.x;                                    // 0 = pointe de la tige, 1 = dernière feuille
    // Les feuilles tirent, la tige suit avec un léger retard : le mouvement se propage le long de la branche
    float lp = clamp(uP * 1.3 - (1.0 - u) * 0.3, 0.0, 1.0);
    float k = lp * lp * (3.0 - 2.0 * lp);             // départ souple, sortie fluide
    float env = sin(clamp(uP, 0.0, 1.0) * 3.14159);   // enveloppe : calme au début et à la fin
    // Ondulation en S qui court de la tige vers les feuilles
    // (unités du plan : 1 = largeur du logo)
    p.y += sin(u * 6.2832 * 0.9 - uP * 9.0) * 0.065 * env;
    // Torsion autour de l'axe de la branche + inclinaison en Y (perspective)
    p.z += sin(u * 4.7 + uP * 6.0) * 0.10 * env;
    p.z += (u - 0.5) * uW * 0.32 * env;
    p.y += (u - 0.5) * 0.045 * env;
    // Balayage horizontal progressif vers la droite
    p.x += k * uTravel;
    vFade = 1.0 - smoothstep(0.82, 1.0, lp);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const LAUREL_FRAG = /* glsl */ `
  uniform sampler2D uMap; varying vec2 vUv; varying float vFade;
  void main() { vec4 t = texture2D(uMap, vUv); gl_FragColor = vec4(t.rgb, t.a * vFade); if (gl_FragColor.a < 0.004) discard; }`;

const ASPECT = 908 / 1600; // cadrage commun des calques du logo

export function playSplash(host, { onDone } = {}) {
  const gsap = window.gsap;
  if (!gsap) throw new Error("GSAP absent");
  let renderer;
  try { renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
  catch { throw new Error("WebGL indisponible"); }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));   // DPR plafonné à 2
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = "srgb-linear";   // pas de conversion : les teintes restent celles des images
  renderer.domElement.className = "splash-canvas";

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 10, 20000);
  const group = new Group(); scene.add(group);
  const loader = new TextureLoader();
  const load = (src) => new Promise((res, rej) => loader.load(src, (t) => { /* couleurs passées telles quelles (sRGB) : fidèles aux fichiers */ t.minFilter = LinearFilter; t.generateMipmaps = false; res(t); }, undefined, rej));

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
  const track = (...x) => (disposables.push(...x), x[0]);
  let veil, hm, typo, laurel, logoW;
  const time = { t: 0 };

  const build = ([tVeil, tHm, tTypo, tLaurel]) => {
    track(tVeil, tHm, tTypo, tLaurel);
    // Voile plein écran (un peu plus grand pour que les ondes ne laissent jamais voir le bord)
    const vMat = track(new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, depthWrite: false,
      uniforms: { uMap: { value: tVeil }, uTime: { value: 0 }, uWipe: { value: 0 }, uCover: { value: new Vector2(1, 1) } } }));
    veil = new Mesh(track(new PlaneGeometry(1, 1, 64, 64)), vMat); veil.position.z = -60; veil.renderOrder = 0; scene.add(veil);

    const logoMat = (map) => track(new ShaderMaterial({ vertexShader: LOGO_VERT, fragmentShader: LOGO_FRAG, transparent: true, depthWrite: false,
      uniforms: { uMap: { value: map }, uOpacity: { value: 1 }, uTime: { value: 0 } } }));
    // Plans décalés en profondeur ; chacun est agrandi selon sa distance pour que, vus de face, ils se superposent exactement
    typo = new Mesh(track(new PlaneGeometry(1, ASPECT)), logoMat(tTypo)); typo.userData.z = 0;
    hm = new Mesh(track(new PlaneGeometry(1, ASPECT)), logoMat(tHm)); hm.userData.z = 45;
    laurel = new Mesh(track(new PlaneGeometry(1, ASPECT, 80, 20)), track(new ShaderMaterial({ vertexShader: LAUREL_VERT, fragmentShader: LAUREL_FRAG, transparent: true, depthWrite: false,
      uniforms: { uMap: { value: tLaurel }, uP: { value: 0 }, uW: { value: 1 }, uTravel: { value: 1 } } }))); laurel.userData.z = 90;
    [typo, hm, laurel].forEach((m, i) => { m.renderOrder = i + 1; group.add(m); });
    layout(tVeil.image.width / tVeil.image.height);
  };

  const layout = (veilAspect = 1.5) => {
    if (!veil) return;
    // Voile : couvre l'écran à sa profondeur (z = -60), +12 % de marge
    const s = (dist + 60) / dist;
    veil.scale.set(vw * s * 1.12, vh * s * 1.12, 1);
    const screen = vw / vh;
    veil.material.uniforms.uCover.value.set(screen > veilAspect ? 1 : screen / veilAspect, screen > veilAspect ? veilAspect / screen : 1);
    // Logo : largeur visible = min(78 % de l'écran, 680 px)
    logoW = Math.min(vw * 0.78, 680);
    for (const m of [typo, hm, laurel]) {
      const k = (dist - m.userData.z) / dist;
      m.scale.set(logoW * k, logoW * k, logoW * k);
      m.position.z = m.userData.z;
    }
    laurel.material.uniforms.uW.value = 1;
    laurel.material.uniforms.uTravel.value = (vw / 2 + logoW * 0.75) / (logoW * ((dist - 90) / dist));   // en unités du plan
  };

  const render = () => {
    time.t += gsap.ticker.deltaRatio(60) / 60;
    if (veil) { veil.material.uniforms.uTime.value = time.t; hm.material.uniforms.uTime.value = time.t; typo.material.uniforms.uTime.value = time.t; }
    // Légère respiration de la scène (parallaxe de profondeur), imperceptible mais vivante
    group.rotation.y = Math.sin(time.t * 0.8) * 0.035; group.rotation.x = Math.cos(time.t * 0.6) * 0.02;
    renderer.render(scene, camera);
  };

  let tl, done = false;
  const cleanup = () => {
    if (done) return; done = true;
    tl?.kill(); gsap.ticker.remove(render); removeEventListener("resize", onResize);
    disposables.forEach((d) => d.dispose?.());
    renderer.dispose(); renderer.forceContextLoss?.(); renderer.domElement.remove();
    onDone?.();
  };
  const onResize = () => { size(); layout(veil?.material.uniforms.uMap.value.image.width / veil?.material.uniforms.uMap.value.image.height); };
  addEventListener("resize", onResize);

  const ready = Promise.all(["/splash/voile.webp", "/splash/hm.webp", "/splash/typographie.webp", "/splash/laurier.webp"].map(load)).then((tex) => {
    build(tex);
    host.appendChild(renderer.domElement);
    render();                                  // première image identique au logo statique
    host.classList.add("is-gl");               // le canvas remplace la version HTML
    gsap.ticker.add(render);
    const L = laurel.material.uniforms, V = veil.material.uniforms;
    tl = gsap.timeline({ onComplete: cleanup });
    tl.to(L.uP, { value: 1, duration: 2.1, ease: "power2.inOut" }, 0.4)
      .to([hm.material.uniforms.uOpacity, typo.material.uniforms.uOpacity], { value: 0, duration: 1.15, ease: "power2.inOut" }, 0.85)
      .to([hm.position, typo.position], { y: "+=14", duration: 1.3, ease: "power2.inOut" }, 0.85)
      .to(hm.position, { z: "+=60", duration: 1.3, ease: "power2.inOut" }, 0.85)
      .to(V.uWipe, { value: 1, duration: 1.5, ease: "power3.inOut" }, 0.95)
      .add(() => host.classList.add("is-open"), 1.2);   // le site redevient cliquable pendant l'ouverture
  });
  return { ready, skip: cleanup };
}
