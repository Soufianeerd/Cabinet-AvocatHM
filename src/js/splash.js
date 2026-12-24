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
 *    laurier.webp     → branche de laurier seule (ruban ondulant, sans froissement)
 *    voile.webp       → velours vert émeraude (plan 64 × 64 segments, plein écran)
 *  Pour changer de logo : remplacer ces fichiers en gardant le même cadrage.
 *
 *  Chorégraphie (une seule timeline GSAP, ≈ 4,2 s) — d'après la vidéo de référence :
 *    0,0 → 1,1 s  logo complet sur le velours qui respire ; la caméra avance doucement
 *    1,1 → 3,1 s  LE LAURIER SE DÉTACHE DU MONOGRAMME ET FILE VERS LA DROITE COMME UN SERPENT :
 *                 la branche ondule comme un ruban (vague qui la parcourt) en filant vers la droite
 *    2,5 → 4,2 s  OUVERTURE EN DEUX BATTANTS : le velours et le logo se fendent au centre,
 *                 les battants glissent vers les côtés (ombre sur la tranche) et dévoilent le site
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
import { LinearFilter, LinearMipmapLinearFilter } from "three/src/constants.js";

const ASPECT = 908 / 1600;   // cadrage commun des calques du logo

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

/* ---------- Laurier : un ruban qui ondule en partant vers la droite ----------
   Une vague douce parcourt la branche de gauche à droite (hauteur + profondeur). Le déplacement ne dépend
   que de l'abscisse et reste de faible pente : les feuilles se courbent avec la tige sans jamais se froisser.
   En plus, la branche entière glisse vers la droite sur une trajectoire ondulée (calculée dans render()). */
const LAUREL_VERT = /* glsl */ `
  uniform float uAmp; uniform float uPhase;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float a = p.x * 11.0 - uPhase;          // longueur d'onde ≈ 0,57 largeur de logo
    p.y += sin(a) * uAmp;
    p.z += cos(a) * uAmp * 0.9;             // le ruban ondule aussi en profondeur
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const LAUREL_FRAG = /* glsl */ `
  uniform sampler2D uMap; varying vec2 vUv;
  void main() { vec4 t = texture2D(uMap, vUv); if (t.a < 0.004) discard; gl_FragColor = vec4(t.rgb * t.a, t.a); }`;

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
  const load = (src) => new Promise((res, rej) => loader.load(src, (t) => { t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; res(t); }, undefined, rej));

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
  let laurel = null, logoW = 600, veilAspect = 1.5;
  const path = { d: 0 };   // avancée de la branche, en largeurs de logo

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
    const gVeil = track(new PlaneGeometry(1, 1, 64, 64)), gLogo = track(new PlaneGeometry(1, ASPECT));
    for (const side of [-1, 1]) {
      const v = new Mesh(gVeil, doorMat(tVeil, side, 1)); v.position.z = -60; v.renderOrder = 0; scene.add(v); veils.push(v);
      for (const [tex, z, order] of [[tTypo, 0, 1], [tHm, 40, 2]]) {
        const m = new Mesh(gLogo, doorMat(tex, side, 0)); m.userData.z = z; m.renderOrder = order; scene.add(m); logos.push(m);
      }
    }
    laurel = new Mesh(track(new PlaneGeometry(1, ASPECT, 200, 1)), track(new ShaderMaterial({
      vertexShader: LAUREL_VERT, fragmentShader: LAUREL_FRAG, transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: false,
      uniforms: { uMap: { value: tLaurel }, uAmp: { value: 0 }, uPhase: { value: 0 } },
    })));
    laurel.userData.z = 80; laurel.renderOrder = 3; scene.add(laurel);
    layout();
  };

  const render = () => {
    time.t += gsap.ticker.deltaRatio(60) / 60;
    shared.uTime.value = time.t;
    camera.position.z = dist * (1 - cam.dolly);   // la caméra avance lentement vers le logo
    if (laurel) {
      // Trajectoire ondulée : y = vague amortie au départ ; l'angle suit la tangente de la vague
      const d = path.d, amp = Math.min(1, d / 0.35) * 0.05;
      const wave = (x) => Math.sin(x * 5.2) * amp;
      const k = laurel.scale.x;
      laurel.position.x = d * k;
      laurel.position.y = wave(d) * k;
      laurel.rotation.z = Math.atan((wave(d + 0.01) - wave(d - 0.01)) / 0.02) * 0.35;
      // Vague du ruban : elle s'installe dès que la branche se détache et court de gauche à droite
      const u = laurel.material.uniforms;
      u.uAmp.value = Math.min(1, d / 0.25) * 0.022;
      u.uPhase.value = d * 14 + time.t * 0.5;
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
  const onResize = () => { size(); layout(); };
  addEventListener("resize", onResize);

  const ready = Promise.all(["/splash/voile.webp", "/splash/hm.webp", "/splash/typographie.webp", "/splash/laurier.webp"].map(load)).then((tex) => {
    build(tex);
    host.appendChild(renderer.domElement);
    render();                                  // première image identique au logo statique
    host.classList.add("is-gl");               // le canvas remplace la version HTML
    gsap.ticker.add(render);
    // Distance (en largeurs de logo) pour que la branche sorte entièrement par la droite
    const travel = vw / 2 / logoW + 0.75;
    tl = gsap.timeline({ onComplete: cleanup });
    tl.to(cam, { dolly: 0.045, duration: 3.2, ease: "sine.inOut" }, 0)
      .to(path, { d: travel, duration: 2.0, ease: "power2.inOut" }, 1.1)
      .to(shared.uOpen, { value: vw * 0.62, duration: 1.7, ease: "power3.inOut" }, 2.5)
      .add(() => host.classList.add("is-open"), 3.1);          // le site redevient cliquable
  });
  return { ready, skip: cleanup };
}
