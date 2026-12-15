// The opening scene: the RR Lifeora hands, modelled in Blender from the logo.
// Framed exactly like the still render (hero-hands.webp) so the two cross-fade.
import * as THREE from "three";
import { GLTFLoader } from "./vendor/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/meshopt_decoder.module.js";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

export async function mount(canvas, hero) {
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  let dpr = Math.min(devicePixelRatio || 1, fine ? 1.75 : 1.25);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.25;

  // Blender camera: 70 mm lens, 8.2 m back, 0.35 m up, tilted down 2°
  const camera = new THREE.PerspectiveCamera(28.8, 1, 0.1, 50);
  camera.position.set(0, 0.35, 8.2);
  camera.rotation.x = THREE.MathUtils.degToRad(-2);

  scene.add(new THREE.HemisphereLight(0xfff5ee, 0x3a0f22, 0.45));
  const key = new THREE.DirectionalLight(0xfff4ea, 2.4); key.position.set(-3.5, 3.2, 4.5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffebe5, 0.6); fill.position.set(4, -0.5, 5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffb27f, 2.2); rim.position.set(2.5, 2.5, -3.5); scene.add(rim);
  const glow = new THREE.PointLight(0xff8c40, 2.2, 3, 1.6); glow.position.set(0, 0.25, 0.3); scene.add(glow);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(new URL("../img/rr-hands.glb", import.meta.url).href);
  const pivot = new THREE.Group();
  pivot.add(gltf.scene);
  scene.add(pivot);
  // brand-true colours: deep plum hands, warm orange flame, red cross
  gltf.scene.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const m = o.material, n = (m.name || "").toLowerCase();
    if (n.includes("plum")) { m.color.set(0x5b1a36); m.roughness = 0.38; if ("sheen" in m) m.sheen = 0; if ("clearcoat" in m) { m.clearcoat = 0.35; m.clearcoatRoughness = 0.3; } m.envMapIntensity = 0.5; }
    if (n.includes("flame")) { m.color.set(0xf07a2c); m.emissive.set(0xff6a1a); m.emissiveIntensity = 0.35; m.roughness = 0.3; }
    if (n.includes("cross")) { m.color.set(0xd8302a); m.emissive.set(0xff2a1a); m.emissiveIntensity = 0.4; m.roughness = 0.3; }
  });

  const size = () => {
    const r = canvas.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
  };
  size();
  addEventListener("resize", size, { passive: true });

  // pointer: the hands turn gently towards you (mouse only)
  const look = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
  if (fine) addEventListener("pointermove", (e) => { aim.x = e.clientX / innerWidth - 0.5; aim.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  let visible = true, running = true, raf = 0, frames = 0, slowFrames = 0, last = performance.now();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && running && !raf) raf = requestAnimationFrame(loop); }).observe(hero);

  const clock = new THREE.Clock();
  function loop(now) {
    raf = 0;
    if (!visible || !running) return;
    const t = clock.getElapsedTime();
    look.x += (aim.x - look.x) * 0.04; look.y += (aim.y - look.y) * 0.04;
    const p = Math.min(1, Math.max(0, scrollY / innerHeight));
    pivot.rotation.y = Math.sin(t * 0.55) * 0.16 + look.x * 0.5;
    pivot.rotation.x = Math.sin(t * 0.4) * 0.03 + look.y * 0.18 - p * 0.25;
    pivot.position.y = Math.sin(t * 0.7) * 0.03 + p * 0.5;
    glow.intensity = 2 + Math.sin(t * 1.3) * 0.5;
    canvas.style.opacity = String(1 - p * 0.9);
    renderer.render(scene, camera);

    // adaptive quality: lower resolution, then fall back to the still if the device struggles
    const dt = now - last; last = now; frames++;
    if (frames > 20 && dt > 34) slowFrames++;
    if (frames % 90 === 0) {
      if (slowFrames > 30 && dpr > 1) { dpr = 1; renderer.setPixelRatio(dpr); size(); }
      else if (slowFrames > 30) { running = false; hero.classList.remove("gl-on"); return; }
      slowFrames = 0;
    }
    if (frames === 2) hero.classList.add("gl-on");
    raf = requestAnimationFrame(loop);
  }
  raf = requestAnimationFrame(loop);
}
