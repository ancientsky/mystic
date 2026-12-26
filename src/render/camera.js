// Camera rig: damped orbit with inertia, auto-rotate, eased flyTo, cinematic shot sequencer (spline, cuts, orbit,
// dolly-zoom), handheld drift and impact shake. The rig works in a pluggable "space":
//   • globe space   — pose.lat/lon = point at screen centre, dist = distance from the globe centre (radius 1)
//   • theatre space — pose.lat/lon = point on the tactical table, dist = distance from that point (see theater.js)
// Pose = { lat, lon, dist, tilt (deg, 0 = straight down), heading (deg, compass bearing at the top of the screen),
//          roll (deg), fov (deg, vertical), dof (0..1 tilt-shift amount, consumed by the post chain) }.
import { Vector3 } from '../../vendor/three.bundle.js';
import { latLonToVec3, vec3ToLatLon, slerpUnit, clamp, damp, angDiff, wrapLon, easeFn, catmull, smoothstep, DEG, RAD } from './geo.js';

export const CAM = { minDist: 1.16, maxDist: 7.5, baseFov: 36, defaultDist: 2.6, maxLat: 85 };

const _s = new Vector3(), _n = new Vector3(), _e = new Vector3(), _u = new Vector3(), _a = new Vector3(), _b = new Vector3();
const _hit = new Vector3();
const _ll = { lat: 0, lon: 0 };
const KEYS = ['lat', 'lon', 'dist', 'tilt', 'heading', 'roll', 'fov', 'dof', 'focus'];
const clonePose = (p) => ({ lat: p.lat, lon: p.lon, dist: p.dist, tilt: p.tilt, heading: p.heading, roll: p.roll, fov: p.fov, dof: p.dof, focus: p.focus ?? 0.5 });
const num = (v, d) => (typeof v === 'number' && v === v ? v : d);

/** The orbital space around the unit globe. */
export function createGlobeSpace() {
  return {
    name: 'globe', wrapLon: true, sphere: true, surface: 1, baseFov: CAM.baseFov, userTilt: false,
    limits: { minDist: CAM.minDist, maxDist: CAM.maxDist, minLat: -CAM.maxLat, maxLat: CAM.maxLat, hardMinDist: 1.02, hardMaxDist: 40 },
    defaultPose: { lat: 18, lon: 20, dist: CAM.defaultDist, tilt: 0, heading: 0, roll: 0, fov: CAM.baseFov, dof: 0, focus: 0.5 },
    poleGuard: true,
    /** Wide shots never centre on high latitudes: an empty polar cap is dead frame. Returns the framed latitude. */
    frameLat(lat, dist) {
      if (!this.poleGuard) return lat;
      const m = 85 - 53 * smoothstep(2.0, 3.3, dist);
      const a = Math.abs(lat);
      if (a <= m - 8) return lat;
      const over = a - (m - 8);                          // soft knee: asymptotically approaches m
      return Math.sign(lat) * (m - 8 + 8 * (1 - Math.exp(-over / 8)));
    },
    autoTilt: (dist) => 30 * (1 - smoothstep(1.3, 3.0, dist)),            // closer = lower: the horizon and the limb come into frame
    place(p, camera) {
      latLonToVec3(this.frameLat(p.lat, p.dist), p.lon, 1, _s);
      _n.set(0, 1, 0).addScaledVector(_s, -_s.y);
      if (_n.lengthSq() < 1e-8) _n.set(-1, 0, 0); _n.normalize();
      if (p.heading) { _e.crossVectors(_n, _s); const h = p.heading * DEG; _u.copy(_n).multiplyScalar(Math.cos(h)).addScaledVector(_e, Math.sin(h)); } else _u.copy(_n);
      const t = p.tilt * DEG, h = p.dist - 1;
      camera.position.copy(_s).addScaledVector(_s, h * Math.cos(t)).addScaledVector(_u, -h * Math.sin(t));
      camera.up.copy(_u);
      camera.lookAt(_s);
      const d = camera.position.length();
      camera.near = clamp((d - 1) * 0.12, 0.008, 0.6);
      camera.far = d + 80;
    },
    raycast(o, d, out) {
      const b = o.dot(d), c = o.lengthSq() - 1, disc = b * b - c;
      if (disc < 0) return false;
      const t = -b - Math.sqrt(disc);
      if (t <= 0) return false;
      _hit.copy(o).addScaledVector(d, t);                 // (o and d may alias the module temporaries)
      vec3ToLatLon(_hit, out);
      return true;
    },
    degPerPx: (p, viewH) => Math.max(0.004, (p.dist - 1) * 2 * Math.tan(p.fov * DEG / 2) / viewH * RAD),
    lonScale: (p) => 1 / Math.max(0.25, Math.cos(p.lat * DEG)),
  };
}

