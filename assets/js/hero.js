/* hero.js — Three.js hero for jakecushway.ca
 * Glossy near-black inflated tubes with indigo reflections, in the spirit of metalab.com.
 * A soft glow follows the pointer (see createCursorGlow), and the forms can be grabbed with the
 * mouse and pulled out of shape; they spring back when let go.
 * ES module. Requires an import map that resolves "three" and "three/addons/":
 *   three        -> https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js
 *   three/addons/-> https://cdn.jsdelivr.net/npm/three@0.169.0/examples/jsm/
 * Default export: initHero(canvas, opts) -> Promise<controller|null>
 * Fallback: on any failure (no WebGL, CDN down) the canvas is hidden and <html> gets .no-webgl.
 */

const DEFAULTS = {
  exposure: 1.15,
  fog: 0.036,
  parallaxX: 0.09,   // radians of camera yaw per unit of normalised mouse x
  parallaxY: 0.05,   // radians of camera pitch per unit of normalised mouse y
  scrollFade: true,  // hero.js owns canvas opacity while scrolling
  scrollElement: null // element whose height defines scroll progress (default: canvas.parentElement)
};

function fallback(canvas) {
  try {
    document.documentElement.classList.add('no-webgl');
    if (canvas) canvas.hidden = true;
  } catch (_) { /* ignore */ }
  return null;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (_) { return false; }
}

/* Cursor glow: a soft violet glow and a small light that follow the pointer over the hero, so the
 * glossy tubes pick up a moving highlight wherever the cursor goes. `on` is the hero's listener
 * helper, so everything is removed on dispose. */
function createCursorGlow(THREE, { scene, camera, canvas, on }) {
  const PLANE_Z = 2.2;       // the glow rides on a plane just in front of the forms

  const light = new THREE.PointLight(0x8f84ff, 0, 16, 2);
  light.position.set(0, 0, PLANE_Z);
  scene.add(light);
  const gc = document.createElement('canvas');
  gc.width = gc.height = 128;
  const g2 = gc.getContext('2d');
  const grad = g2.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,.9)');
  grad.addColorStop(0.25, 'rgba(255,255,255,.36)');
  grad.addColorStop(0.55, 'rgba(255,255,255,.1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(gc);
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x7468ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false });
  const glow = new THREE.Sprite(glowMat);
  glow.position.copy(light.position);
  glow.scale.setScalar(6.5);
  scene.add(glow);

  const ptr = { x: 0, y: 0, active: false };
  const blocked = (el) => !!(el && el.closest && el.closest('.overlay, .panel, .backdrop, .drawer'));
  on(window, 'pointermove', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = !blocked(e.target); }, { passive: true });
  on(window, 'pointerdown', (e) => { ptr.x = e.clientX; ptr.y = e.clientY; ptr.active = !blocked(e.target); }, { passive: true });
  const release = (e) => { if (e.pointerType !== 'mouse') ptr.active = false; };   // a finger lifts; a mouse stays put
  on(window, 'pointerup', release, { passive: true });
  on(window, 'pointercancel', release, { passive: true });
  on(document, 'mouseleave', () => { ptr.active = false; });
  on(window, 'blur', () => { ptr.active = false; });

  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -PLANE_Z);
  const ndc = new THREE.Vector2();
  const cur = new THREE.Vector3();
  let placed = false;

  function update(dt) {
    let inside = false;
    if (ptr.active) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && ptr.x >= rect.left && ptr.x <= rect.right && ptr.y >= rect.top && ptr.y <= rect.bottom) {
        ndc.set(((ptr.x - rect.left) / rect.width) * 2 - 1, -((ptr.y - rect.top) / rect.height) * 2 + 1);
        camera.updateWorldMatrix(true, false);
        ray.setFromCamera(ndc, camera);
        inside = !!ray.ray.intersectPlane(plane, cur);
      }
    }
    if (inside) {
      // Follow closely: the glow should sit under the cursor, not trail it.
      if (!placed) { light.position.copy(cur); placed = true; }
      else light.position.lerp(cur, dt > 0 ? 1 - Math.pow(0.000001, dt) : 1);
      glow.position.copy(light.position);
    } else placed = false;
    const ease = dt > 0 ? 1 - Math.pow(0.02, dt) : 0;
    light.intensity += ((inside ? 16 : 0) - light.intensity) * ease;
    glowMat.opacity += ((inside ? 0.5 : 0) - glowMat.opacity) * ease;
  }

  return {
    update, light, glow,
    dispose() { scene.remove(light, glow); glowTex.dispose(); glowMat.dispose(); }
  };
}

