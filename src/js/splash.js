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
 *  Chronologie (une seule timeline GSAP, ≈ 4,3 s, courbes « sine » partout) :
 *    0,0 s   logo complet, le velours « respire » (onde de tissu dans le vertex shader)
 *    0,6 s   la branche glisse le long d'une trajectoire ondulée vers la droite, comme un ruban
 *            qui suit sa propre courbe (chaque point emprunte la même vague)
 *    1,5 s   HM et typographie s'effacent en dérivant doucement vers l'avant
 *    dès 0,7 s  le velours s'ouvre de gauche à droite DANS LE SILLAGE de la branche : le bord du
 *            rideau suit la pointe de la tige (calculé à chaque image), bord adouci et drapé
 *    ≈4,3 s  arrêt du rendu, libération de la mémoire GPU, retrait du DOM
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
import { Vector3 } from "three/src/math/Vector3.js";
import { LinearFilter } from "three/src/constants.js";

/* ---------- Masque du rideau, commun au voile et au logo (coordonnées écran) ----------
   Le logo est « imprimé » sur le velours : le rideau les emporte ensemble, d'un seul geste. */
const CURTAIN = /* glsl */ `
  uniform float uWipe; uniform vec2 uRes; uniform float uTime;
  float curtain() {
    vec2 s = gl_FragCoord.xy / uRes;                    // 0 → 1 sur l'écran
    float edge = mix(-0.35, 1.35, uWipe);
    float d = s.x + (0.5 - s.y) * 0.22 + sin(s.y * 7.0 + uTime * 1.4) * 0.018;
    return smoothstep(edge - 0.09, edge + 0.09, d);     // 0 = ouvert (site visible), 1 = velours
  }`;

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
  uniform sampler2D uMap; uniform vec2 uCover;
  varying vec2 vUv; varying float vShade;
  ${CURTAIN}
  void main() {
    // Image « cover » : remplit l'écran sans déformation
    vec2 uv = (vUv - 0.5) * uCover + 0.5;
    vec3 col = texture2D(uMap, uv).rgb;
    col *= 0.92 + vShade * 0.35;                  // relief du tissu, jamais d'éclat
    // Rideau : bord diagonal doux et ondulé, qui balaie de gauche à droite (+ ombre du drapé près du bord)
    float a = curtain();
    col *= mix(0.72, 1.0, smoothstep(0.0, 1.0, a * 1.6 - 0.3));
    gl_FragColor = vec4(col * a, a);                 // alpha prémultiplié (sinon halo sur le site)
  }`;

/* ---------- Shaders des plans du logo (HM, typographie) ---------- */
const LOGO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const LOGO_FRAG = /* glsl */ `
  uniform sampler2D uMap; uniform float uOpacity;
  varying vec2 vUv;
  ${CURTAIN}
  void main() {
    vec4 t = texture2D(uMap, vUv);
    // Reflet spéculaire très doux qui glisse sur le métal (≤ 10 %, aucune étincelle)
    float band = exp(-pow((vUv.x - 0.15 - uTime * 0.18) * 3.2, 2.0));
    t.rgb *= 1.0 + band * 0.10;
    float al = t.a * uOpacity * curtain();
    gl_FragColor = vec4(t.rgb * al, al);
    if (gl_FragColor.a < 0.004) discard;
  }`;

/* ---------- Shaders de la branche de laurier (ruban organique) ---------- */
const LAUREL_VERT = /* glsl */ `
  uniform float uP;        // progression 0 → 1 (pilotée par GSAP)
  uniform float uW;        // largeur du plan (unités du plan)
  uniform float uTravel;   // distance de sortie (unités du plan)
  varying vec2 vUv; varying float vFade;
  // Trajectoire ondulée : chaque point de la branche suit la MÊME vague en avançant.
  // Résultat : la branche glisse comme un ruban le long de sa propre courbe (effet « serpent »),
  // sans saccade ni étirement, et s'oriente naturellement dans le sens du mouvement.
  float wave(float x) { return sin(x * 3.6) * 0.75 + sin(x * 1.7 + 1.2) * 0.25; }
  void main() {
    vUv = uv;
    vec3 p = position;
    float u = uv.x;                                     // 0 = pointe de la tige, 1 = dernière feuille
    float amp = smoothstep(0.0, 0.3, uP) * 0.085;       // l'ondulation naît doucement (départ = logo intact)
    float x0 = p.x;
    p.x += uTravel * uP;                                // avance continue vers la droite
    float dy = (wave(p.x) - wave(x0)) * amp;            // vague parcourue depuis la position de départ
    p.y += dy;
    p.z += (cos(p.x * 3.6) - cos(x0 * 3.6)) * amp * 0.9;  // la vague s'enroule légèrement en profondeur
    p.z += (u - 0.5) * 0.18 * sin(uP * 3.14159);        // inclinaison en Y (perspective) au milieu du trajet
    p.y += uP * uP * 0.06;                              // la branche monte à peine en s'éloignant
    vFade = 1.0 - smoothstep(0.86, 1.0, uP);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const LAUREL_FRAG = /* glsl */ `
  uniform sampler2D uMap; varying vec2 vUv; varying float vFade;
  void main() { vec4 t = texture2D(uMap, vUv); float al = t.a * vFade; gl_FragColor = vec4(t.rgb * al, al); if (al < 0.004) discard; }`;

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

  // Uniformes partagés par le voile et le logo (le rideau les emporte ensemble)
  const shared = { uWipe: { value: 0 }, uRes: { value: new Vector2(1, 1) }, uTime: { value: 0 } };
  // 1 unité de la scène = 1 pixel CSS au plan z = 0
  let vw = innerWidth, vh = innerHeight, dist = 1;
  const size = () => {
    vw = innerWidth; vh = innerHeight;
    dist = vh / 2 / Math.tan((camera.fov * Math.PI) / 360);
    camera.aspect = vw / vh; camera.position.set(0, 0, dist); camera.updateProjectionMatrix();
    renderer.setSize(vw, vh, false);
    renderer.getDrawingBufferSize(shared.uRes.value);
  };
  size();

  const disposables = [];
  const track = (...x) => (disposables.push(...x), x[0]);
  let veil, hm, typo, laurel, logoW;
  const time = { t: 0 };
  const wipe = { tween: 0 };          // complément de fin d'ouverture (après la sortie de la branche)
  const tail = new Vector3();

  const build = ([tVeil, tHm, tTypo, tLaurel]) => {
    track(tVeil, tHm, tTypo, tLaurel);
    // Voile plein écran (un peu plus grand pour que les ondes ne laissent jamais voir le bord)
    const vMat = track(new ShaderMaterial({ vertexShader: VEIL_VERT, fragmentShader: VEIL_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false,
      uniforms: { uMap: { value: tVeil }, uCover: { value: new Vector2(1, 1) }, ...shared } }));
    veil = new Mesh(track(new PlaneGeometry(1, 1, 64, 64)), vMat); veil.position.z = -60; veil.renderOrder = 0; scene.add(veil);

    const logoMat = (map) => track(new ShaderMaterial({ vertexShader: LOGO_VERT, fragmentShader: LOGO_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false,
      uniforms: { uMap: { value: map }, uOpacity: { value: 1 }, ...shared } }));
    // Plans décalés en profondeur ; chacun est agrandi selon sa distance pour que, vus de face, ils se superposent exactement
    typo = new Mesh(track(new PlaneGeometry(1, ASPECT)), logoMat(tTypo)); typo.userData.z = 0;
    hm = new Mesh(track(new PlaneGeometry(1, ASPECT)), logoMat(tHm)); hm.userData.z = 45;
    laurel = new Mesh(track(new PlaneGeometry(1, ASPECT, 80, 20)), track(new ShaderMaterial({ vertexShader: LAUREL_VERT, fragmentShader: LAUREL_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false,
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
    laurel.material.uniforms.uTravel.value = (vw / 2 + logoW * 0.9) / (logoW * ((dist - 90) / dist));   // en unités du plan : sortie complète à droite
  };

  const render = () => {
    time.t += gsap.ticker.deltaRatio(60) / 60;
    shared.uTime.value = time.t;
    // Légère respiration de la scène (parallaxe de profondeur), imperceptible mais vivante
    group.rotation.y = Math.sin(time.t * 0.8) * 0.035; group.rotation.x = Math.cos(time.t * 0.6) * 0.02;
    // Le rideau suit la branche : son bord reste juste derrière la pointe de la tige, d'un seul mouvement
    if (laurel) {
      const L = laurel.material.uniforms;
      tail.set(-0.42 + L.uTravel.value * L.uP.value, 0, 0).applyMatrix4(laurel.matrixWorld).project(camera);
      const tailX = (tail.x + 1) / 2;                                   // 0 = bord gauche, 1 = bord droit de l'écran
      const follow = (tailX - 0.5 + 0.35) / 1.7;                         // bord du rideau ≈ une demi-largeur d’écran derrière la tige
      shared.uWipe.value = Math.min(1, Math.max(0, follow, wipe.tween));
    }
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
    const L = laurel.material.uniforms;
    /* Une seule timeline, ≈ 4,3 s, tout en courbes douces (sine) : rien ne démarre ni ne s'arrête sec.
       La branche part la première ; le rideau s'ouvre dans son sillage, en suivant sa progression. */
    tl = gsap.timeline({ onComplete: cleanup });
    tl.to(L.uP, { value: 1, duration: 3.4, ease: "sine.inOut" }, 0.6)
      .to([hm.material.uniforms.uOpacity, typo.material.uniforms.uOpacity], { value: 0.5, duration: 1.8, ease: "sine.inOut" }, 1.4)
      .to([hm.position, typo.position], { y: "+=12", duration: 1.8, ease: "sine.inOut" }, 1.5)
      .to(hm.position, { z: "+=50", duration: 1.8, ease: "sine.inOut" }, 1.5)
      .to(wipe, { tween: 1, duration: 1.5, ease: "sine.inOut" }, 2.7)
      .add(() => host.classList.add("is-open"), 2.6);   // le site redevient cliquable pendant l'ouverture
  });
  return { ready, skip: cleanup };
}
