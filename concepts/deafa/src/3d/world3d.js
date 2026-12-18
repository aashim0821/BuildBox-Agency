/* BUILDBOX concept for Deafa: three small 3D explorers.
   drone : fly from the Haram to each tier's hotel and walk the real distance
   room  : the same room with 2, 3 or 4 beds, seen from above, the door, or the bed
   route : coach and flight leave together; watch who gets to Makkah first
   Bundled to site/assets/world3d.js by src/3d/build.mjs. Loaded lazily by app.js. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, Group, Mesh, InstancedMesh, Object3D,
  BoxGeometry, CylinderGeometry, SphereGeometry, ConeGeometry, PlaneGeometry, TubeGeometry, ExtrudeGeometry,
  IcosahedronGeometry, CapsuleGeometry, Shape, Path, CurvePath, LineCurve3, CatmullRomCurve3, QuadraticBezierCurve3,
  MeshLambertMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, AmbientLight, PointLight,
  PCFShadowMap, SRGBColorSpace, Fog, MathUtils, DoubleSide, CanvasTexture, AdditiveBlending
} from "three";

const PAL = {
  paper: 0xf4f1ea, sand: 0xe9dfcc, road: 0xd6c9b1, stone: 0xefe6d6, stone2: 0xe2d5bf, stone3: 0xf7f2ea,
  hill: 0xc29a6e, hill2: 0xa98260, ink: 0x17191c, navy: 0x1f3a63, clay: 0x9c4320, clay2: 0xc8693f,
  green: 0x1b7a4b, marble: 0xfbf8f2, sea: 0xbfd3d6, gold: 0xd8b26a
};
const mat = (c, o = {}) => new MeshLambertMaterial({ color: c, ...o });
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ------------------------------------------------------------------ stage */
function makeStage(el, opts) {
  const host = el.querySelector(".x3d-canvas");
  const labelsHost = el.querySelector(".x3d-labels");
  const renderer = new WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");
  const scene = new Scene();
  scene.background = new Color(opts.bg ?? PAL.paper);
  const camera = new PerspectiveCamera(opts.fov ?? 40, 1, .1, 4000);
  const S = {
    el, renderer, scene, camera, tweens: [], labels: [], updaters: [], visible: false, raf: 0, last: 0,
    target: new Vector3(), dirty: true, drag: null,
    // orbit around target: azimuth, polar (from straight down), distance
    orb: { az: 0, pol: 1, dist: 100, minPol: .15, maxPol: 1.35 },
    useOrbit: true,
    request() { S.dirty = true; if (!S.raf && !S.inFrame && S.visible) S.raf = requestAnimationFrame(S.frame); },
    tween(dur, fn, done) { const t = { t: 0, dur: Math.max(.001, dur), fn, done }; S.tweens.push(t); S.request(); return t; },
    stopTweens() { S.tweens.length = 0; },
    label(text, pos, cls = "") {
      const d = document.createElement("span");
      d.className = "x3d-label " + cls; d.textContent = text;
      labelsHost.appendChild(d);
      const L = { el: d, pos: pos.clone(), show: true };
      S.labels.push(L); return L;
    },
    frame(now) {
      S.raf = 0; S.inFrame = true; S.dirty = false;
      const dt = Math.min(.05, (now - (S.last || now)) / 1000); S.last = now;
      let busy = false;
      for (let i = S.tweens.length - 1; i >= 0; i--) {
        const t = S.tweens[i];
        t.t += opts.reduce() ? t.dur : dt;
        const k = clamp(t.t / t.dur);
        t.fn(k);
        if (k >= 1) { S.tweens.splice(i, 1); t.done && t.done(); }
      }
      S.updaters.forEach(u => { if (u(dt)) busy = true; });
      if (S.useOrbit) S.applyOrbit();
      renderer.render(scene, camera);
      const w = host.clientWidth, h = host.clientHeight;
      const v = new Vector3();
      S.labels.forEach(L => {
        v.copy(L.pos).project(camera);
        const vis = L.show && v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
        L.el.style.opacity = vis ? "" : "0";
        // keep every label fully inside the canvas: on a phone the edge
        // hotels and cities would otherwise be cut off ("ddah", "Waha Al De…")
        if (!L.w) {
          L.w = L.el.offsetWidth;
          const c = L.el.classList;
          L.ax = c.contains("x3d-label--a-w") ? -1 : c.contains("x3d-label--a-e") ? 0 : -.5;
          L.mx = c.contains("x3d-label--a-w") ? -10 : c.contains("x3d-label--a-e") ? 8 : 0;
        }
        let x = (v.x + 1) / 2 * w;
        const left = x + L.ax * L.w + L.mx;
        if (L.w < w - 12) x += clamp(left, 6, w - 6 - L.w) - left;
        L.el.style.transform = `translate(${x.toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
      });
      S.inFrame = false;
      if ((S.tweens.length || busy || S.drag || S.dirty) && S.visible) S.raf = requestAnimationFrame(S.frame);
    },
    applyOrbit() {
      const o = S.orb;
      camera.position.set(
        S.target.x + o.dist * Math.sin(o.pol) * Math.sin(o.az),
        S.target.y + o.dist * Math.cos(o.pol),
        S.target.z + o.dist * Math.sin(o.pol) * Math.cos(o.az));
      camera.lookAt(S.target);
    },
    // move the drone: target, azimuth, polar, distance
    fly(to, dur = 1.8, done) {
      const o = S.orb, from = { x: S.target.x, y: S.target.y, z: S.target.z, az: o.az, pol: o.pol, dist: o.dist };
      let daz = (to.az ?? o.az) - o.az; daz = Math.atan2(Math.sin(daz), Math.cos(daz));
      return S.tween(dur, k => {
        const e = ease(k);
        S.target.set(MathUtils.lerp(from.x, to.x ?? from.x, e), MathUtils.lerp(from.y, to.y ?? from.y, e), MathUtils.lerp(from.z, to.z ?? from.z, e));
        o.az = from.az + daz * e;
        o.pol = MathUtils.lerp(from.pol, to.pol ?? from.pol, e);
        // a drone climbs a little mid-flight, then settles
        o.dist = MathUtils.lerp(from.dist, to.dist ?? from.dist, e) * (1 + Math.sin(Math.PI * e) * (to.lift ?? .18));
      }, done);
    },
    resize() {
      const w = host.clientWidth || 1, h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      S.onResize && S.onResize(w, h);
      S.request();
    }
  };
  // drag: sideways turns the view (scroll stays free on touch); up/down tilts with a mouse
  const c = renderer.domElement;
  c.style.touchAction = "pan-y";
  c.addEventListener("pointerdown", e => { S.drag = { x: e.clientX, y: e.clientY, type: e.pointerType }; el.classList.add("dragging"); S.request(); S.onDragStart && S.onDragStart(); });
  addEventListener("pointermove", e => {
    if (!S.drag) return;
    const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y;
    S.drag.x = e.clientX; S.drag.y = e.clientY;
    if (S.onDrag) { S.onDrag(dx, dy, S.drag.type); }
    else {
      S.orb.az -= dx * .006;
      if (S.drag.type === "mouse") S.orb.pol = clamp(S.orb.pol - dy * .004, S.orb.minPol, S.orb.maxPol);
    }
    S.request();
  });
  const up = () => { if (S.drag) { S.drag = null; el.classList.remove("dragging"); S.request(); } };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  new ResizeObserver(() => S.resize()).observe(host);
  new IntersectionObserver(es => { S.visible = es[0].isIntersecting; if (S.visible) { S.last = 0; S.request(); } }).observe(el);
  return S;
}

function lights(scene, { sun = [60, 120, 40], size = 160, intensity = 2.2, hemi = 1.2 } = {}) {
  const h = new HemisphereLight(0xfff6e8, 0xcdb79a, hemi);
  scene.add(h);
  const d = new DirectionalLight(0xfff1dc, intensity);
  d.position.set(...sun);
  d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024);
  const cam = d.shadow.camera;
  cam.left = cam.bottom = -size; cam.right = cam.top = size; cam.near = 1; cam.far = 800;
  d.shadow.bias = -.0005; d.shadow.normalBias = .4;
  scene.add(d); scene.add(d.target);
  return { h, d };
}

// paint a small texture on a canvas: floor tiles, the view from the window, the prayer mat
const canvasTex = (w, h, draw) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
};
const pressed = (btns, on) => btns.forEach(b => b.setAttribute("aria-pressed", String(b === on)));
const nf = new Intl.NumberFormat("en-AE");
const fmtD0 = m => m >= 1000 ? (m / 1000).toFixed(1) + " km" : nf.format(m) + " m";
// isolated, so "650 m" never flips to "m 650" inside Arabic text
const fmtD = m => "\u2066" + fmtD0(m) + "\u2069";

/* ================================================================== DRONE */
function drone(el, opts) {
  const D = JSON.parse(el.querySelector(".x3d-data").textContent);
  // night: Makkah after Maghrib, the Haram floodlit and the city's windows on (used for the first screen)
  const night = !!D.night, hero = !!D.hero;
  const SKY = night ? 0x1b2540 : 0xf1ebe0;
  const S = makeStage(el, { ...opts, fov: 38, bg: SKY });
  const { scene } = S;
  // a far-off near plane keeps depth precise across the whole city, so flat layers never flicker
  S.camera.near = 1.5; S.camera.updateProjectionMatrix();
  scene.fog = night ? new Fog(SKY, 200, 470) : new Fog(SKY, 260, 520);
  const L = lights(scene, { sun: night ? [-170, 70, 90] : [-70, 160, 60], size: 120, hemi: night ? .9 : 1.6, intensity: night ? .55 : 1.8 });
  if (night) {
    L.h.color.setHex(0x8fa3d6); L.h.groundColor.setHex(0x3a3242); L.d.color.setHex(0xffa66b);
    // the floodlit Haram: a warm light over the courtyard and a soft glow on the ground around it
    const flood = new PointLight(0xfff1d8, 1100, 110, 1.6); flood.position.set(0, 34, 0); scene.add(flood);
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const cx = cv.getContext("2d"); const gr = cx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,236,200,.95)"); gr.addColorStop(.45, "rgba(255,214,150,.35)"); gr.addColorStop(1, "rgba(255,200,130,0)");
    cx.fillStyle = gr; cx.fillRect(0, 0, 128, 128);
    const glow = new Mesh(new PlaneGeometry(130, 130), new MeshBasicMaterial({ map: new CanvasTexture(cv), transparent: true, blending: AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = .32; scene.add(glow);
  }

  // ground + roads (1 unit = 10 m)
  const ground = new Mesh(new PlaneGeometry(900, 900), mat(night ? 0x4a4440 : PAL.sand));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const R = 2.6, LIM = 150;
  const lines = [-18, 18]; for (let v = 30; v <= LIM; v += 12) lines.push(v, -v);
  const roadM = mat(night ? 0x5e544a : PAL.road);
  lines.forEach(v => {
    const a = new Mesh(new PlaneGeometry(R, LIM * 2 + R), roadM); a.rotation.x = -Math.PI / 2; a.position.set(v, .08, 0); a.receiveShadow = true; scene.add(a);
    const b = new Mesh(new PlaneGeometry(LIM * 2 + R, R), roadM); b.rotation.x = -Math.PI / 2; b.position.set(0, .14, v); b.receiveShadow = true; scene.add(b);
  });

  const plaza = new Mesh(new PlaneGeometry(62, 62), mat(night ? 0xbdb4a4 : 0xf6f1e7)); plaza.rotation.x = -Math.PI / 2; plaza.position.y = .22; plaza.receiveShadow = true; scene.add(plaza);
  // Masjid al-Haram: a pale courtyard building with minarets, kept simple and respectful
  const haram = new Group(); scene.add(haram);
  const outer = new Shape(); const s = 16;
  outer.moveTo(-s, -s); outer.lineTo(s, -s); outer.lineTo(s, s); outer.lineTo(-s, s); outer.closePath();
  const hole = new Path(); hole.absarc(0, 0, 8.5, 0, Math.PI * 2, true); outer.holes.push(hole);
  const body = new Mesh(new ExtrudeGeometry(outer, { depth: 3.2, bevelEnabled: false, curveSegments: 40 }), mat(PAL.stone3));
  body.rotation.x = -Math.PI / 2; body.castShadow = body.receiveShadow = true; haram.add(body);
  const court = new Mesh(new CylinderGeometry(8.5, 8.5, .5, 64), mat(PAL.marble)); court.position.y = .25; court.receiveShadow = true; haram.add(court);
  // drawn larger than true scale so it reads from the air
  const kaaba = new Mesh(new BoxGeometry(3.4, 3.8, 3.0), mat(0x141416)); kaaba.position.y = .5 + 1.9; kaaba.rotation.y = .5; kaaba.castShadow = true; haram.add(kaaba);
  const band = new Mesh(new BoxGeometry(3.44, .34, 3.04), night ? new MeshBasicMaterial({ color: 0xe8c27a }) : mat(PAL.gold)); band.position.y = .5 + 2.85; band.rotation.y = .5; haram.add(band);
  const door = new Mesh(new BoxGeometry(.7, 1.3, .04), night ? new MeshBasicMaterial({ color: 0xd8b26a }) : mat(PAL.gold)); door.position.set(Math.sin(.5) * 1.52, .5 + 1.5, Math.cos(.5) * 1.52); door.rotation.y = .5; haram.add(door);
  const N = 260, crowd = new InstancedMesh(new CylinderGeometry(.13, .13, .5, 5), new MeshBasicMaterial({ color: night ? 0xfff6e6 : 0xffffff }), N);
  const pil = Array.from({ length: N }, (_, i) => ({ r: 2.9 + (i % 13) * .38 + Math.random() * .2, a: Math.random() * Math.PI * 2, v: .16 + Math.random() * .06 }));
  const oP = new Object3D();
  const placeCrowd = () => { pil.forEach((p, i) => { oP.position.set(Math.cos(p.a) * p.r, .75, Math.sin(p.a) * p.r); oP.updateMatrix(); crowd.setMatrixAt(i, oP.matrix); }); crowd.instanceMatrix.needsUpdate = true; };
  placeCrowd(); haram.add(crowd);
  // tawaf goes anticlockwise seen from above
  S.updaters.push(dt => { if (opts.reduce() || !S.visible) return false; pil.forEach(p => { p.a -= p.v * dt / (p.r / 3); }); placeCrowd(); return true; });
  const minM = mat(PAL.stone3);
  [[-s, -s], [s, -s], [s, s], [-s, s], [0, -s], [-s, 0], [s, 0], [-6, s], [6, s]].forEach(([x, z]) => {
    const m = new Mesh(new CylinderGeometry(.45, .6, 12, 8), minM); m.position.set(x, 6, z); m.castShadow = true; haram.add(m);
    const t = new Mesh(new ConeGeometry(.5, 1.6, 8), night ? new MeshBasicMaterial({ color: 0xffd98a }) : mat(PAL.gold)); t.position.set(x, 12.8, z); haram.add(t);
  });
  // the clock tower complex just south (the tallest thing in the city, so it orients you)
  const abraj = new Group(); abraj.position.set(0, 0, 25); scene.add(abraj);
  const podium = new Mesh(new BoxGeometry(15, 4, 9), mat(PAL.stone2)); podium.position.y = 2; abraj.add(podium);
  [[-5.5, 24], [5.5, 26], [-5.5, -2], [5.5, -2]].forEach(([x, h], i) => {
    if (i > 1) return;
    const tw = new Mesh(new BoxGeometry(3, h, 3), mat(PAL.stone2)); tw.position.set(x, 4 + h / 2, 0); abraj.add(tw);
  });
  const main = new Mesh(new BoxGeometry(4, 44, 4), mat(PAL.stone2)); main.position.y = 4 + 22; abraj.add(main);
  const clock = new Mesh(new BoxGeometry(4.6, 4.6, 4.6), mat(PAL.stone3)); clock.position.y = 4 + 44 + 2.3; abraj.add(clock);
  [[0, 2.31], [0, -2.31]].forEach(([x, z]) => { const f = new Mesh(new CylinderGeometry(1.7, 1.7, .05, 24), night ? new MeshBasicMaterial({ color: 0xf4fff6 }) : mat(0xf6f1e3)); f.rotation.x = Math.PI / 2; f.position.set(x, 50.3, z); abraj.add(f); });
  const crown = new Mesh(new ConeGeometry(2.2, 7, 4), night ? new MeshBasicMaterial({ color: 0x3fbf7f }) : mat(PAL.green)); crown.rotation.y = Math.PI / 4; crown.position.y = 57.5; abraj.add(crown);
  const spire = new Mesh(new CylinderGeometry(.12, .2, 6, 6), mat(PAL.gold)); spire.position.y = 64; abraj.add(spire);
  abraj.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // hotels and routes
  const DIRS = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
  const hotels = D.hotels.map(h => {
    // each route follows the roads from a Haram gate; the last leg is trimmed so the length is Deafa's figure
    let [x, z] = h.gate; const pts = [new Vector3(x, .35, z)];
    let used = 0; const total = h.dist / 10;
    h.legs.forEach(([d, len], i) => {
      const L2 = i === h.legs.length - 1 ? total - used : len;
      x += DIRS[d][0] * L2; z += DIRS[d][1] * L2; used += L2;
      pts.push(new Vector3(x, .35, z));
    });
    const end = pts[pts.length - 1];
    const off = DIRS[h.side];
    const pos = new Vector3(end.x + off[0] * 4.4, 0, end.z + off[1] * 4.4);
    return { ...h, pts, end, pos };
  });
  const near = (x, z, pad) => hotels.some(h => Math.abs(h.pos.x - x) < pad && Math.abs(h.pos.z - z) < pad);

  // the city: instanced blocks between the roads, taller near the Haram
  const blocks = [];
  const rnd = (() => { let a = 7; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const cells = [-LIM, ...lines.slice().sort((a, b) => a - b).filter(v => v > -LIM && v < LIM), LIM];
  for (let i = 0; i < cells.length - 1; i++) for (let j = 0; j < cells.length - 1; j++) {
    const x0 = cells[i] + R / 2 + .6, x1 = cells[i + 1] - R / 2 - .6, z0 = cells[j] + R / 2 + .6, z1 = cells[j + 1] - R / 2 - .6;
    if (x1 - x0 < 2 || z1 - z0 < 2) continue;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (Math.abs(cx) < 31 && Math.abs(cz) < 31 && !(cz > 18 && Math.abs(cx) < 18)) continue; // open plazas around the Haram
    if (Math.abs(cx) < 18 && cz > 18 && cz < 31) continue;
    const r = Math.hypot(cx, cz);
    const n = 2;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const w = (x1 - x0) / n, d = (z1 - z0) / n;
      const bx = x0 + w * (a + .5), bz = z0 + d * (b + .5);
      if (near(bx, bz, 5.5)) continue;
      if (rnd() < .08) continue;
      const tall = Math.max(1.2, (r < 60 ? 6.5 : r < 100 ? 4 : 2.4) * (.5 + rnd() * .9));
      blocks.push([bx, bz, w - .8 - rnd() * 1.2, d - .8 - rnd() * 1.2, tall]);
    }
  }
  const inst = new InstancedMesh(new BoxGeometry(1, 1, 1), mat(0xffffff), blocks.length);
  const o3 = new Object3D(); const cols = night ? [0x8d8378, 0x7f766c, 0x958a7d, 0x877d72, 0x9a8f82, 0x76706a] : [0xf3ece0, 0xeee3d1, 0xe6d8c2, 0xf7f3ec, 0xe9dccb, 0xdcccb3];
  blocks.forEach(([x, z, w, d, h], i) => {
    o3.position.set(x, h / 2, z); o3.scale.set(w, h, d); o3.updateMatrix();
    inst.setMatrixAt(i, o3.matrix); inst.setColorAt(i, new Color(cols[i % cols.length]));
  });
  inst.castShadow = inst.receiveShadow = true; scene.add(inst);
  if (night) {
    // lit windows: a few warm squares on every block's walls
    const wins = [];
    blocks.forEach(([x, z, w, d, h]) => {
      if (h < 1.6) return;
      const n = Math.min(9, Math.round(h * 1.1));
      for (let k = 0; k < n; k++) {
        const side = Math.floor(rnd() * 4), y = .6 + rnd() * (h - 1);
        const u = (rnd() - .5) * .8;
        if (side === 0) wins.push([x + u * w, y, z + d / 2 + .03, 0]);
        else if (side === 1) wins.push([x + u * w, y, z - d / 2 - .03, Math.PI]);
        else if (side === 2) wins.push([x + w / 2 + .03, y, z + u * d, Math.PI / 2]);
        else wins.push([x - w / 2 - .03, y, z + u * d, -Math.PI / 2]);
      }
    });
    const wm = new InstancedMesh(new PlaneGeometry(.55, .5), new MeshBasicMaterial({ color: 0xffffff }), wins.length);
    const wc = [0xffd08a, 0xffe2b0, 0xfff3d6, 0xffc67a, 0xd9e6ff];
    wins.forEach(([x, y, z, r], i) => {
      o3.position.set(x, y, z); o3.rotation.set(0, r, 0); o3.scale.set(1, 1, 1); o3.updateMatrix();
      wm.setMatrixAt(i, o3.matrix); wm.setColorAt(i, new Color(wc[Math.floor(rnd() * wc.length)]));
    });
    o3.rotation.set(0, 0, 0);
    scene.add(wm);
  }

  // the mountains that ring Makkah
  const hillGeo = new IcosahedronGeometry(1, 0);
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = 175 + rnd() * 140;
    const m = new Mesh(hillGeo, mat(night ? (rnd() < .5 ? 0x3b3440 : 0x332d38) : (rnd() < .5 ? PAL.hill : PAL.hill2), { flatShading: true }));
    const sc = 18 + rnd() * 30;
    m.scale.set(sc * (1 + rnd()), sc * (.5 + rnd() * .5), sc * (1 + rnd()));
    m.position.set(Math.cos(a) * r, -sc * .2, Math.sin(a) * r); m.rotation.y = rnd() * 3;
    m.receiveShadow = true; scene.add(m);
  }

  // hotel buildings + route tubes + walker
  const tierCol = { budget: 0x6f6a62, bronze: PAL.clay, silver: PAL.navy, gold: 0xb8892f };
  hotels.forEach(h => {
    const g = new Group(); g.position.copy(h.pos); scene.add(g);
    const hh = { budget: 7, bronze: 10, silver: 13, gold: 17 }[h.tier] || 10;
    const b = new Mesh(new BoxGeometry(6.4, hh, 6.4), mat(0xfaf6ef)); b.position.y = hh / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const cap = new Mesh(new BoxGeometry(6.6, .7, 6.6), mat(tierCol[h.tier])); cap.position.y = hh + .35; g.add(cap);
    for (let f = 1; f < hh - 1; f += 1.6) { const st = new Mesh(new BoxGeometry(6.5, night ? .34 : .18, 6.5), night ? new MeshBasicMaterial({ color: 0xffd9a0 }) : mat(0xd9ccb7)); st.position.y = f; g.add(st); }
    h.group = g; h.height = hh;
    const path = new CurvePath();
    for (let i = 0; i < h.pts.length - 1; i++) path.add(new LineCurve3(h.pts[i], h.pts[i + 1]));
    const segs = Math.max(60, Math.round(h.dist / 4));
    const tube = new Mesh(new TubeGeometry(path, segs, .9, 6, false), new MeshBasicMaterial({ color: tierCol[h.tier] }));
    tube.geometry.setDrawRange(0, 0);
    h.tube = tube; h.path = path; h.segs = segs; scene.add(tube);
    h.lab = S.label(`${h.name} · ${fmtD(h.dist)}`, h.pos.clone().setY(hh + 4), "x3d-label--" + h.tier);
    h.lab.show = false;
  });
  S.label(D.s.haram, new Vector3(0, 15, -6), "x3d-label--place");
  S.label(D.s.tower, new Vector3(0, 70, 25), "x3d-label--place x3d-label--sm");

  const walker = new Group();
  const wb = new Mesh(new CapsuleGeometry(.55, 1.1, 4, 8), mat(0xffffff)); wb.position.y = 1.2; walker.add(wb);
  const wh = new Mesh(new SphereGeometry(.42, 12, 10), mat(0xb98a64)); wh.position.y = 2.45; walker.add(wh);
  const ring = new Mesh(new CylinderGeometry(1.4, 1.4, .08, 24), new MeshBasicMaterial({ color: PAL.clay, transparent: true, opacity: .35 })); ring.position.y = .1; walker.add(ring);
  walker.traverse(o => o.castShadow = true); walker.visible = false; scene.add(walker);

  // UI
  const ui = {
    tiers: [...el.querySelectorAll("[data-tier]")],
    hotelsBox: el.querySelector("[data-hotels]"),
    dist: el.querySelector("[data-hud-dist]"), walk: el.querySelector("[data-hud-walk]"), slow: el.querySelector("[data-hud-slow]"),
    name: el.querySelector("[data-hud-name]"), meter: el.querySelector("[data-hud-meter]"),
    compare: el.querySelector("[data-act=compare]"), replay: el.querySelector("[data-act=replay]"),
    book: el.querySelector("[data-act=book]")
  };
  let current = null, walkT = null;
  const minutes = (m, speed) => Math.round(m / speed);
  const showHud = h => {
    ui.name.textContent = h.name;
    // the panel ends in a booking link that already names the tier and hotel you are looking at
    if (ui.book) {
      const msg = D.s.book_msg.replace("{tier}", D.s[h.tier]).replace("{hotel}", h.name).replace("{dist}", fmtD0(h.dist));
      ui.book.href = `https://wa.me/${D.wa}?text=${encodeURIComponent(msg)}`;
      ui.book.hidden = false;
    }
    ui.dist.textContent = fmtD(h.dist);
    ui.walk.textContent = "≈ " + minutes(h.dist, 75) + " " + D.s.min;
    ui.slow.textContent = "≈ " + minutes(h.dist, 45) + " " + D.s.min;
  };
  const walk = h => {
    walker.visible = true;
    const curve = h.path;
    const total = h.tube.geometry.index.count;
    const dur = opts.reduce() ? .01 : 2.6 + h.dist / 260;
    // walk from the hotel door to the Haram, as a pilgrim would five times a day
    walkT = S.tween(dur, k => {
      const u = 1 - k;
      const p = curve.getPointAt(Math.max(0, u));
      walker.position.set(p.x, 0, p.z);
      const drawn = Math.floor(k * h.segs) * 6 * 6;
      h.tube.geometry.setDrawRange(total - Math.min(total, drawn), Math.min(total, drawn));
      ui.meter.style.setProperty("--k", k.toFixed(3));
      ui.meter.querySelector("b").textContent = fmtD(Math.round(k * h.dist));
    }, () => { walker.visible = true; });
  };
  const select = (h, { fly = true } = {}) => {
    current = h;
    S.stopTweens();
    hotels.forEach(x => { x.tube.visible = x === h; x.lab.show = x === h; x.tube.geometry.setDrawRange(0, 0); });
    el.classList.remove("comparing");
    [...ui.hotelsBox.querySelectorAll("button")].forEach(b => b.setAttribute("aria-pressed", String(b.dataset.h === h.id)));
    showHud(h);
    const mid = h.pos.clone().multiplyScalar(.62);
    const az = Math.atan2(h.pos.x, h.pos.z) + .55;
    const dist = 70 + h.dist / 10 * 1.15;
    walker.visible = false;
    if (fly) S.fly({ x: mid.x, y: 0, z: mid.z, az, pol: .72, dist }, 2.1, () => walk(h));
    else walk(h);
  };
  const renderHotelChips = tier => {
    ui.hotelsBox.innerHTML = "";
    hotels.filter(h => h.tier === tier).forEach(h => {
      const b = document.createElement("button");
      b.type = "button"; b.dataset.h = h.id; b.setAttribute("aria-pressed", "false");
      b.innerHTML = `<span>${h.name}</span><small>${fmtD(h.dist)}${h.stars ? " · " + "★".repeat(h.stars) : ""}</small>`;
      b.addEventListener("click", () => select(h));
      ui.hotelsBox.appendChild(b);
    });
  };
  let curTier = null;
  const selectTier = tier => {
    curTier = tier;
    pressed(ui.tiers, ui.tiers.find(b => b.dataset.tier === tier) || null);
    renderHotelChips(tier);
    el.classList.add("has-sel");
    select(hotels.find(h => h.tier === tier));
  };
  ui.tiers.forEach(b => b.addEventListener("click", () => selectTier(b.dataset.tier)));
  ui.replay?.addEventListener("click", () => current && select(current, { fly: false }));
  ui.compare?.addEventListener("click", () => {
    S.stopTweens(); walker.visible = false; current = null;
    el.classList.add("comparing");
    pressed(ui.tiers, null);
    [...ui.hotelsBox.querySelectorAll("button")].forEach(b => b.setAttribute("aria-pressed", "false"));
    hotels.forEach(h => { h.tube.visible = true; h.lab.show = true; h.tube.geometry.setDrawRange(0, 0); });
    S.fly({ x: 16, y: 0, z: 22, az: .2, pol: .28, dist: 340, lift: .05 }, 2, () => {
      S.tween(opts.reduce() ? .01 : 4, k => hotels.forEach(h => {
        const total = h.tube.geometry.index.count;
        // all routes grow at the same walking speed, so the shorter one finishes first
        const kk = clamp(k * 1500 / h.dist);
        const drawn = Math.floor(kk * h.segs) * 36;
        h.tube.geometry.setDrawRange(total - Math.min(total, drawn), Math.min(total, drawn));
      }));
    });
    ui.name.textContent = D.s.compare_name;
    if (ui.book) ui.book.hidden = true;
    ui.dist.textContent = fmtD(Math.min(...hotels.map(h => h.dist))) + " – " + fmtD(Math.max(...hotels.map(h => h.dist)));
    ui.walk.textContent = "≈ " + minutes(Math.min(...hotels.map(h => h.dist)), 75) + "–" + minutes(Math.max(...hotels.map(h => h.dist)), 75) + " " + D.s.min;
    ui.slow.textContent = "≈ " + minutes(Math.min(...hotels.map(h => h.dist)), 45) + "–" + minutes(Math.max(...hotels.map(h => h.dist)), 45) + " " + D.s.min;
  });

  S.onResize = (w) => {
    S.camera.fov = w < 640 ? 50 : 38;
    // on the first screen the headline sits on the left, so the city is drawn shifted right
    const h = el.clientHeight || 1;
    if (hero && w > 760) S.camera.setViewOffset(w, h, (opts.rtl ? .2 : -.2) * w, 0, w, h); else S.camera.clearViewOffset();
    S.camera.updateProjectionMatrix();
  };
  // start: hovering above the Haram, then fly to the recommended tier
  S.orb = { ...S.orb, az: .6, pol: .55, dist: 230, minPol: .2, maxPol: 1.25 };
  S.target.set(0, 0, 0);
  S.resize();
  let started = hero;
  if (hero) {
    // the first screen opens on the whole city, all hotels marked, and waits for you to pick a tier
    S.orb = { ...S.orb, az: .5, pol: .92, dist: 250 };
    S.target.set(8, 0, 14);
    hotels.forEach(h => { h.lab.show = innerWidth > 760; });
    if (window.__deafaTier) selectTier(window.__deafaTier);
  } else new IntersectionObserver(es => {
    if (started || !es[0].isIntersecting) return; started = true;
    selectTier(window.__deafaTier || D.start);
  }, { threshold: .45 }).observe(el);
  document.addEventListener("deafa:tier", e => { if (started && e.detail.tier !== curTier) selectTier(e.detail.tier); });
  // idle drift so the city feels alive while you read
  S.updaters.push(dt => { if (!S.drag && !S.tweens.length && !opts.reduce()) { S.orb.az += dt * .03; return true; } return false; });
}

/* =================================================================== ROOM */
function room(el, opts) {
  const D = JSON.parse(el.querySelector(".x3d-data").textContent);
  const S = makeStage(el, { ...opts, fov: 50, bg: 0xece5d8 });
  const { scene, camera } = S;
  const W = 4, Dp = 5, H = 2.8; // illustrative room, 4 m x 5 m
  scene.add(new AmbientLight(0xfff3e2, 1.3));
  const L = lights(scene, { sun: [-3, 6, -9], size: 6, intensity: 1.6, hemi: .6 });
  const lamp = new PointLight(0xffd9a6, 6, 9, 1.6); lamp.position.set(0, 2.5, .5); scene.add(lamp);

  // marble-look floor, 50 cm tiles
  const floorTex = canvasTex(512, 640, (g, w, h) => {
    let a = 5; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
    for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) {
      const l = 84 + r() * 5; g.fillStyle = `hsl(36 30% ${l}%)`; g.fillRect(x * 64, y * 64, 64, 64);
    }
    g.strokeStyle = "rgba(150,125,95,.18)"; g.lineWidth = 1.2;
    for (let i = 0; i < 26; i++) { g.beginPath(); const x0 = r() * w, y0 = r() * h; g.moveTo(x0, y0); g.bezierCurveTo(x0 + r() * 80 - 40, y0 + r() * 80, x0 + r() * 120 - 60, y0 + r() * 120, x0 + r() * 160 - 80, y0 + r() * 160); g.stroke(); }
    g.fillStyle = "#c2ab88";
    for (let x = 0; x <= 8; x++) g.fillRect(x * 64 - 1, 0, 2, h);
    for (let y = 0; y <= 10; y++) g.fillRect(0, y * 64 - 1, w, 2);
  });
  const floor = new Mesh(new BoxGeometry(W, .1, Dp), new MeshLambertMaterial({ map: floorTex })); floor.position.y = -.05; floor.receiveShadow = true; scene.add(floor);
  const wallM = mat(0xf6f1e8, { side: DoubleSide });
  const walls = [
    { m: new Mesh(new BoxGeometry(W, H, .1), wallM), p: [0, H / 2, -Dp / 2 - .05], n: new Vector3(0, 0, 1) },
    { m: new Mesh(new BoxGeometry(W, H, .1), wallM), p: [0, H / 2, Dp / 2 + .05], n: new Vector3(0, 0, -1) },
    { m: new Mesh(new BoxGeometry(.1, H, Dp), wallM), p: [-W / 2 - .05, H / 2, 0], n: new Vector3(1, 0, 0) },
    { m: new Mesh(new BoxGeometry(.1, H, Dp), wallM), p: [W / 2 + .05, H / 2, 0], n: new Vector3(-1, 0, 0) }
  ];
  walls.forEach(w => { w.m.position.set(...w.p); w.m.receiveShadow = true; w.items = []; scene.add(w.m); });
  // window with a city glimpse, in the back wall
  // the view from the window: Makkah at dusk, the clock tower lit
  const viewTex = canvasTex(480, 360, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, "#2f3d66"); sky.addColorStop(.55, "#b9839a"); sky.addColorStop(1, "#f0b27a");
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    let a = 9; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
    // far hills, then the city
    g.fillStyle = "#6d5a72"; g.beginPath(); g.moveTo(0, 250); for (let x = 0; x <= w; x += 40) g.lineTo(x, 225 + r() * 30); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    for (let x = -10; x < w; x += 26 + r() * 20) {
      const bw = 22 + r() * 30, bh = 40 + r() * 90; g.fillStyle = "#4b3f58"; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = "rgba(255,214,150,.85)"; for (let i = 0; i < 6; i++) if (r() < .5) g.fillRect(x + 4 + r() * (bw - 8), h - bh + 6 + r() * (bh - 12), 3, 4);
    }
    // the clock tower
    const cx = 330;
    g.fillStyle = "#3b3249"; g.fillRect(cx - 44, 170, 88, 190); g.fillRect(cx - 30, 70, 60, 110); g.fillRect(cx - 20, 40, 40, 40);
    g.beginPath(); g.moveTo(cx - 6, 40); g.lineTo(cx, -4); g.lineTo(cx + 6, 40); g.fill();
    g.shadowColor = "#9ff0c0"; g.shadowBlur = 18; g.fillStyle = "#c9f7da"; g.beginPath(); g.arc(cx, 112, 22, 0, Math.PI * 2); g.fill();
    g.shadowBlur = 0; g.strokeStyle = "#2b5a44"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx, 112); g.lineTo(cx, 98); g.moveTo(cx, 112); g.lineTo(cx + 10, 116); g.stroke();
    g.fillStyle = "#ffe7a8"; g.beginPath(); g.arc(cx, 4, 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,214,150,.9)"; for (let y = 190; y < 350; y += 14) for (let x = cx - 38; x < cx + 38; x += 12) if (r() < .55) g.fillRect(x, y, 4, 5);
  });
  const win = new Mesh(new PlaneGeometry(1.6, 1.2), new MeshBasicMaterial({ map: viewTex })); win.position.set(0, 1.7, -Dp / 2 + .045); scene.add(win);
  const frame = new Mesh(new BoxGeometry(1.72, 1.32, .06), mat(0x6f5a46)); frame.position.set(0, 1.7, -Dp / 2 - .01); scene.add(frame);
  const mull = new Mesh(new BoxGeometry(.04, 1.2, .05), mat(0x6f5a46)); mull.position.set(0, 1.7, -Dp / 2 + .05); scene.add(mull);
  const sill = new Mesh(new BoxGeometry(1.8, .05, .18), mat(0xefe6d6)); sill.position.set(0, 1.08, -Dp / 2 + .09); scene.add(sill);
  // soft curtains, gathered in folds
  const curtM = mat(0xc49a72);
  [-1, 1].forEach(sd => { for (let f = 0; f < 5; f++) { const cu = new Mesh(new BoxGeometry(.11, 1.9, .07), curtM); cu.position.set(sd * (.86 + f * .085), 1.5, -Dp / 2 + .1 + (f % 2) * .05); cu.castShadow = true; scene.add(cu); } });
  const rail = new Mesh(new CylinderGeometry(.02, .02, 2.4, 8), mat(0x8b7a66)); rail.rotation.z = Math.PI / 2; rail.position.set(0, 2.47, -Dp / 2 + .13); scene.add(rail);
  // skirting along the walls
  const skM = mat(0x8a6a4c);
  [[0, -Dp / 2 + .01, W, .02], [-W / 2 + .01, 0, .02, Dp]].forEach(([x, z, w, d]) => { const k = new Mesh(new BoxGeometry(w, .1, d), skM); k.position.set(x, .05, z); scene.add(k); });
  // door + bathroom door + wardrobe + desk with kettle
  const door = new Mesh(new BoxGeometry(.95, 2.1, .06), mat(0x8a6a4c)); door.position.set(1.3, 1.05, Dp / 2 - .01); scene.add(door);
  const bath = new Mesh(new BoxGeometry(.06, 2.1, .85), mat(0xa58466)); bath.position.set(W / 2 - .01, 1.05, 1.1); scene.add(bath);
  const ward = new Mesh(new BoxGeometry(.6, 2.2, 1.2), mat(0xc9a983)); ward.position.set(W / 2 - .32, 1.1, -.4); ward.castShadow = ward.receiveShadow = true; scene.add(ward);
  const desk = new Mesh(new BoxGeometry(1, .06, .5), mat(0x8a6a4c)); desk.position.set(-.6, .75, Dp / 2 - .3); desk.castShadow = true; scene.add(desk);
  const tv = new Mesh(new BoxGeometry(.9, .52, .04), mat(0x1c1c1e)); tv.position.set(-.6, 1.5, Dp / 2 - .03); scene.add(tv);
  const ac = new Mesh(new BoxGeometry(.9, .28, .22), mat(0xffffff)); ac.position.set(-1.1, 2.45, -Dp / 2 + .12); scene.add(ac);
  const matTex = canvasTex(128, 224, (g, w, h) => {
    g.fillStyle = "#1b6a45"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#d8b26a"; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16);
    g.lineWidth = 2; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = "#145338"; g.beginPath(); g.moveTo(28, 200); g.lineTo(28, 80); g.quadraticCurveTo(64, 18, 100, 80); g.lineTo(100, 200); g.fill();
    g.strokeStyle = "#d8b26a"; g.beginPath(); g.moveTo(28, 200); g.lineTo(28, 80); g.quadraticCurveTo(64, 18, 100, 80); g.lineTo(100, 200); g.stroke();
    g.fillStyle = "#d8b26a"; for (let y = 110; y < 190; y += 18) { g.beginPath(); g.arc(64, y, 4, 0, Math.PI * 2); g.fill(); }
  });
  const prayer = new Mesh(new BoxGeometry(.65, .01, 1.15), [mat(PAL.green), mat(PAL.green), new MeshLambertMaterial({ map: matTex }), mat(PAL.green), mat(PAL.green), mat(PAL.green)]); prayer.position.set(.95, .006, 1.25); prayer.receiveShadow = true; scene.add(prayer);
  walls[1].items.push(door, desk, tv); walls[3].items.push(bath);
  const qibla = S.label(D.s.qibla, new Vector3(.95, .1, .6), "x3d-label--sm");

  // beds: wooden frame on legs, upholstered headboard with a reading light, duvet and a folded throw
  const G = {
    frame: new BoxGeometry(.98, .16, 2.02), leg: new BoxGeometry(.07, .2, .07), mat: new BoxGeometry(.9, .2, 1.94),
    head: new BoxGeometry(1.0, .95, .08), tuft: new BoxGeometry(.28, .62, .04), pil: new BoxGeometry(.62, .13, .36),
    duvet: new BoxGeometry(.98, .07, 1.25), drop: new BoxGeometry(.98, .22, .04), throw: new BoxGeometry(.985, .05, .3),
    lampShade: new CylinderGeometry(.07, .1, .12, 12), bag: new BoxGeometry(.42, .62, .24), handle: new BoxGeometry(.2, .04, .04)
  };
  const wood = mat(0x5e4532), sheet = mat(0xfbfaf6), shade = new MeshBasicMaterial({ color: 0xffe3b3 });
  const DUVET = [0xe7d8c0, 0xd9c7aa, 0xece1cf, 0xdfd0b8], THROW = [PAL.clay2, PAL.navy, 0x3d6b4f, 0x8a3b24];
  const makePerson = i => {
    const who = new Group();
    const robe = [0xf7f5f0, 0x2f3e55, 0xf4f1ea, 0x6b4f3f][i % 4], skin = [0xc89a74, 0xb07a55, 0xd8ab85, 0x8a5a3c][i % 4];
    const hijab = i % 2 === 1;
    const rm = mat(robe), sm = mat(skin);
    const torso = new Mesh(new CapsuleGeometry(.16, .34, 4, 12), rm); torso.position.y = .86; torso.scale.set(1, 1, .8); who.add(torso);
    [-1, 1].forEach(sd => {
      const arm = new Mesh(new CapsuleGeometry(.055, .3, 4, 8), rm); arm.position.set(sd * .2, .82, .06); arm.rotation.set(-.55, 0, sd * .12); who.add(arm);
      const hand = new Mesh(new SphereGeometry(.05, 10, 8), sm); hand.position.set(sd * .18, .7, .2); who.add(hand);
      const leg = new Mesh(new CapsuleGeometry(.075, .38, 4, 8), rm); leg.rotation.x = Math.PI / 2; leg.position.set(sd * .085, .6, .3); who.add(leg);
      const foot = new Mesh(new SphereGeometry(.06, 10, 8), sm); foot.scale.set(1, .8, 1.4); foot.position.set(sd * .085, .6, .56); who.add(foot);
    });
    const neck = new Mesh(new CylinderGeometry(.05, .06, .08, 10), sm); neck.position.y = 1.16; who.add(neck);
    const head = new Mesh(new SphereGeometry(.12, 18, 14), sm); head.position.y = 1.3; who.add(head);
    if (hijab) {
      const scarf = new Mesh(new SphereGeometry(.14, 18, 14), mat([0x2a3a57, 0x7a4b3a][i % 2 ? 0 : 1])); scarf.position.set(0, 1.31, -.015); scarf.scale.set(1, 1.08, 1); who.add(scarf);
      const drape = new Mesh(new ConeGeometry(.2, .26, 16, 1, true), scarf.material); drape.position.y = 1.11; who.add(drape);
      const face = new Mesh(new SphereGeometry(.1, 14, 10), sm); face.position.set(0, 1.29, .06); face.scale.set(.85, 1, .6); who.add(face);
    } else {
      const cap = new Mesh(new SphereGeometry(.125, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4), mat(0xffffff)); cap.position.y = 1.33; who.add(cap);
    }
    who.position.set(0, 0, -.25);
    who.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return who;
  };
  const makeBed = i => {
    const g = new Group();
    const f = new Mesh(G.frame, wood); f.position.y = .22; g.add(f);
    [[-.44, -.94], [.44, -.94], [-.44, .94], [.44, .94]].forEach(([x, z]) => { const l = new Mesh(G.leg, wood); l.position.set(x, .1, z); g.add(l); });
    const m = new Mesh(G.mat, sheet); m.position.y = .4; g.add(m);
    const h = new Mesh(G.head, mat(PAL.navy)); h.position.set(0, .55, -1.02); g.add(h);
    [-.32, 0, .32].forEach(x => { const t = new Mesh(G.tuft, mat(0x284873)); t.position.set(x, .62, -.97); g.add(t); });
    const p = new Mesh(G.pil, mat(0xffffff)); p.position.set(0, .56, -.74); p.rotation.x = -.25; g.add(p);
    const dv = new Mesh(G.duvet, mat(DUVET[i % 4])); dv.position.set(0, .53, .36); g.add(dv);
    const dr = new Mesh(G.drop, dv.material); dr.position.set(0, .42, .98); g.add(dr);
    const th = new Mesh(G.throw, mat(THROW[i % 4])); th.position.set(0, .57, .72); g.add(th);
    // reading light on the headboard
    const lamp = new Mesh(G.lampShade, shade); lamp.position.set(.36, 1.12, -.96); g.add(lamp);
    const lit = new PointLight(0xffd7a0, 1.1, 2.6, 1.8); lit.position.set(.36, 1.0, -.8); g.add(lit);
    const bag = new Mesh(G.bag, mat([0x2f4f7a, 0x8a3b24, 0x3d6b4f, 0x5b5560][i % 4])); bag.position.set(.62, .31, .7); g.add(bag);
    const hd = new Mesh(G.handle, mat(0x222222)); hd.position.set(.62, .64, .7); g.add(hd);
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== shade; o.receiveShadow = true; } });
    g.userData.bag = bag;
    // the pilgrim who sleeps here, sitting up on the bed: you see who you share with
    const who = makePerson(i);
    g.add(who); g.userData.who = who;
    scene.add(g); return g;
  };
  const beds = [0, 1, 2, 3].map(makeBed);
  const zB = -Dp / 2 + 1.06;
  const LAYOUT = {
    double: [[-.8, zB, 0], [.8, zB, 0]],
    triple: [[-1.42, zB, 0], [0, zB, 0], [1.2, zB, 0]],
    quad: [[-1.42, zB, 0], [0, zB, 0], [1.2, zB, 0], [-1.0, 1.2, Math.PI / 2]],
  };
  LAYOUT.sharing = LAYOUT.quad;
  const place = (b, [x, z, r]) => { b.position.set(x, b.position.y, z); b.rotation.y = r; };
  beds.forEach((b, i) => { const l = LAYOUT.double[i]; if (l) place(b, l); else { place(b, LAYOUT.quad[i]); b.position.y = 3.2; b.visible = false; } });
  // shadow-only ceiling light disc

  const ui = {
    rooms: [...el.querySelectorAll("[data-room-pick]")], views: [...el.querySelectorAll("[data-view]")],
    free: el.querySelector("[data-hud-free]"), each: el.querySelector("[data-hud-each]"), who: el.querySelector("[data-hud-who]"),
    price: el.querySelector("[data-hud-price]"), beds: el.querySelector("[data-hud-beds]")
  };
  const AREA = W * Dp, FURN = .6 * 1.2 + 1 * .5 + .65 * .2;
  let cur = "double", view = "above";
  const VIEWS = {
    above: { orbit: true, target: [0, .6, 0], az: .7, pol: .78, dist: 8.2 },
    door: { pos: [1.25, 1.6, 2.3], look: [-.6, 1.0, -1.6] },
    bed: { pos: null, look: null }
  };
  let yaw = 0, pitch = 0, base = { pos: new Vector3(), look: new Vector3() };
  const setFP = (pos, look, dur = 1.4) => {
    S.useOrbit = false;
    const fromP = camera.position.clone(), fromL = base.look.lengthSq() ? base.look.clone() : S.target.clone();
    yaw = pitch = 0;
    S.tween(dur, k => {
      const e = ease(k);
      camera.position.lerpVectors(fromP, pos, e);
      base.look.lerpVectors(fromL, look, e);
      base.pos.copy(camera.position);
      camera.lookAt(base.look);
    });
  };
  const bedView = () => {
    // sitting at the foot of the first bed, looking back at the others and the window
    const b = beds[0];
    return [new Vector3(b.position.x + .1, 1.2, b.position.z + .95), new Vector3(.5, 1.05, -Dp / 2)];
  };
  const applyView = (v, dur) => {
    view = v; pressed(ui.views, ui.views.find(b => b.dataset.view === v));
    beds[0].userData.who.visible = v !== "bed";
    el.dataset.v = v;
    if (v === "above") {
      const V = VIEWS.above;
      if (!S.useOrbit) {
        // drift back up from first person
        const from = camera.position.clone();
        S.useOrbit = true;
        S.target.set(...V.target);
        S.orb.az = V.az; S.orb.pol = V.pol; S.orb.dist = V.dist;
        const to = new Vector3(); S.applyOrbit(); to.copy(camera.position);
        S.useOrbit = false;
        S.tween(dur ?? 1.3, k => { camera.position.lerpVectors(from, to, ease(k)); camera.lookAt(S.target); }, () => { S.useOrbit = true; });
      } else S.fly({ x: V.target[0], y: V.target[1], z: V.target[2], az: V.az, pol: V.pol, dist: V.dist, lift: .05 }, dur ?? 1.2);
    } else if (v === "door") setFP(new Vector3(...VIEWS.door.pos), new Vector3(...VIEWS.door.look), dur);
    else { const [p, l] = bedView(); setFP(p, l, dur); }
  };
  S.onDrag = (dx, dy, type) => {
    if (S.useOrbit) { S.orb.az -= dx * .006; if (type === "mouse") S.orb.pol = clamp(S.orb.pol - dy * .004, .25, 1.35); return; }
    // look around in first person
    yaw = clamp(yaw - dx * .004, -1.2, 1.2); if (type === "mouse") pitch = clamp(pitch - dy * .003, -.5, .5);
    const dir = base.look.clone().sub(base.pos);
    dir.applyAxisAngle(new Vector3(0, 1, 0), yaw); dir.y += pitch * dir.length();
    camera.lookAt(base.pos.clone().add(dir));
  };
  // hide the walls between the camera and the room so you can see in
  S.updaters.push(() => {
    const c = camera.position;
    const inside = Math.abs(c.x) < W / 2 && Math.abs(c.z) < Dp / 2 && c.y < H;
    // a wall is hidden when the camera is outside it, looking in
    walls.forEach(w => { w.m.visible = inside || c.clone().sub(w.m.position).dot(w.n) >= 0; w.items.forEach(o => o.visible = w.m.visible); });
    return false;
  });

  const setRoom = (r, { fromForm = false } = {}) => {
    cur = r;
    pressed(ui.rooms, ui.rooms.find(b => b.dataset.roomPick === r));
    const lay = LAYOUT[r]; const n = lay.length;
    beds.forEach((b, i) => {
      const target = lay[i];
      if (target) {
        const from = { x: b.position.x, y: b.visible ? b.position.y : 3.2, z: b.position.z, r: b.rotation.y };
        b.visible = true;
        S.tween(opts.reduce() ? .01 : .9 + i * .08, k => {
          const e = ease(k);
          b.position.set(MathUtils.lerp(from.x, target[0], e), MathUtils.lerp(from.y, 0, Math.min(1, k * 1.15)) , MathUtils.lerp(from.z, target[1], e));
          b.rotation.y = MathUtils.lerp(from.r, target[2], e);
        });
      } else if (b.visible) {
        const y0 = b.position.y;
        S.tween(opts.reduce() ? .01 : .6, k => { b.position.y = MathUtils.lerp(y0, 3.2, ease(k)); }, () => { b.visible = false; });
      }
    });
    const free = AREA - n * 1.9 - FURN;
    ui.free.textContent = free.toFixed(1) + " m²";
    ui.each.textContent = (free / n).toFixed(1) + " m²";
    ui.beds.textContent = n;
    ui.who.textContent = D.s["who_" + r];
    ui.price.textContent = "AED " + nf.format(D.prices[r]);
    el.dataset.room = r;
    if (view === "bed") setTimeout(() => applyView("bed", 1), opts.reduce() ? 0 : 950);
    if (!fromForm) {
      // keep the booking form in step when the viewer sits on a package page
      const radio = document.querySelector(`form[data-prices] input[name=room][value=${r}], form[data-calc] input[name=room][value=${r}]`);
      if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
    }
  };
  ui.rooms.forEach(b => b.addEventListener("click", () => setRoom(b.dataset.roomPick)));
  ui.views.forEach(b => b.addEventListener("click", () => applyView(b.dataset.view)));
  document.addEventListener("deafa:room", e => { if (e.detail.room !== cur) setRoom(e.detail.room, { fromForm: true }); });
  document.addEventListener("deafa:prices", e => { Object.assign(D.prices, e.detail.prices); if (cur) ui.price.textContent = "AED " + nf.format(D.prices[cur]); });

  S.target.set(0, .6, 0);
  S.orb = { ...S.orb, az: 1.6, pol: .5, dist: 12 };
  S.resize();
  setRoom(D.start || "double", { fromForm: true });
  let started = false;
  new IntersectionObserver(es => {
    if (started || !es[0].isIntersecting) return; started = true;
    applyView("above", 1.8);
  }, { threshold: .4 }).observe(el);
}