export default async function initHero(canvas, opts = {}) {
  if (!canvas) return null;
  const o = { ...DEFAULTS, ...opts };
  if (!hasWebGL()) return fallback(canvas);

  let THREE, RoomEnvironment;
  try {
    THREE = await import('three');
    ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js'));
  } catch (err) {
    console.warn('[hero] three.js failed to load', err);
    return fallback(canvas);
  }

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const isPhone = () => window.matchMedia('(max-width: 640px)').matches || !finePointer;

  // ---------- renderer ----------
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    console.warn('[hero] WebGLRenderer failed', err);
    return fallback(canvas);
  }
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = o.exposure;
  renderer.setClearColor(0x000000, 1);

  // ---------- scene / camera ----------
  const disposables = [];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);
  scene.fog = new THREE.FogExp2(0x000000, o.fog);

  const rig = new THREE.Group();          // mouse parallax + scroll dolly live here
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
  camera.position.set(0, 0, 16);
  rig.add(camera);
  scene.add(rig);

  // Environment for reflections (room is never shown; background stays black)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  // Indigo emitters added to the room so reflections carry Metalab's violet alongside crisp white strips
  const emitter = (hex, gain, w, h, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(gain), side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); room.add(m);
    disposables.push(m.geometry, m.material);
  };
  emitter(0x584dff, 6, 10, 22, [13.5, 12, 2], [0, -Math.PI / 2, 0]);     // right wall, tall violet
  emitter(0x3b2bd6, 2.4, 24, 7, [-2, 3, -12.5], [0, 0, 0]);                // back wall, low indigo band
  emitter(0x8a7dff, 3, 6, 14, [-13.5, 16, -6], [0, Math.PI / 2, 0]);     // left wall, lilac
  emitter(0x2a1c8f, 1.4, 26, 12, [0, -0.9, 2], [-Math.PI / 2, 0, 0]);      // floor glow
  const envRT = pmrem.fromScene(room, 0.04);
  scene.environment = envRT.texture;
  pmrem.dispose();
  if (room.dispose) room.dispose();

  // ---------- lights ----------
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(-7, 9, 7);
  const violet = new THREE.PointLight(0x584dff, 42, 34, 2);
  violet.position.set(7, -6, 5);
  const lilac = new THREE.PointLight(0x9f8bff, 32, 30, 2);
  lilac.position.set(8, 7, 3);
  const rim = new THREE.PointLight(0x3a2cff, 18, 26, 2);
  rim.position.set(-9, -4, 2);
  const ambient = new THREE.AmbientLight(0x1a1030, 0.6);
  scene.add(key, violet, lilac, rim, ambient);

  // ---------- material ----------
  const makeMat = (tint = 0x07040f) => new THREE.MeshPhysicalMaterial({
    color: tint, metalness: 0.55, roughness: 0.22,
    clearcoat: 1, clearcoatRoughness: 0.12,
    sheen: 0.4, sheenColor: new THREE.Color(0x584dff), sheenRoughness: 0.5,
    envMapIntensity: 1.4
  });

  // Grab and stretch: every form bends towards uPull around the grabbed point uGrab (both in world
  // space), with a soft falloff, so a pull drags out a bulge of the tube like taffy.
  const stretch = { uGrab: { value: new THREE.Vector3() }, uPull: { value: new THREE.Vector3() }, uGrabR: { value: 3.4 } };
  const stretchable = (mat) => {
    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, stretch);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uGrab;\nuniform vec3 uPull;\nuniform float uGrabR;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          {
            vec3 wp = (modelMatrix * vec4(transformed, 1.0)).xyz - uGrab;
            float w = exp(-dot(wp, wp) / (uGrabR * uGrabR));
            transformed += (transpose(mat3(modelMatrix)) * uPull) * w;
          }`);
    };
    return mat;
  };

  // ---------- forms ----------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const group = new THREE.Group();
  scene.add(group);
  const forms = [];     // { mesh, axis, speed }

  function addTube(points, radius, speed, { cap = false, tint } = {}) {
    const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
    const geo = new THREE.TubeGeometry(curve, 220, radius, 48, false);
    geo.computeBoundingBox();
    const centre = geo.boundingBox.getCenter(new THREE.Vector3());
    geo.translate(-centre.x, -centre.y, -centre.z);
    const mat = stretchable(makeMat(tint));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(centre);
    disposables.push(geo, mat);
    if (cap) {
      const sGeo = new THREE.SphereGeometry(radius, 40, 24);
      const cap1 = new THREE.Mesh(sGeo, mat);
      cap1.position.copy(curve.getPoint(1)).sub(centre);
      mesh.add(cap1);
      disposables.push(sGeo);
    }
    const axis = points[points.length - 1].clone().sub(points[0]).normalize();
    forms.push({ mesh, axis, speed, base: mesh.quaternion.clone() });
    group.add(mesh);
    return mesh;
  }

  // Frame at z=0 (fov 36, cam z 15, aspect 1.6): x in [-7.8, 7.8], y in [-4.9, 4.9]
  // A: top-left -> lower-right, the front form of the X
  addTube([V(-12, 7.4, -1.6), V(-6.2, 4.2, -0.4), V(-1.2, 1.2, 0.5), V(2.6, -2.2, 0.2), V(5.6, -6.4, -1.2), V(8.5, -10, -2.6)], 1.55, 0.04);
  // B: top-centre-right -> bottom-left, behind A, completes the X
  addTube([V(5.5, 9, -3), V(2.6, 4.6, -2.4), V(-1.4, 0.6, -2), V(-5.6, -3.2, -1.4), V(-10, -7.5, -2.2)], 1.4, -0.05, { tint: 0x0a0618 });
  // C: capped tube entering from the top-right corner, above the paragraph
  addTube([V(13, 9.8, -3.6), V(8.8, 7.8, -3.3), V(5.4, 6.3, -3.1), V(2.8, 5.4, -3.1)], 1.25, 0.06, { cap: true, tint: 0x09051a });
  // D: low sweep grazing the bottom-left corner
  addTube([V(-12, -2.2, 1.2), V(-7.4, -4.2, 1.8), V(-3.4, -7.2, 1.2), V(0.5, -10.5, 0)], 1.35, 0.07, { tint: 0x06040e });
  // Capsule leaning at the far right edge for variety
  {
    const geo = new THREE.CapsuleGeometry(1.1, 6.5, 12, 48);
    const mat = stretchable(makeMat(0x09051a));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(10.2, -3.4, -3.2);
    mesh.rotation.set(0.25, 0, -0.6);
    forms.push({ mesh, axis: new THREE.Vector3(0.1, 1, 0).normalize(), speed: 0.1, base: mesh.quaternion.clone() });
    group.add(mesh);
    disposables.push(geo, mat);
  }

  // ---------- sizing ----------
  function size() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone() ? 1 : 1.5));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // keep the horizontal field roughly constant so portrait phones still see the crossing
    const baseAspect = 1.6;
    const vFov = 36;
    const hTan = Math.tan(THREE.MathUtils.degToRad(vFov / 2)) * baseAspect;
    const wanted = 2 * THREE.MathUtils.radToDeg(Math.atan(hTan / Math.max(aspect, 0.42)));
    camera.fov = THREE.MathUtils.clamp(wanted * (aspect < 1 ? 0.78 : 1), vFov, 78);
    camera.updateProjectionMatrix();
  }
  size();

  // ---------- state ----------
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0;              // 0 at top, 1 when hero fully scrolled out
  let externalScroll = false;
  let running = false, raf = 0, disposed = false;
  let inView = true, tabVisible = !document.hidden;
  const clock = new THREE.Clock(false);
  const startAt = performance.now();
  let t = 0;
  const q = new THREE.Quaternion();
  let glowFx = null;           // cursor glow; left out under reduced motion
  // Grab state. While held, the pull follows the pointer; once let go it springs back and wobbles.
  const grab = { held: false, id: -1, target: new THREE.Vector3(), vel: new THREE.Vector3(), plane: new THREE.Plane(), hover: false };
  const MAX_PULL = 5.5;

  function readScroll() {
    if (externalScroll) return;
    const el = o.scrollElement || canvas.parentElement || canvas;
    const h = el.offsetHeight || window.innerHeight;
    scroll = Math.max(0, window.scrollY / Math.max(h, 1));
  }

  function update(dt) {
    t += dt;
    for (const f of forms) {
      q.setFromAxisAngle(f.axis, t * f.speed);
      f.mesh.quaternion.copy(f.base).premultiply(q);
    }
    const breathe = Math.sin((t / 9) * Math.PI * 2);
    group.scale.setScalar(1 + breathe * 0.012);
    group.rotation.z = breathe * 0.012 + Math.sin(t * 0.07) * 0.01;
    group.position.x = Math.sin(t * 0.05) * 0.25;

    // camera: mouse parallax (lerped) + scroll dolly
    const k = 1 - Math.pow(0.001, dt);          // framerate-independent lerp (~0.1 at 60fps)
    mouse.x += (mouse.tx - mouse.x) * k;
    mouse.y += (mouse.ty - mouse.y) * k;
    rig.rotation.y = -mouse.x * o.parallaxX + Math.sin(t * 0.06) * 0.015;
    rig.rotation.x = -mouse.y * o.parallaxY + Math.cos(t * 0.045) * 0.01;
    const s = Math.min(scroll, 1.4);
    rig.position.y = -s * 2.2;
    camera.position.z = 16 + s * 1.5;
    if (glowFx) glowFx.update(dt);
    if (dt > 0) {
      const pull = stretch.uPull.value;
      if (grab.held) pull.lerp(grab.target, 1 - Math.pow(0.00001, dt));
      else if (pull.lengthSq() > 1e-8 || grab.vel.lengthSq() > 1e-8) {
        // underdamped spring back to rest
        grab.vel.addScaledVector(pull, -120 * dt).multiplyScalar(Math.exp(-5.5 * dt));
        pull.addScaledVector(grab.vel, dt);
        if (pull.lengthSq() < 1e-6 && grab.vel.lengthSq() < 1e-6) { pull.set(0, 0, 0); grab.vel.set(0, 0, 0); }
      }
    }
    applyFade();
  }

  function applyFade() {
    if (!o.scrollFade) return;
    const s = Math.min(scroll, 1.4);
    const intro = reduced ? 1 : THREE.MathUtils.smoothstep((performance.now() - startAt) / 1000, 0.05, 1.3); // fade in on load
    const out = THREE.MathUtils.clamp(1 - (s - 0.1) / 1.1, 0, 1);
    canvas.style.opacity = (intro * out).toFixed(3);
  }

  function render() { renderer.render(scene, camera); }

  function frame() {
    raf = 0;
    if (!running || disposed) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    readScroll();
    update(dt);
    render();
    raf = requestAnimationFrame(frame);
  }

  function setRunning(on) {
    on = on && !reduced && !disposed;
    if (on === running) return;
    running = on;
    if (on) { clock.start(); clock.getDelta(); if (!raf) raf = requestAnimationFrame(frame); }
    else { clock.stop(); if (raf) cancelAnimationFrame(raf); raf = 0; }
  }
  const evaluate = () => setRunning(inView && tabVisible && scroll < 1.5);

  // ---------- events ----------
  const listeners = [];
  const on = (target, type, fn, options) => { target.addEventListener(type, fn, options); listeners.push([target, type, fn, options]); };

  let resizeTimer = 0;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { size(); if (reduced || !running) { readScroll(); update(0); render(); } }, 150);
  };
  on(window, 'resize', onResize);
  if (!reduced) glowFx = createCursorGlow(THREE, { scene, camera, canvas, on });

  // ---------- grab and stretch (mouse and pen; a finger on the hero scrolls the page) ----------
  if (finePointer && !reduced) {
    const heroEl = canvas.closest('.hero') || canvas.parentElement;
    const cursorEl = document.getElementById('cursor'), cursorText = document.getElementById('cursor-label');
    const gRay = new THREE.Raycaster(), gNdc = new THREE.Vector2(), gHit = new THREE.Vector3(), gDir = new THREE.Vector3();
    const meshes = forms.map((f) => f.mesh);
    // Only the bare hero counts: links, buttons and the nav keep their own behaviour.
    const free = (e) => e.pointerType !== 'touch' && heroEl && heroEl.contains(e.target) && !(e.target.closest && e.target.closest('a, button, input, [data-cursor]'));
    const aim = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return false;
      gNdc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      camera.updateWorldMatrix(true, false);
      gRay.setFromCamera(gNdc, camera);
      return true;
    };
    const showHint = (mode) => {   // '' | 'Grab' | 'Pull', shown on the site's custom cursor when there is one
      document.documentElement.classList.toggle('is-grabbing', mode === 'Pull');
      if (!cursorEl || !cursorText) return;
      cursorEl.classList.toggle('is-big', !!mode);
      cursorText.textContent = mode;
    };
    let lastHover = 0;
    on(window, 'pointerdown', (e) => {
      if (grab.held || e.button !== 0 || !free(e) || !aim(e)) return;
      const hit = gRay.intersectObjects(meshes, true)[0];
      if (!hit) return;
      grab.held = true; grab.id = e.pointerId;
      stretch.uGrab.value.copy(hit.point);
      stretch.uPull.value.set(0, 0, 0); grab.vel.set(0, 0, 0); grab.target.set(0, 0, 0);
      camera.getWorldDirection(gDir);
      grab.plane.setFromNormalAndCoplanarPoint(gDir, hit.point);   // drag across a plane facing the camera
      showHint('Pull');
      e.preventDefault();
    });
    on(window, 'pointermove', (e) => {
      if (grab.held) {
        if (e.pointerId !== grab.id || !aim(e) || !gRay.ray.intersectPlane(grab.plane, gHit)) return;
        grab.target.subVectors(gHit, stretch.uGrab.value);
        const len = grab.target.length();
        if (len > 0) grab.target.multiplyScalar((MAX_PULL * Math.tanh(len / MAX_PULL)) / len);   // eases into a limit instead of tearing
        return;
      }
      // Hover hint, checked a few times a second: testing every triangle on every move would be wasteful.
      const now = performance.now();
      if (now - lastHover < 90) return;
      lastHover = now;
      const over = free(e) && aim(e) && gRay.intersectObjects(meshes, true).length > 0;
      if (over !== grab.hover) { grab.hover = over; showHint(over ? 'Grab' : ''); }
    }, { passive: true });
    const letGo = (e) => {
      if (!grab.held || (e && e.pointerId !== undefined && e.pointerId !== grab.id)) return;
      grab.held = false; grab.hover = false;
      showHint('');
    };
    on(window, 'pointerup', letGo);
    on(window, 'pointercancel', letGo);
    on(window, 'blur', letGo);
    on(window, 'selectstart', (e) => { if (grab.held) e.preventDefault(); });
  }
  on(window, 'orientationchange', onResize);

  if (finePointer && !reduced) {
    on(window, 'pointermove', (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });
    on(document, 'mouseleave', () => { mouse.tx = 0; mouse.ty = 0; });
  }

  on(document, 'visibilitychange', () => { tabVisible = !document.hidden; evaluate(); });
  on(window, 'scroll', () => { if (!externalScroll) { readScroll(); evaluate(); if (!running) applyFade(); } }, { passive: true });

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => { inView = entries.some((e) => e.isIntersecting); evaluate(); }, { threshold: 0 });
    io.observe(canvas);
  }

  on(canvas, 'webglcontextlost', (e) => { e.preventDefault(); setRunning(false); });
  on(canvas, 'webglcontextrestored', () => { evaluate(); if (reduced) render(); });

  function dispose() {
    if (disposed) return;
    disposed = true;
    setRunning(false);
    clearTimeout(resizeTimer);
    listeners.forEach(([tg, ty, fn, op]) => tg.removeEventListener(ty, fn, op));
    if (io) io.disconnect();
    if (glowFx) glowFx.dispose();
    disposables.forEach((d) => d.dispose && d.dispose());
    envRT.dispose();
    renderer.dispose();
    try { renderer.forceContextLoss(); } catch (_) { /* ignore */ }
  }
  // Back/forward cache: a persisted page comes back with this same instance, so only pause it.
  on(window, 'pagehide', (e) => { if (e.persisted) setRunning(false); else dispose(); });
  on(window, 'pageshow', (e) => { if (e.persisted && !disposed) { evaluate(); if (reduced) render(); } });

  // ---------- go ----------
  readScroll();
  update(0);
  render();                       // first frame synchronously (also the only frame under reduced motion)
  canvas.dataset.heroReady = '1';
  if (!reduced) evaluate();

  const controller = {
    setScroll(progress) { externalScroll = true; scroll = Math.max(0, +progress || 0); evaluate(); if (!running) applyFade(); },
    pause() { inView = false; evaluate(); },
    resume() { inView = true; evaluate(); },
    renderOnce() { update(0); render(); },
    dispose,
    get running() { return running; },
    three: { renderer, scene, camera, group, glow: glowFx, stretch }
  };
  canvas.__hero = controller;
  return controller;
}

// Auto-init when the page carries the hero canvas.
function autoInit() {
  const canvas = document.getElementById('hero-canvas');
  if (canvas && !canvas.__hero) initHero(canvas).catch((err) => { console.warn('[hero] init failed', err); fallback(canvas); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoInit, { once: true });
else autoInit();