export function createCameraRig(firstCamera, canvas, hooks = {}, initialSpace = createGlobeSpace()) {
  let space = initialSpace, camera = firstCamera;
  let pose = clonePose(space.defaultPose);
  let goal = { lat: pose.lat, lon: pose.lon, dist: pose.dist, tilt: pose.tilt, heading: pose.heading };
  const saved = new Map();          // space.name → { pose, goal, hold }
  const live = clonePose(pose);     // pose actually applied this frame (with handheld / shake offsets)
  const shift = { x: 0, y: 0, gx: 0, gy: 0, zoom: 1, gzoom: 1 };
  let safe = null;                 // { l, r, t, b, ax, ay, fit } or null
  let mode = 'user';             // 'user' | 'fly' | 'shots'
  let interactive = true, autoRotate = false, hold = false;
  let vLon = 0, vLat = 0, idle = 10, rotRamp = 0;
  let viewW = 1, viewH = 1;
  let fly = null, seq = null;
  let moved = true, clock = 0;
  let handheld = 0, shakeAmp = 0, shakeT = 0, shakeDur = 1, shakeX = 0, shakeY = 0;

  const L = () => space.limits;
  const clampLat = (v) => clamp(v, L().minLat, L().maxLat);
  const clampLon = (v) => (L().minLon !== undefined ? clamp(v, L().minLon, L().maxLon) : v);
  const lonDiff = (a, b) => (space.wrapLon ? angDiff(a, b) : b - a);

  // ---------- transform ----------
  function apply() {
    for (const k of KEYS) live[k] = pose[k];
    let sx = shift.x, sy = shift.y;
    if (handheld > 0) {                           // slow, organic operator drift (sum of incommensurate sines)
      const t = clock, k = handheld * space.degPerPx(pose, viewH);
      live.lat += (Math.sin(t * 0.53) + 0.6 * Math.sin(t * 1.17 + 1.3)) * 2.6 * k;
      live.lon += (Math.sin(t * 0.41 + 2.1) + 0.6 * Math.sin(t * 0.97 + 0.4)) * 2.6 * k * space.lonScale(pose);
      live.roll += (Math.sin(t * 0.37 + 0.7) + 0.5 * Math.sin(t * 0.83)) * 0.22 * handheld;
      live.tilt += Math.sin(t * 0.29 + 4.0) * 0.25 * handheld;
      live.dist *= 1 + 0.0035 * Math.sin(t * 0.33 + 1.1) * handheld;        // breathing
    }
    if (shakeAmp > 0) { live.roll += shakeX * 1.2; sx += shakeX * 0.012; sy += shakeY * 0.012; }
    space.place(live, camera);
    if (live.roll) camera.rotateZ(live.roll * DEG);
    camera.fov = live.fov;
    camera.updateProjectionMatrix();
    if (sx || sy || shift.zoom !== 1) {     // shift / shrink the picture (HUD framing, shake) without distortion
      const e = camera.projectionMatrix.elements;
      e[0] *= shift.zoom; e[5] *= shift.zoom;
      e[8] -= sx * 2; e[9] -= sy * 2;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    camera.updateMatrixWorld(true);
  }

  function settleGoal() { goal.lat = pose.lat; goal.lon = pose.lon; goal.dist = pose.dist; goal.tilt = pose.tilt; goal.heading = pose.heading; vLon = vLat = 0; }
  const defTilt = (dist) => (space.autoTilt ? space.autoTilt(dist) : space.defaultPose.tilt);

  // ---------- fly ----------
  function finishFly(completed) {
    if (!fly) return;
    const f = fly; fly = null; mode = 'user'; settleGoal();
    f.resolve(completed);
  }
  function flyTo({ lat, lon, distance, seconds = 1.8, ease, tilt, heading, roll, fov, dof, focus } = {}) {
    stopShots(); finishFly(false);
    const to = clonePose(pose);
    if (typeof lat === 'number') to.lat = clamp(lat, Math.max(-89, L().minLat - 4), Math.min(89, L().maxLat + 4));
    if (typeof lon === 'number') to.lon = space.wrapLon ? wrapLon(lon) : lon;
    if (typeof distance === 'number') to.dist = clamp(distance, L().minDist, L().maxDist * 2);
    to.tilt = num(tilt, space.userTilt ? pose.tilt : defTilt(to.dist));
    to.heading = pose.heading + angDiff(pose.heading, num(heading, space.userTilt ? pose.heading : 0));
    to.roll = num(roll, 0); to.fov = num(fov, space.baseFov); to.dof = num(dof, 0); to.focus = num(focus, 0.5);
    hold = [tilt, heading, roll, fov, dof].some(v => typeof v === 'number');
    return new Promise((resolve) => {
      if (!(seconds > 0)) { Object.assign(pose, to); settleGoal(); moved = true; resolve(true); return; }
      const f = { from: clonePose(pose), to, t: 0, seconds, ease: easeFn(ease, 'inOutCubic'), hop: 0, resolve, a: null, b: null };
      if (space.sphere) {
        f.a = latLonToVec3(pose.lat, pose.lon, 1, new Vector3()); f.b = latLonToVec3(to.lat, to.lon, 1, new Vector3());
        const ang = Math.acos(clamp(f.a.dot(f.b), -1, 1));
        f.hop = Math.max(0, Math.min(1.4, ang * 0.55) - Math.max(0, (Math.max(pose.dist, to.dist) - 2.2) * 0.6));
      } else {
        const span = Math.hypot(to.lat - pose.lat, (to.lon - pose.lon) * 0.9);
        f.hop = Math.min(1.2, span * 0.35) * Math.max(0, 1 - Math.max(pose.dist, to.dist) / (L().maxDist * 0.7));
      }
      fly = f; mode = 'fly';
    });
  }
  function stepFly(dt) {
    const f = fly;
    f.t = Math.min(1, f.t + dt / f.seconds);
    const e = f.ease(f.t);
    if (f.a) { slerpUnit(f.a, f.b, e, _a); vec3ToLatLon(_a, _ll); pose.lat = _ll.lat; pose.lon = _ll.lon; }
    else { pose.lat = f.from.lat + (f.to.lat - f.from.lat) * e; pose.lon = f.from.lon + (f.to.lon - f.from.lon) * e; }
    pose.dist = Math.exp(Math.log(f.from.dist) + (Math.log(f.to.dist) - Math.log(f.from.dist)) * e) + f.hop * Math.sin(Math.PI * e) ** 2;
    for (const k of ['tilt', 'heading', 'roll', 'fov', 'dof', 'focus']) pose[k] = f.from[k] + (f.to[k] - f.from[k]) * e;
    if (f.t >= 1) finishFly(true);
  }

  // ---------- shots ----------
  function shotPose(shot, base) {
    const l = L();
    return {
      lat: clamp(num(shot.lat, base.lat), -89, 89),
      lon: num(shot.lon, base.lon),
      dist: clamp(num(shot.distance, num(shot.dist, base.dist)), l.hardMinDist, l.hardMaxDist),
      tilt: num(shot.tilt, space.userTilt ? base.tilt : 0),
      heading: num(shot.heading, space.userTilt ? base.heading : 0),
      roll: num(shot.roll, 0),
      fov: num(shot.fov, space.baseFov),
      dof: num(shot.dof, 0),
      focus: num(shot.focus, 0.5),
    };
  }
  function startSegment(i) {
    const s = seq, shot = s.shots[i];
    const cut = !!shot.from;
    if (cut) Object.assign(pose, shotPose({ ...shot, ...shot.from }, pose));
    const prevStart = (!cut && s.p1) ? s.p1 : null;
    s.p1 = clonePose(pose);
    s.p2 = shotPose(shot, s.p1);
    s.p2.lon = s.p1.lon + lonDiff(s.p1.lon, s.p2.lon);
    s.p2.heading = s.p1.heading + angDiff(s.p1.heading, s.p2.heading);
    s.dolly = null;
    if (typeof shot.dollyZoom === 'number') {          // Hitchcock zoom: subject size stays constant while fov changes
      const R = space.surface;
      s.p2.fov = clamp(shot.dollyZoom, 5, 100);
      s.dolly = { R, k: (s.p1.dist - R) * Math.tan(s.p1.fov * DEG / 2) };
      s.p2.dist = R + s.dolly.k / Math.tan(s.p2.fov * DEG / 2);
    }
    const next = s.shots[i + 1];
    s.p3 = (next && !next.from && typeof next.dollyZoom !== 'number' && !s.dolly) ? shotPose(next, s.p2) : s.p2;
    if (s.p3 !== s.p2) { s.p3.lon = s.p2.lon + lonDiff(s.p2.lon, s.p3.lon); s.p3.heading = s.p2.heading + angDiff(s.p2.heading, s.p3.heading); }
    s.p0 = (prevStart && !s.dolly) ? prevStart : s.p1;
    if (s.p0 !== s.p1) { s.p0.lon = s.p1.lon + lonDiff(s.p1.lon, s.p0.lon); s.p0.heading = s.p1.heading + angDiff(s.p1.heading, s.p0.heading); }
    s.i = i; s.t = 0; s.elapsed = 0;
    s.seconds = Math.max(0.001, +shot.seconds || 3);
    const first = cut || i === 0, last = s.p3 === s.p2;
    s.ease = shot.ease ? easeFn(shot.ease, 'inOutSine') : easeFn(first && last ? 'inOutSine' : first ? 'inSine' : last ? 'outSine' : 'linear');
    s.orbit = +shot.orbit || 0;
    if (typeof shot.shake === 'number') shake(shot.shake, Math.min(s.seconds, 1.2));
  }
  function playShots(shots, { loop = false } = {}) {
    stopShots(); finishFly(false);
    if (!Array.isArray(shots) || shots.length === 0) return Promise.resolve(true);
    return new Promise((resolve) => {
      seq = { shots: shots.slice(), loop, resolve, p0: null, p1: null, p2: null, p3: null, i: 0, t: 0 };
      mode = 'shots'; hold = true;
      startSegment(0);
    });
  }
  function stopShots(completed = false) {
    if (!seq) return;
    const s = seq; seq = null; mode = 'user'; settleGoal();
    s.resolve(completed);
  }
  function stepShots(dt) {
    const s = seq;
    s.elapsed = Math.min(s.seconds, s.elapsed + dt);
    s.t = s.elapsed / s.seconds;
    const u = s.ease(s.t);
    const { p0, p1, p2, p3 } = s;
    pose.lat = clamp(catmull(p0.lat, p1.lat, p2.lat, p3.lat, u), -89, 89);
    pose.lon = catmull(p0.lon, p1.lon, p2.lon, p3.lon, u) + (space.sphere ? s.orbit * s.elapsed : 0);
    pose.heading = catmull(p0.heading, p1.heading, p2.heading, p3.heading, u) + (space.sphere ? 0 : s.orbit * s.elapsed);
    pose.tilt = catmull(p0.tilt, p1.tilt, p2.tilt, p3.tilt, u);
    pose.roll = catmull(p0.roll, p1.roll, p2.roll, p3.roll, u);
    pose.fov = clamp(catmull(p0.fov, p1.fov, p2.fov, p3.fov, u), 5, 100);
    pose.dof = clamp(catmull(p0.dof, p1.dof, p2.dof, p3.dof, u), 0, 1);
    pose.focus = clamp(catmull(p0.focus, p1.focus, p2.focus, p3.focus, u), 0, 1);
    if (s.dolly) pose.dist = s.dolly.R + s.dolly.k / Math.tan(pose.fov * DEG / 2);
    else pose.dist = Math.max(L().hardMinDist, Math.exp(catmull(Math.log(p0.dist), Math.log(p1.dist), Math.log(p2.dist), Math.log(p3.dist), u)));
    if (s.t >= 1) {
      if (s.i + 1 < s.shots.length) startSegment(s.i + 1);
      else if (s.loop) { s.p1 = null; startSegment(0); }
      else { if (space.wrapLon) pose.lon = wrapLon(pose.lon); stopShots(true); }
    }
  }

  // ---------- user orbit ----------
  function stepUser(dt) {
    idle += dt;
    if (!drag.active) {
      if (Math.abs(vLon) > 0.01 || Math.abs(vLat) > 0.01) {
        goal.lon = clampLon(goal.lon + vLon * dt); goal.lat = clampLat(goal.lat + vLat * dt);
        const k = Math.exp(-3.2 * dt); vLon *= k; vLat *= k;
      }
      const want = autoRotate && idle > 3.5 ? 1 : 0;
      rotRamp += (want - rotRamp) * damp(0.9, dt);
      if (rotRamp > 0.001) { if (space.sphere) goal.lon += 2.2 * rotRamp * dt; else goal.heading += 2.6 * rotRamp * dt; }
    } else rotRamp = 0;
    const k = damp(11, dt);
    pose.lat += (goal.lat - pose.lat) * k;
    pose.lon += lonDiff(pose.lon, goal.lon) * k;
    pose.dist = Math.exp(Math.log(pose.dist) + (Math.log(goal.dist) - Math.log(pose.dist)) * damp(7, dt));
    if (space.userTilt) {
      const kt = damp(9, dt);
      pose.tilt += (goal.tilt - pose.tilt) * kt;
      pose.heading += (goal.heading - pose.heading) * kt;
      if (!hold) { const kr = damp(3.5, dt); pose.roll += (0 - pose.roll) * kr; pose.fov += (space.baseFov - pose.fov) * kr; pose.dof += (0 - pose.dof) * kr; pose.focus += (0.5 - pose.focus) * kr; }
    } else if (!hold) {
      const kt = damp(3.5, dt);
      pose.tilt += (defTilt(pose.dist) - pose.tilt) * kt;
      pose.heading += angDiff(pose.heading, 0) * kt;
      pose.roll += (0 - pose.roll) * kt;
      pose.fov += (space.baseFov - pose.fov) * kt;
      pose.dof += (0 - pose.dof) * kt; pose.focus += (0.5 - pose.focus) * kt;
    }
    if (space.wrapLon && Math.abs(pose.lon) > 720) { const w = wrapLon(pose.lon); goal.lon += w - pose.lon; pose.lon = w; }
  }

  const prev = clonePose(pose);
  function update(dt) {
    for (const k of KEYS) prev[k] = pose[k];
    const sx = shift.x, sy = shift.y, sz = shift.zoom;
    clock += dt;
    if (mode === 'fly' && fly) stepFly(dt);
    else if (mode === 'shots' && seq) stepShots(dt);
    else stepUser(dt);
    const ks = damp(4, dt);
    if (safe) {
      // keep the subject inside the area the UI leaves free; shrink the picture only if the globe would not fit
      const fw = Math.max(0.2, 1 - safe.l - safe.r), fh = Math.max(0.2, 1 - safe.t - safe.b);
      shift.gx = (safe.l - safe.r) / 2 + (safe.ax - 0.5) * fw; shift.gy = (safe.b - safe.t) / 2 + (0.5 - safe.ay) * fh;
      let z = 1;
      if (safe.fit && space.sphere) {
        const rh = Math.tan(Math.asin(Math.min(0.999, 1 / pose.dist))) / Math.tan(pose.fov * DEG / 2) / 2;   // globe radius / viewport height
        // the globe may bleed off the open edges of the frame, but its limb should not run deep under the panel
        const room = Math.min(fh * 0.8, fw * (viewW / viewH) * 0.62);
        if (rh < 0.7) z = clamp(room / rh, 0.6, 1);
      }
      shift.gzoom = z;
    }
    shift.zoom += (shift.gzoom - shift.zoom) * ks; if (Math.abs(shift.gzoom - shift.zoom) < 1e-4) shift.zoom = shift.gzoom;
    shift.x += (shift.gx - shift.x) * ks; shift.y += (shift.gy - shift.y) * ks;
    if (Math.abs(shift.gx - shift.x) < 1e-4) shift.x = shift.gx;
    if (Math.abs(shift.gy - shift.y) < 1e-4) shift.y = shift.gy;
    if (shakeAmp > 0) {
      shakeT += dt;
      const env = Math.max(0, 1 - shakeT / shakeDur);
      if (env <= 0) { shakeAmp = 0; shakeX = shakeY = 0; }
      else {
        const a = shakeAmp * env * env, t = clock;
        shakeX = a * (Math.sin(t * 47.0) * 0.6 + Math.sin(t * 31.3 + 1.7) * 0.4);
        shakeY = a * (Math.sin(t * 53.1 + 0.6) * 0.6 + Math.sin(t * 28.9 + 2.9) * 0.4);
      }
    }
    apply();
    moved = sx !== shift.x || sy !== shift.y || sz !== shift.zoom || handheld > 0 || shakeAmp > 0;
    if (!moved) for (const k of KEYS) if (prev[k] !== pose[k]) { moved = true; break; }
    return moved;
  }
  function shake(amount = 0.5, seconds = 0.6) { shakeAmp = clamp(+amount || 0, 0, 3); shakeDur = Math.max(0.05, +seconds || 0.6); shakeT = 0; }

  // ---------- picking ----------
  /** Ray-casts canvas CSS pixel (x, y) into the current space. Writes lat/lon into out; returns false on a miss. */
  function raycast(x, y, out) {
    _a.set((x / viewW) * 2 - 1, -(y / viewH) * 2 + 1, 0.5).unproject(camera);
    _b.copy(camera.position);
    _a.sub(_b).normalize();
    return space.raycast(_b, _a, out);
  }

  // ---------- input ----------
  const drag = { active: false, id: -1, x: 0, y: 0, t0: 0, travelled: 0, lastT: 0, rotate: false };
  const pointers = new Map();
  let pinchDist = 0;
  const pointer = { x: 0, y: 0, inside: false, down: false };
  const local = (e) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  function userTook() {
    idle = 0; hold = false;
    if (mode === 'fly') finishFly(false);
    if (mode === 'shots') stopShots(false);
  }

  function onDown(e) {
    if (!interactive) return;
    const rotate = space.userTilt && (e.button === 2 || e.shiftKey || e.ctrlKey);
    if (e.pointerType === 'mouse' && e.button !== 0 && !rotate) return;
    local(e);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (pointers.size === 1) {
      userTook();
      drag.active = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.rotate = rotate;
      drag.t0 = performance.now(); drag.lastT = drag.t0; drag.travelled = 0; vLon = vLat = 0;
      goal.lat = pose.lat; goal.lon = pose.lon;
      pointer.down = true;
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchDist = Math.hypot(a.x - b.x, a.y - b.y); drag.travelled = 99;
    }
    hooks.onCursor?.();
  }
  function onMove(e) {
    local(e); pointer.inside = true;
    if (!interactive) return;
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist > 0 && d > 0) goal.dist = clamp(goal.dist * (pinchDist / d), L().minDist, L().maxDist);
      pinchDist = d; idle = 0;
      return;
    }
    if (!drag.active || e.pointerId !== drag.id) return;
    drag.travelled += Math.abs(dx) + Math.abs(dy);
    idle = 0;
    if (drag.rotate) {
      goal.heading -= dx * 0.28;
      goal.tilt = clamp(goal.tilt - dy * 0.22, L().minTilt ?? 0, L().maxTilt ?? 80);
      return;
    }
    const k = space.degPerPx(pose, viewH);
    // screen-space drag rotated by the heading so the map follows the pointer whatever the orientation
    const h = pose.heading * DEG, ch = Math.cos(h), sh = Math.sin(h);
    const ex = -dx * ch + dy * sh, ny = dx * sh + dy * ch;
    const tiltComp = space.sphere ? 1 : 1 / Math.max(0.35, Math.cos(pose.tilt * DEG));
    const dLon = ex * k * space.lonScale(pose), dLat = ny * k * tiltComp;
    goal.lon = clampLon(goal.lon + dLon); goal.lat = clampLat(goal.lat + dLat);
    if (space.frameLat && space.poleGuard) { const m = 85 - 53 * smoothstep(2.0, 3.3, pose.dist); goal.lat = clamp(goal.lat, -m, m); }
    const now = performance.now(), dtm = Math.max(1, now - drag.lastT) / 1000; drag.lastT = now;
    vLon = vLon * 0.6 + (dLon / dtm) * 0.4; vLat = vLat * 0.6 + (dLat / dtm) * 0.4;
  }
  function onUp(e) {
    local(e);
    const had = pointers.delete(e.pointerId);
    try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!had) return;
    if (drag.active && e.pointerId === drag.id) {
      drag.active = false; pointer.down = false;
      const quick = performance.now() - drag.t0 < 450;
      if (performance.now() - drag.lastT > 90 || drag.rotate) vLon = vLat = 0;       // released after a pause → no fling
      const cap = space.sphere ? 240 : 6;
      vLon = clamp(vLon, -cap, cap); vLat = clamp(vLat, -cap * 0.66, cap * 0.66);
      if (drag.travelled < 6 && quick && e.type === 'pointerup' && !drag.rotate) { vLon = vLat = 0; hooks.onClick?.(pointer.x, pointer.y); }
    }
    if (pointers.size < 2) pinchDist = 0;
    hooks.onCursor?.();
  }
  function onWheel(e) {
    if (!interactive) return;
    e.preventDefault();
    userTook();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1;
    goal.dist = clamp(goal.dist * Math.exp(clamp(e.deltaY * unit, -400, 400) * 0.0011), L().minDist, L().maxDist);
  }
  function onLeave() { pointer.inside = false; hooks.onCursor?.(); }
  function onDbl(e) {
    if (!interactive) return;
    local(e);
    if (raycast(pointer.x, pointer.y, _ll)) flyTo({ lat: _ll.lat, lon: _ll.lon, distance: Math.max(L().minDist * 1.08, pose.dist * 0.55), seconds: 1.1 });
  }
  function onMenu(e) { if (interactive && space.userTilt) e.preventDefault(); }
  const opts = { passive: true };
  canvas.addEventListener('pointerdown', onDown, opts);
  canvas.addEventListener('pointermove', onMove, opts);
  canvas.addEventListener('pointerup', onUp, opts);
  canvas.addEventListener('pointercancel', onUp, opts);
  canvas.addEventListener('pointerleave', onLeave, opts);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('dblclick', onDbl, opts);
  canvas.addEventListener('contextmenu', onMenu);

  apply();
  return {
    get pose() { return pose; },
    live, pointer, drag,
    get space() { return space; },
    get mode() { return mode; },
    get moved() { return moved; },
    /** Seconds since the last touch, drag or wheel. */
    get idle() { return idle; },
    update, apply, raycast, flyTo, playShots, stopShots, shake,
    setHandheld(v) { handheld = clamp(+v || 0, 0, 3); },
    /** Switches coordinate space; each space remembers its own pose. Pending moves are cancelled. */
    setSpace(next, startPose, nextCamera) {
      if (next === space && !startPose) return;
      if (nextCamera) { nextCamera.aspect = viewW / viewH; camera = nextCamera; }
      stopShots(); finishFly(false);
      saved.set(space.name, { pose, goal, hold });
      space = next;
      const s = saved.get(space.name);
      if (s) { pose = s.pose; goal = s.goal; hold = s.hold; }
      else { pose = clonePose(space.defaultPose); goal = { lat: pose.lat, lon: pose.lon, dist: pose.dist, tilt: pose.tilt, heading: pose.heading }; hold = false; }
      if (startPose) { Object.assign(pose, shotPose(startPose, pose)); settleGoal(); }
      drag.active = false; pointers.clear(); vLon = vLat = 0; idle = 0; rotRamp = 0;
      apply();
    },
    setViewport(w, h) { viewW = Math.max(1, w); viewH = Math.max(1, h); camera.aspect = viewW / viewH; apply(); },
    setInteractive(v) {
      interactive = !!v;
      if (!interactive) { drag.active = false; pointer.down = false; pointers.clear(); vLon = vLat = 0; }
    },
    get interactive() { return interactive; },
    setAutoRotate(v) { autoRotate = !!v; if (autoRotate) idle = Math.max(idle, 10); },
    /** UI-covered margins as fractions of the viewport; anchor = where the subject sits inside the free rectangle. */
    setSafeArea(a, instant) {
      if (!a) { safe = null; shift.gx = shift.gy = 0; shift.gzoom = 1; }
      else safe = { l: clamp(+a.left || 0, 0, 0.8), r: clamp(+a.right || 0, 0, 0.8), t: clamp(+a.top || 0, 0, 0.8), b: clamp(+a.bottom || 0, 0, 0.8),
        ax: clamp(a.anchor ? +a.anchor[0] : 0.5, 0, 1), ay: clamp(a.anchor ? +a.anchor[1] : 0.5, 0, 1), fit: a.fit === true };
      if (instant) { update(0); shift.x = shift.gx; shift.y = shift.gy; shift.zoom = shift.gzoom; apply(); }
    },
    get shift() { return shift; },
    setShift(x, y, instant) { safe = null; shift.gzoom = 1; shift.gx = clamp(+x || 0, -0.9, 0.9); shift.gy = clamp(+y || 0, -0.9, 0.9); if (instant) { shift.x = shift.gx; shift.y = shift.gy; } },
    setPose(p, instant = true) {
      stopShots(); finishFly(false);
      const np = shotPose({ lat: p.lat, lon: p.lon, distance: p.distance ?? p.dist, tilt: p.tilt ?? pose.tilt, heading: p.heading ?? pose.heading,
        roll: p.roll ?? pose.roll, fov: p.fov ?? pose.fov, dof: p.dof ?? pose.dof, focus: p.focus ?? pose.focus }, pose);
      hold = ['tilt', 'heading', 'roll', 'fov', 'dof'].some(k => p[k] !== undefined);
      if (instant) { Object.assign(pose, np); settleGoal(); } else { goal.lat = np.lat; goal.lon = np.lon; goal.dist = np.dist; goal.tilt = np.tilt; goal.heading = np.heading; }
      apply();
    },
    dispose() {
      stopShots(); finishFly(false);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDbl); canvas.removeEventListener('contextmenu', onMenu);
    },
  };
}