/* ================================================================== ROUTE */
function route(el, opts) {
  const D = JSON.parse(el.querySelector(".x3d-data").textContent);
  const S = makeStage(el, { ...opts, fov: 34, bg: 0xdfe8e6 });
  const { scene } = S;
  const K = 6; // units per degree
  const P = (lon, lat, y = 0) => new Vector3((lon - 47) * K, y, -(lat - 23) * K);
  const hemi = new HemisphereLight(0xfff6e8, 0xb9a283, 1.2); scene.add(hemi);
  const sun = new DirectionalLight(0xfff1dc, 2.1); sun.position.set(-40, 90, 60); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110, near: 1, far: 400 }); sun.shadow.normalBias = .3;
  scene.add(sun);
  // sea
  const sea = new Mesh(new PlaneGeometry(900, 900), mat(PAL.sea)); sea.rotation.x = -Math.PI / 2; sea.position.y = -.4; sea.receiveShadow = true; scene.add(sea);
  // Arabian Peninsula, stylised outline (lon, lat)
  const OUT = [[34.9, 29.5], [35.6, 27.9], [36.6, 26], [37.6, 24.6], [38.4, 23.6], [39.1, 22.3], [39.15, 21.4], [40.0, 20.0], [41.2, 18.2], [42.5, 16.5], [42.9, 14.8], [43.4, 12.7], [45.0, 12.8], [48.5, 14.0], [52.2, 15.6], [55.0, 17.2], [56.8, 18.6], [57.8, 19.8], [58.6, 20.6], [59.8, 22.5], [58.6, 23.6], [57.1, 24.0], [56.4, 24.9], [56.3, 26.3], [55.9, 25.6], [55.3, 25.3], [54.4, 24.5], [53.0, 24.1], [51.8, 24.0], [51.6, 24.6], [51.6, 25.4], [51.5, 26.1], [51.0, 26.0], [50.8, 25.2], [50.5, 25.9], [50.1, 26.5], [49.6, 27.1], [48.8, 27.9], [48.4, 28.6], [48.0, 29.4], [47.7, 30.1], [48.5, 31.5], [44, 33], [39, 33], [35.5, 31.5]];
  const sh = new Shape(); OUT.forEach(([lo, la], i) => { const v = P(lo, la); i ? sh.lineTo(v.x, -v.z) : sh.moveTo(v.x, -v.z); }); sh.closePath();
  const land = new Mesh(new ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: .6, bevelThickness: .4, bevelSegments: 2 }), mat(0xf0e2c8));
  land.rotation.x = -Math.PI / 2; land.position.y = -.4; land.receiveShadow = true; scene.add(land);
  const TOP = 1.2;
  // the Hejaz and Asir mountains along the west, the Empty Quarter dunes to the south
  const rnd = (() => { let a = 11; return () => ((a = (a * 16807) % 2147483647) / 2147483647); })();
  const hillGeo = new ConeGeometry(1, 1, 5);
  for (let i = 0; i < 48; i++) {
    const t = rnd(); const lat = 28 - t * 12, lon = 36.9 + (28 - lat) * .45 + rnd() * 1.6;
    const m = new Mesh(hillGeo, mat(rnd() < .5 ? 0xd9b48a : 0xcaa27a, { flatShading: true }));
    const h = .8 + rnd() * 1.7; m.scale.set(1.8 + rnd() * 2.4, h, 1.8 + rnd() * 2.4);
    const v = P(lon, lat, TOP + h / 2 - .1); m.position.copy(v); m.rotation.y = rnd() * 3; m.castShadow = m.receiveShadow = true; scene.add(m);
  }
  const duneGeo = new SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2);
  for (let i = 0; i < 40; i++) {
    const v = P(46 + rnd() * 9, 18.5 + rnd() * 3.6, TOP - .1);
    const m = new Mesh(duneGeo, mat(0xe3c597)); m.scale.set(3 + rnd() * 4, .6 + rnd() * .8, 1.5 + rnd() * 2); m.position.copy(v); m.rotation.y = -.5; m.receiveShadow = true; scene.add(m);
  }
  // places
  const PL = D.places.map(p => ({ ...p, v: P(p.lon, p.lat, TOP) }));
  PL.forEach(p => {
    const dot = new Mesh(new CylinderGeometry(p.big ? .9 : .55, p.big ? .9 : .55, .5, 16), mat(p.kind === "holy" ? PAL.green : p.kind === "stop" ? PAL.clay : PAL.ink));
    dot.position.copy(p.v).setY(TOP + .25); scene.add(dot);
    S.label(p.name, p.v.clone().setY(TOP + 2.2), "x3d-label--" + (p.kind || "city") + (p.big ? "" : " x3d-label--sm") + (p.anchor ? " x3d-label--a-" + p.anchor : ""));
  });
  const byId = Object.fromEntries(PL.map(p => [p.id, p]));
  // the road, as the coach drives it
  const roadPts = D.road.map(([lo, la]) => P(lo, la, TOP + .2));
  const road = new CatmullRomCurve3(roadPts, false, "centripetal", .2);
  const roadLen = road.getLength();
  const roadTube = new Mesh(new TubeGeometry(road, 400, .32, 6), new MeshBasicMaterial({ color: 0xbfae93 })); scene.add(roadTube);
  const roadDone = new Mesh(new TubeGeometry(road, 400, .42, 6), new MeshBasicMaterial({ color: PAL.clay })); roadDone.geometry.setDrawRange(0, 0); scene.add(roadDone);
  // the flight, an arc from the UAE to Jeddah, then a short road transfer to Makkah
  const a = byId.dxb.v.clone().setY(TOP + .5), b = byId.jed.v.clone().setY(TOP + .5);
  const mid = a.clone().add(b).multiplyScalar(.5).setY(TOP + 26);
  const arc = new QuadraticBezierCurve3(a, mid, b);
  const arcTube = new Mesh(new TubeGeometry(arc, 200, .18, 6), new MeshBasicMaterial({ color: 0x8aa0b8, transparent: true, opacity: .55 })); scene.add(arcTube);
  const arcDone = new Mesh(new TubeGeometry(arc, 200, .3, 6), new MeshBasicMaterial({ color: PAL.navy })); arcDone.geometry.setDrawRange(0, 0); scene.add(arcDone);
  const xfer = new LineCurve3(b, byId.mak.v.clone().setY(TOP + .5));
  // vehicles
  const bus = new Group();
  const bb = new Mesh(new BoxGeometry(1.2, 1.1, 3.2), mat(0xfaf6ef)); bb.position.y = .75; bus.add(bb);
  const bs = new Mesh(new BoxGeometry(1.22, .35, 3.22), mat(PAL.clay)); bs.position.y = .55; bus.add(bs);
  const bw = new Mesh(new BoxGeometry(1.24, .32, 2.6), mat(0x2a3440)); bw.position.y = 1.0; bus.add(bw);
  const ws = new Mesh(new BoxGeometry(1.0, .5, .04), mat(0x2a3440)); ws.position.set(0, 1.0, -1.62); bus.add(ws);
  const wheelGeo = new CylinderGeometry(.26, .26, .18, 12), wheelM = mat(0x1a1c20);
  [[-.6, -1.05], [.6, -1.05], [-.6, 1.0], [.6, 1.0]].forEach(([x, z]) => { const w = new Mesh(wheelGeo, wheelM); w.rotation.z = Math.PI / 2; w.position.set(x, .26, z); bus.add(w); });
  bus.traverse(o => o.castShadow = true); bus.scale.setScalar(1.4); scene.add(bus);
  const plane = new Group();
  const fus = new Mesh(new CylinderGeometry(.35, .3, 4, 10), mat(0xffffff)); fus.rotation.x = Math.PI / 2; plane.add(fus);
  const wing = new Mesh(new BoxGeometry(4.2, .08, .9), mat(0xe9eef3)); plane.add(wing);
  const tail = new Mesh(new BoxGeometry(.08, 1, .7), mat(PAL.navy)); tail.position.set(0, .5, 1.7); plane.add(tail);
  const nose = new Mesh(new SphereGeometry(.35, 10, 8), mat(0xffffff)); nose.position.z = -2; plane.add(nose);
  const stab = new Mesh(new BoxGeometry(1.5, .06, .4), mat(0xe9eef3)); stab.position.set(0, .05, 1.75); plane.add(stab);
  [-1, 1].forEach(sd => { const en = new Mesh(new CylinderGeometry(.16, .16, .6, 10), mat(0xcfd6de)); en.rotation.x = Math.PI / 2; en.position.set(sd * 1.05, -.2, -.25); plane.add(en); });
  const stripe = new Mesh(new CylinderGeometry(.355, .305, .5, 10), mat(PAL.clay)); stripe.rotation.x = Math.PI / 2; stripe.position.z = 1.2; plane.add(stripe);
  plane.traverse(o => o.castShadow = true); plane.scale.setScalar(1.3); scene.add(plane);
  const van = bus.clone(); van.scale.setScalar(.9); van.visible = false; scene.add(van);
  // night lights
  const glow = new Group(); scene.add(glow);
  PL.forEach(p => { const g = new Mesh(new SphereGeometry(p.big ? 2.2 : 1.4, 12, 8), new MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: 0 })); g.position.copy(p.v).setY(TOP + .6); glow.add(g); });

  const ui = {
    play: el.querySelector("[data-act=play]"), clock: el.querySelector("[data-hud-clock]"), day: el.querySelector("[data-hud-day]"),
    busBar: el.querySelector("[data-lane=bus]"), airBar: el.querySelector("[data-lane=air]"),
    busKm: el.querySelector("[data-hud-buskm]"), airSt: el.querySelector("[data-hud-airst]"), busSt: el.querySelector("[data-hud-busst]")
  };
  // timeline in hours from 09:00 Wednesday (Dubai). Coach and flight start together, to compare.
  const T = D.time; // { bus: hours to Makkah, air: {airport, flight, transfer} }
  const airTotal = T.air.airport + T.air.flight + T.air.transfer;
  const bg0 = new Color(0xdfe8e6), bgN = new Color(0x1d2846), seaN = new Color(0x34476a), sea0 = new Color(PAL.sea), tmp = new Color();
  const stopsAt = D.road_stops; // [{at: fraction, id}]
  let h = 0, playing = false, planeAz = 0, ride = null;
  const setTime = hours => {
    h = hours;
    const busK = clamp(h / T.bus);
    const pt = road.getPointAt(busK), tan = road.getTangentAt(Math.min(.999, busK));
    bus.position.copy(pt).setY(TOP); bus.rotation.y = Math.atan2(tan.x, tan.z) + Math.PI;
    roadDone.geometry.setDrawRange(0, Math.floor(busK * 400) * 36);
    // flight phases
    let ak = 0;
    if (h < T.air.airport) { plane.position.copy(a).setY(TOP + .9); planeAz = Math.atan2(b.x - a.x, b.z - a.z) + Math.PI; plane.rotation.set(0, planeAz, 0); van.visible = false; plane.visible = ride !== "bus"; ui.airSt.textContent = D.s.air_airport; }
    else if (h < T.air.airport + T.air.flight) {
      ak = (h - T.air.airport) / T.air.flight;
      const p = arc.getPointAt(ak), tg = arc.getTangentAt(Math.min(.999, ak));
      plane.position.copy(p); plane.lookAt(p.clone().sub(tg)); planeAz = Math.atan2(tg.x, tg.z) + Math.PI; plane.visible = ride !== "bus"; van.visible = false;
      ui.airSt.textContent = D.s.air_flying;
    } else if (h < airTotal) {
      ak = 1; plane.visible = false; van.visible = true;
      const tk = (h - T.air.airport - T.air.flight) / T.air.transfer;
      van.position.copy(xfer.getPoint(tk)).setY(TOP);
      ui.airSt.textContent = D.s.air_transfer;
    } else { ak = 1; plane.visible = false; van.visible = true; van.position.copy(byId.mak.v).setY(TOP); ui.airSt.textContent = D.s.arrived; }
    arcDone.geometry.setDrawRange(0, Math.floor(ak * 200) * 36);
    // where the coach is
    let st = D.s.bus_road;
    stopsAt.forEach(s => { if (busK >= s.at - .02 && busK < s.at + .03) st = s.say; });
    if (busK >= 1) st = D.s.arrived;
    ui.busSt.textContent = st;
    ui.busKm.textContent = nf.format(Math.round(busK * D.road_km)) + " km";
    ui.busBar.style.setProperty("--k", busK.toFixed(3));
    ui.airBar.style.setProperty("--k", clamp(h / airTotal).toFixed(3));
    ui.airBar.style.setProperty("--w", (airTotal / T.bus).toFixed(3));
    // clock + day and night
    const abs = 9 + h; const day = Math.floor(abs / 24); const hr = abs % 24;
    ui.clock.textContent = String(Math.floor(hr)).padStart(2, "0") + ":" + String(Math.floor((hr % 1) * 60)).padStart(2, "0");
    ui.day.textContent = D.s.days[day] || "";
    const night = hr > 18.5 || hr < 5.5 ? 1 : hr > 17.5 ? (hr - 17.5) : hr < 6.5 ? (6.5 - hr) : 0;
    scene.background = tmp.copy(bg0).lerp(bgN, night * .85).clone();
    sea.material.color.copy(sea0).lerp(seaN, night * .8);
    sun.intensity = 2.1 * (1 - night * .6); hemi.intensity = 1.2 * (1 - night * .3); hemi.color.setHex(night > .5 ? 0xc9d4f0 : 0xfff6e8);
    glow.children.forEach(g => g.material.opacity = night * .55);
    el.classList.toggle("is-night", night > .5);
    S.request();
  };
  let playT = null;
  const play = () => {
    if (playT) S.stopTweens();
    playing = true; el.classList.add("playing");
    ui.play.setAttribute("aria-pressed", "true");
    const end = ride === "air" ? airTotal + .4 : T.bus;
    const dur = opts.reduce() ? .01 : ride === "air" ? 10 : 14;
    playT = S.tween(dur, k => setTime(k * end), () => { playing = false; el.classList.remove("playing"); ui.play.setAttribute("aria-pressed", "false"); playT = null; });
  };
  ui.play?.addEventListener("click", play);
  // scrub the timeline by dragging sideways
  S.onDrag = (dx, dy, type) => {
    if (playT) { S.stopTweens(); playT = null; el.classList.remove("playing"); ui.play.setAttribute("aria-pressed", "false"); }
    setTime(clamp(h + dx * T.bus / (el.clientWidth * .9), 0, T.bus));
  };
  S.useOrbit = true;
  S.target.copy(P(47.4, 23.2));
  S.orb = { ...S.orb, az: .1, pol: .7, dist: 150 };
  // "Ride along": the camera drops in behind the coach and follows it across the desert
  const ovw = { target: P(47.4, 23.2), az: .1, pol: .7, dist: 150 };
  let follow = false, settled = true, narrow = false;
  const followBtns = [...el.querySelectorAll("[data-act=follow]")];
  followBtns.forEach(btn => btn.addEventListener("click", () => {
    ride = ride === btn.dataset.ride ? null : btn.dataset.ride;
    follow = !!ride; settled = false;
    followBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ride === ride)));
    el.classList.toggle("following", follow);
    el.dataset.ride = ride || "";
    // up close behind the coach, the flight path in the sky only gets in the way
    arcTube.visible = arcDone.visible = !follow;
    if (follow) { if (playT) { S.stopTweens(); playT = null; } setTime(0); play(); }
    else setTime(h);
    S.request();
  }));
  S.updaters.push(dt => {
    if (settled && !follow) return false;
    const k = opts.reduce() ? 1 : 1 - Math.exp(-dt * 3.2), o = S.orb;
    const onPlane = ride === "air" && plane.visible;
    const goal = !follow ? ovw
      : ride === "bus" ? { target: bus.position, az: bus.rotation.y, pol: .98, dist: narrow ? 46 : 34 }
      : onPlane ? { target: plane.position, az: planeAz + .35, pol: 1.05, dist: narrow ? 34 : 26 }
      : { target: van.visible ? van.position : byId.jed.v, az: .2, pol: .9, dist: narrow ? 46 : 36 };
    S.target.lerp(goal.target, k);
    let daz = goal.az - o.az; daz = Math.atan2(Math.sin(daz), Math.cos(daz));
    o.az += daz * k; o.pol += (goal.pol - o.pol) * k; o.dist += (goal.dist - o.dist) * k;
    if (!follow && Math.abs(o.dist - goal.dist) < .5 && S.target.distanceTo(goal.target) < .3) settled = true;
    return true;
  });
  S.onResize = w => {
    narrow = w < 640;
    ovw.dist = narrow ? 215 : 150; ovw.target = P(narrow ? 46.6 : 47.4, 23.2);
    if (!follow) { S.orb.dist = ovw.dist; S.target.copy(ovw.target); }
    S.camera.fov = narrow ? 40 : 34; S.camera.updateProjectionMatrix();
  };
  S.resize(); setTime(0);
  let started = false;
  new IntersectionObserver(es => { if (!started && es[0].isIntersecting) { started = true; play(); } }, { threshold: .5 }).observe(el);
}

/* ================================================================== RITES
   Tawaf: seven rounds anticlockwise around the Kaaba, starting at the Black Stone corner.
   Sa'i: seven walks between Safa and Marwa, brisk between the green lights. */
function rites(el, opts) {
  const D = JSON.parse(el.querySelector(".x3d-data").textContent);
  const S = makeStage(el, { ...opts, fov: 36, bg: 0xf1ece2 });
  const { scene } = S;
  lights(scene, { sun: [30, 80, 20], size: 60, intensity: 2.0, hemi: 1.3 });
  const $k = k => el.querySelector(`[data-k=${k}]`);
  const btnR = [...el.querySelectorAll("[data-rite]")];
  // ------------- the Mataf
  const tawafG = new Group(); scene.add(tawafG);
  const floor = new Mesh(new CylinderGeometry(22, 22, .4, 72), mat(PAL.marble)); floor.position.y = -.2; floor.receiveShadow = true; tawafG.add(floor);
  const rim = new Mesh(new CylinderGeometry(23.5, 23.5, 1.2, 72, 1, true), mat(PAL.stone2, { side: DoubleSide })); rim.position.y = .4; tawafG.add(rim);
  const kaaba = new Group(); tawafG.add(kaaba); kaaba.rotation.y = .45;
  const kb = new Mesh(new BoxGeometry(4.6, 5.2, 4.0), mat(0x111113)); kb.position.y = 2.6; kb.castShadow = true; kaaba.add(kb);
  const band = new Mesh(new BoxGeometry(4.66, .42, 4.06), mat(PAL.gold)); band.position.y = 4.0; kaaba.add(band);
  const door = new Mesh(new BoxGeometry(.9, 1.8, .06), mat(PAL.gold)); door.position.set(.7, 2.2, 2.02); kaaba.add(door);
  // the Black Stone corner, with the line on the floor that marks where each round starts
  const corner = new Vector3(2.3, 0, 2.0).applyAxisAngle(new Vector3(0, 1, 0), kaaba.rotation.y);
  const stone = new Mesh(new SphereGeometry(.28, 16, 12), mat(0x9a8f80)); stone.position.set(corner.x * 1.02, 1.5, corner.z * 1.02); tawafG.add(stone);
  const startA = Math.atan2(corner.z, corner.x);
  const line = new Mesh(new BoxGeometry(17, .05, .22), mat(0x3a6f4f)); line.position.set(Math.cos(startA) * 11.5, .03, Math.sin(startA) * 11.5); line.rotation.y = -startA; tawafG.add(line);
  // Hijr Ismail: the low semicircular wall
  const hijr = new Mesh(new CylinderGeometry(3.4, 3.4, .9, 40, 1, true, 0, Math.PI), mat(PAL.stone3, { side: DoubleSide }));
  hijr.position.copy(new Vector3(0, .45, -2.0).applyAxisAngle(new Vector3(0, 1, 0), kaaba.rotation.y)); hijr.rotation.y = kaaba.rotation.y + Math.PI / 2; tawafG.add(hijr);
  // Maqam Ibrahim
  const mq = new Group(); mq.position.copy(new Vector3(1.0, 0, 5.4).applyAxisAngle(new Vector3(0, 1, 0), kaaba.rotation.y)); tawafG.add(mq);
  const mqb = new Mesh(new CylinderGeometry(.45, .55, 1.4, 8), mat(PAL.gold)); mqb.position.y = .7; mq.add(mqb);
  const mqd = new Mesh(new SphereGeometry(.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(PAL.gold)); mqd.position.y = 1.4; mq.add(mqd);
  // the crowd, anticlockwise
  const N = 340, crowd = new InstancedMesh(new CylinderGeometry(.16, .16, .7, 5), mat(0xffffff), N);
  const pil = Array.from({ length: N }, (_, i) => ({ r: 5.2 + (i % 17) * .75 + Math.random() * .3, a: Math.random() * Math.PI * 2, v: .1 + Math.random() * .05 }));
  const o3 = new Object3D();
  const placeCrowd = () => { pil.forEach((p, i) => { o3.position.set(Math.cos(p.a) * p.r, .35, Math.sin(p.a) * p.r); o3.updateMatrix(); crowd.setMatrixAt(i, o3.matrix); }); crowd.instanceMatrix.needsUpdate = true; };
  placeCrowd(); tawafG.add(crowd);
  // you: a pilgrim in clay with a ring under the feet
  const you = new Group();
  const yb = new Mesh(new CapsuleGeometry(.28, .7, 4, 10), mat(PAL.clay)); yb.position.y = .65; you.add(yb);
  const yh = new Mesh(new SphereGeometry(.24, 14, 10), mat(0xc89a74)); yh.position.y = 1.45; you.add(yh);
  const ring = new Mesh(new CylinderGeometry(.75, .75, .04, 32), new MeshBasicMaterial({ color: PAL.clay2, transparent: true, opacity: .6 })); ring.position.y = .03; you.add(ring);
  you.traverse(o => { if (o.isMesh) o.castShadow = true; });
  tawafG.add(you);
  const R = 8.4;
  // finished rounds leave a faint trail
  const trails = [];
  const trailM = new MeshBasicMaterial({ color: PAL.clay2, transparent: true, opacity: .55 });
  const lap = i => { const t = new Mesh(new CylinderGeometry(R + .25 + i * .18, R + .25 + i * .18, .03, 96, 1, true), trailM); t.position.y = .05; t.visible = false; tawafG.add(t); return t; };
  for (let i = 0; i < 7; i++) trails.push(lap(i));
  // ------------- the Mas'a, between Safa and Marwa
  const saiG = new Group(); saiG.visible = false; scene.add(saiG);
  const L = 26;
  const gal = new Mesh(new BoxGeometry(L * 2 + 8, .3, 8), mat(PAL.marble)); gal.position.y = -.15; gal.receiveShadow = true; saiG.add(gal);
  const lane = new Mesh(new BoxGeometry(L * 2, .05, 1.1), mat(PAL.stone2)); lane.position.set(0, .03, 0); saiG.add(lane);
  for (let x = -L; x <= L; x += 4) [-4, 4].forEach(z => { const c = new Mesh(new CylinderGeometry(.3, .3, 5, 10), mat(PAL.stone3)); c.position.set(x, 2.5, z); c.castShadow = true; saiG.add(c); });
  const roof = new Mesh(new BoxGeometry(L * 2 + 2, .3, 8.6), mat(PAL.stone3, { transparent: true, opacity: .35 })); roof.position.y = 5.1;
  const hill = (x, n) => { const h = new Mesh(new IcosahedronGeometry(3, 1), mat(0xa7896b, { flatShading: true })); h.scale.set(1.2, .7, 1.1); h.position.set(x, .6, 0); h.castShadow = true; saiG.add(h); return h; };
  hill(-L - 2); hill(L + 2);
  const G1 = -5, G2 = 5;
  const glow = new MeshBasicMaterial({ color: 0x35c47a });
  [G1, G2].forEach(x => [-3.8, 3.8].forEach(z => { const g = new Mesh(new BoxGeometry(.25, 3.4, .25), glow); g.position.set(x, 3.3, z); saiG.add(g); }));
  const gz = new Mesh(new BoxGeometry(G2 - G1, .04, 1.1), new MeshBasicMaterial({ color: 0x35c47a, transparent: true, opacity: .35 })); gz.position.set(0, .07, 0); saiG.add(gz);
  const crowd2 = new InstancedMesh(new CylinderGeometry(.16, .16, .7, 5), mat(0xffffff), 160);
  const p2 = Array.from({ length: 160 }, (_, i) => ({ x: (Math.random() * 2 - 1) * L, z: (i % 2 ? 1 : -1) * (1 + Math.random() * 2.3), d: i % 2 ? 1 : -1 }));
  const place2 = () => { p2.forEach((p, i) => { o3.position.set(p.x, .35, p.z); o3.updateMatrix(); crowd2.setMatrixAt(i, o3.matrix); }); crowd2.instanceMatrix.needsUpdate = true; };
  place2(); saiG.add(crowd2);
  // ------------- labels
  const lab = (t, p, c, g) => { const l = S.label(t, p, c); l.group = g; return l; };
  const Ls = [
    lab(D.s.kaaba, new Vector3(0, 6.6, 0), "x3d-label--place", "tawaf"),
    lab(D.s.stone, new Vector3(stone.position.x, 2.6, stone.position.z), "x3d-label--holy x3d-label--sm", "tawaf"),
    lab(D.s.maqam, new Vector3(mq.position.x, 2.4, mq.position.z), "x3d-label--sm", "tawaf"),
    lab(D.s.hijr, new Vector3(hijr.position.x * 1.9, 1.5, hijr.position.z * 1.9), "x3d-label--sm", "tawaf"),
    lab(D.s.safa, new Vector3(-L - 2, 3.4, 0), "x3d-label--place", "sai"),
    lab(D.s.marwa, new Vector3(L + 2, 3.4, 0), "x3d-label--place", "sai"),
    lab(D.s.green, new Vector3(0, 5.8, 0), "x3d-label--holy x3d-label--sm", "sai"),
  ];
  // ------------- state
  let rite = "tawaf", done = 0, k = 0, running = 0, playAll = false;
  const dots = $k("dots");
  const hud = () => {
    $k("round").textContent = done || running ? (rite === "sai" ? D.s.walk : D.s.round).replace("{n}", Math.min(7, done + (running ? 1 : 0))) : D.s.ready;
    if (done >= 7) $k("round").textContent = D.s.complete;
    const tips = rite === "tawaf" ? D.tawaf : D.sai;
    $k("say").textContent = tips[Math.min(tips.length - 1, done)];
    if (dots) [...dots.children].forEach((d, i) => d.className = i < done ? "on" : i === done && running ? "go" : "");
    el.querySelector("[data-act=step]").disabled = done >= 7;
  };
  const posTawaf = (a) => you.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
  const posSai = (round, t) => {
    const from = round % 2 === 0 ? -L : L, to = -from;
    you.position.set(from + (to - from) * t, 0, round % 2 === 0 ? -.3 : .3);
  };
  const reset = () => {
    done = 0; k = 0; running = 0; playAll = false;
    trails.forEach(t => t.visible = false);
    if (rite === "tawaf") posTawaf(startA); else posSai(0, 0);
    hud(); S.request();
  };
  const setView = (instant) => {
    const o = S.orb;
    const goal = rite === "tawaf" ? { x: 0, y: 0, z: 0, az: .5, pol: .82, dist: narrow ? 40 : 30 } : { x: -L * .6, y: 0, z: 0, az: .35, pol: .85, dist: narrow ? 46 : 34 };
    if (instant) { S.target.set(goal.x, goal.y, goal.z); o.az = goal.az; o.pol = goal.pol; o.dist = goal.dist; S.request(); }
    else S.fly(goal, 1.4);
  };
  let narrow = false;
  // the green stretch: men walk briskly there
  const speedSai = t => { const x = Math.abs(-L + 2 * L * t); return x < G2 ? 2.2 : 1; };
  S.updaters.push(dt => {
    let busy = false;
    if (!opts.reduce() && S.visible) {
      if (rite === "tawaf") { pil.forEach(p => { p.a -= p.v * dt / (p.r / 5); }); placeCrowd(); }
      else { p2.forEach(p => { p.x += p.d * dt * 1.6; if (p.x > L) p.x = -L; if (p.x < -L) p.x = L; }); place2(); }
      busy = true;
    }
    if (rite === "sai" && !S.drag && !S.tweens.length) {
      // keep the walker in frame along the 450 m gallery
      const gx = clamp(you.position.x * .75, -L * .6, L * .6);
      if (Math.abs(S.target.x - gx) > .05) { S.target.x += (gx - S.target.x) * (opts.reduce() ? 1 : 1 - Math.exp(-dt * 2.5)); busy = true; }
    }
    if (running) {
      const step = opts.reduce() ? 1 : dt;
      if (rite === "tawaf") {
        k = Math.min(1, k + step / 4.2);
        const a = startA - k * Math.PI * 2;
        posTawaf(a); you.rotation.y = -a;
      } else {
        k = Math.min(1, k + step * speedSai(done % 2 === 0 ? k : 1 - k) / 5.5);
        posSai(done, k); you.rotation.y = done % 2 === 0 ? Math.PI / 2 : -Math.PI / 2;
      }
      if (k >= 1) {
        if (rite === "tawaf") trails[done].visible = true;
        done++; k = 0; running = 0; hud();
        if (playAll && done < 7) running = 1;
      }
      busy = true;
    }
    return busy;
  });
  const step = () => { if (done >= 7 || running) return; running = 1; k = 0; hud(); S.request(); };
  el.querySelector("[data-act=step]").addEventListener("click", () => { playAll = false; step(); });
  el.querySelector("[data-act=play]").addEventListener("click", () => { if (done >= 7) reset(); playAll = true; step(); });
  el.querySelector("[data-act=reset]").addEventListener("click", reset);
  const setRite = r => {
    rite = r; pressed(btnR, btnR.find(b => b.dataset.rite === r));
    tawafG.visible = r === "tawaf"; saiG.visible = r === "sai"; (r === "sai" ? saiG : tawafG).add(you); you.scale.setScalar(r === "sai" ? 1.7 : 1);
    Ls.forEach(l => l.show = l.group === r);
    el.classList.toggle("is-sai", r === "sai");
    el.querySelectorAll("[data-for]").forEach(n => n.hidden = n.dataset.for !== r);
    reset(); setView();
  };
  btnR.forEach(b => b.addEventListener("click", () => setRite(b.dataset.rite)));
  S.onResize = w => { const was = narrow; narrow = w < 640; if (was !== narrow) setView(true); };
  S.resize();
  rite = "tawaf"; pressed(btnR, btnR[0]); Ls.forEach(l => l.show = l.group === "tawaf");
  reset(); setView(true);
}

/* ================================================================== FLEET
   Four vehicles on a forecourt. Pick one: the roof lifts and your group takes its seats. */
function fleet(el, opts) {
  const D = JSON.parse(el.querySelector(".x3d-data").textContent);
  const S = makeStage(el, { ...opts, fov: 34, bg: 0xece6db });
  const { scene } = S;
  lights(scene, { sun: [-20, 60, 30], size: 30, intensity: 2.1, hemi: 1.25 });
  const ground = new Mesh(new PlaneGeometry(200, 200), mat(0xe4dbcb)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  for (let i = -2; i <= 2; i++) { const l = new Mesh(new PlaneGeometry(.12, 7), mat(0xffffff)); l.rotation.x = -Math.PI / 2; l.position.set(i * 4.6, .01, 0); scene.add(l); }
  const btns = [...el.querySelectorAll("[data-veh]")];
  const V = {};
  const wheelG = new CylinderGeometry(.36, .36, .26, 18), wheelM = mat(0x222222), hubM = mat(0xbfbfbf);
  const seatM = mat(0x6b4f3f), vipSeat = mat(0x2b2b2b);
  const build = (v, i) => {
    const g = new Group(); g.position.x = (i - 1.5) * 4.6; scene.add(g);
    const len = v.len, wid = 1.9, hb = v.h;
    const body = new Mesh(new BoxGeometry(wid, .7, len), mat(v.color)); body.position.y = .75; g.add(body);
    // walls: four thin sides so the cabin can open from above
    const wallM = mat(v.color), roofM = mat(v.color, { transparent: true }), glassM = mat(0x33475f, { transparent: true, opacity: .55 });
    const cabinH = hb - 1.1;
    const side = (x) => { const w = new Mesh(new BoxGeometry(.08, cabinH, len * v.cab), glassM); w.position.set(x, 1.1 + cabinH / 2, v.off); g.add(w); };
    side(-wid / 2 + .04); side(wid / 2 - .04);
    const fr = new Mesh(new BoxGeometry(wid, cabinH, .08), glassM); fr.position.set(0, 1.1 + cabinH / 2, v.off + len * v.cab / 2); g.add(fr);
    const bk = new Mesh(new BoxGeometry(wid, cabinH, .08), wallM); bk.position.set(0, 1.1 + cabinH / 2, v.off - len * v.cab / 2); g.add(bk);
    const roof = new Mesh(new BoxGeometry(wid + .04, .1, len * v.cab + .1), roofM); roof.position.set(0, 1.1 + cabinH + .05, v.off); roof.castShadow = true; g.add(roof);
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz]) => {
      const w = new Mesh(wheelG, wheelM); w.rotation.z = Math.PI / 2; w.position.set(sx * (wid / 2), .36, sz * (len / 2 - .7)); g.add(w);
      const hcap = new Mesh(new CylinderGeometry(.16, .16, .28, 12), hubM); hcap.rotation.z = Math.PI / 2; hcap.position.copy(w.position); g.add(hcap);
    });
    const lightM = new MeshBasicMaterial({ color: 0xfff2c8 });
    [-.65, .65].forEach(x => { const hl = new Mesh(new BoxGeometry(.35, .14, .05), lightM); hl.position.set(x, .9, len / 2 + .01); g.add(hl); });
    // seats in rows: driver first, then passengers
    const seats = [], people = [];
    const rows = v.rows; // array of seats per row
    const z0 = v.off + len * v.cab / 2 - .55, dz = (len * v.cab - .8) / rows.length;
    rows.forEach((n, r) => {
      for (let c = 0; c < n; c++) {
        const x = n === 1 ? -.45 : (c - (n - 1) / 2) * (1.5 / Math.max(1, n - 1)) * (n > 2 ? 1 : .6);
        const s = new Mesh(new BoxGeometry(.42, .5, .42), v.vip ? vipSeat : seatM); s.position.set(x, 1.3, z0 - r * dz); g.add(s);
        const back = new Mesh(new BoxGeometry(.42, .55, .1), s.material); back.position.set(x, 1.6, z0 - r * dz - .2); g.add(back);
        if (r === 0 && c === 0) { const wheel = new Mesh(new CylinderGeometry(.18, .18, .04, 16), mat(0x222222)); wheel.rotation.x = 1.1; wheel.position.set(x, 1.75, z0 + .35); g.add(wheel); continue; }
        const p = new Group();
        const t = new Mesh(new CapsuleGeometry(.14, .26, 4, 8), mat([0xf7f5f0, 0x2f3e55, 0xf4f1ea, 0x6b4f3f][(seats.length) % 4])); t.position.y = 1.78; p.add(t);
        const hd = new Mesh(new SphereGeometry(.12, 12, 10), mat([0xc89a74, 0xb07a55, 0xd8ab85, 0x8a5a3c][seats.length % 4])); hd.position.y = 2.08; p.add(hd);
        p.position.set(x, 0, z0 - r * dz); p.scale.setScalar(.001); p.visible = false; g.add(p);
        seats.push(s); people.push(p);
      }
    });
    // driver
    const drv = new Group();
    const dt_ = new Mesh(new CapsuleGeometry(.14, .26, 4, 8), mat(0x1d3557)); dt_.position.y = 1.78; drv.add(dt_);
    const dh = new Mesh(new SphereGeometry(.12, 12, 10), mat(0xb07a55)); dh.position.y = 2.08; drv.add(dh);
    drv.position.set(rows[0] === 1 ? -.45 : (0 - (rows[0] - 1) / 2) * (1.5 / Math.max(1, rows[0] - 1)) * (rows[0] > 2 ? 1 : .6), 0, z0); g.add(drv);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    V[v.id] = { g, roof, people, v, lift: 0 };
    S.label(v.name, new Vector3(g.position.x, hb + 1.2, 0), "x3d-label--sm");
  };
  D.vehicles.forEach(build);
  let cur = D.start, n = D.group;
  const $k = k => el.querySelector(`[data-k=${k}]`);
  const route = el.querySelector("[data-route]");
  const hud = () => {
    const v = D.vehicles.find(x => x.id === cur);
    const price = D.rates[route.value][D.vehicles.indexOf(v)];
    const fits = n <= v.max;
    $k("price").textContent = "SAR " + nf.format(price);
    $k("per").textContent = fits ? "SAR " + nf.format(Math.ceil(price / n)) + " " + D.s.each : D.s.too_many.replace("{m}", v.max);
    $k("seats").textContent = Math.min(n, v.max) + " / " + v.max;
    $k("n").textContent = n;
    el.classList.toggle("is-over", !fits);
    const msg = D.s.msg.replace("{v}", v.name).replace("{r}", route.selectedOptions[0].text).replace("{n}", n);
    el.querySelector("[data-act=book]").href = "https://wa.me/" + D.wa + "?text=" + encodeURIComponent(msg);
  };
  const pick = id => {
    cur = id; pressed(btns, btns.find(b => b.dataset.veh === id));
    const g = V[id].g;
    S.fly({ x: g.position.x, y: 1, z: 0, az: .6, pol: .62, dist: narrow ? 13 : 10 }, 1.3);
    Object.values(V).forEach(o => o.want = o === V[id] ? 1 : 0);
    hud(); S.request();
  };
  S.updaters.push(dt => {
    let busy = false;
    const step = opts.reduce() ? 1 : 1 - Math.exp(-dt * 6);
    Object.values(V).forEach(o => {
      const w = o.want || 0;
      if (Math.abs(o.lift - w) > .002) { o.lift += (w - o.lift) * step; busy = true; } else o.lift = w;
      o.roof.position.y = o.v.h + .05 + o.lift * 1.1;
      o.roof.material.opacity = 1 - o.lift * .85; o.roof.position.z = o.v.off - o.lift * .8;
      o.people.forEach((p, i) => {
        const show = w && i < n;
        const s = p.scale.x, goal = show ? 1 : .001;
        if (Math.abs(s - goal) > .01) { p.scale.setScalar(s + (goal - s) * Math.min(1, step * (1.2 - i * .05))); busy = true; } else p.scale.setScalar(goal);
        p.visible = p.scale.x > .01;
      });
    });
    return busy;
  });
  btns.forEach(b => b.addEventListener("click", () => pick(b.dataset.veh)));
  el.querySelectorAll("[data-step]").forEach(b => b.addEventListener("click", () => { n = clamp(n + +b.dataset.step, 1, 14); hud(); S.request(); }));
  route.addEventListener("change", hud);
  let narrow = false;
  S.onResize = w => { narrow = w < 640; };
  S.resize();
  S.target.set(0, 1, 0); Object.assign(S.orb, { az: .55, pol: .9, dist: 30 });
  S.onResize = w => { const was = narrow; narrow = w < 640; if (was !== narrow && !cur) S.orb.dist = narrow ? 40 : 30; };
  S.resize();
  new IntersectionObserver(es => { if (es[0].isIntersecting && !el.dataset.picked) { el.dataset.picked = 1; setTimeout(() => pick(cur), 500); } }, { threshold: .5 }).observe(el);
  hud();
}

window.Deafa3D = {
  mount(spots, opts) {
    const kinds = { drone, room, route, rites, fleet };
    // build each scene only when it comes near the screen, so the page never builds three worlds at once
    const build = el => {
      if (el.dataset.built) return; el.dataset.built = "1";
      try { kinds[el.dataset["3d"]](el, opts); el.classList.add("is-3d"); }
      catch (e) { console.error(e); el.classList.add("no-gl"); }
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); build(e.target); } }), { rootMargin: "600px 0px" });
    spots.forEach(el => io.observe(el));
  }
};
