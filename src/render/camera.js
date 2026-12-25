// Camera rig: damped orbit with inertia, auto-rotate, great-circle flyTo and a cinematic shot sequencer.
// Pose = { lat, lon (deg, point at screen centre), dist (camera distance from globe centre, globe radius = 1),
//          tilt (deg, 0 = straight down, >0 = look toward the northern horizon), roll (deg), fov (deg, vertical) }.
import { Vector3 } from '../../vendor/three.bundle.js';
import { latLonToVec3, vec3ToLatLon, slerpUnit, clamp, damp, angDiff, wrapLon, easeFn, catmull, smoothstep, DEG, RAD } from './geo.js';

export const CAM = { minDist: 1.16, maxDist: 7.5, baseFov: 36, defaultDist: 3.5, maxLat: 85 };

const _s = new Vector3(), _n = new Vector3(), _a = new Vector3(), _b = new Vector3(), _c = new Vector3();
const _ll = { lat: 0, lon: 0 };
const clonePose = (p) => ({ lat: p.lat, lon: p.lon, dist: p.dist, tilt: p.tilt, roll: p.roll, fov: p.fov });
const autoTilt = (dist) => 24 * (1 - smoothstep(1.3, 2.7, dist));

export function createCameraRig(camera, canvas, hooks = {}) {
  const pose = { lat: 18, lon: 20, dist: CAM.defaultDist, tilt: 0, roll: 0, fov: CAM.baseFov };
  const goal = { lat: pose.lat, lon: pose.lon, dist: pose.dist };
  const shift = { x: 0, y: 0, gx: 0, gy: 0 };
  let mode = 'user';             // 'user' | 'fly' | 'shots'
  let interactive = true, autoRotate = false, hold = false;
  let vLon = 0, vLat = 0, idle = 10, rotRamp = 0;
  let viewW = 1, viewH = 1;
  let fly = null, seq = null;
  let moved = true;

  // ---------- transform ----------
  function apply() {
    latLonToVec3(pose.lat, pose.lon, 1, _s);
    _n.set(0, 1, 0).addScaledVector(_s, -_s.y);
    if (_n.lengthSq() < 1e-8) _n.set(-1, 0, 0); _n.normalize();
    const t = pose.tilt * DEG, h = pose.dist - 1;
    camera.position.copy(_s).addScaledVector(_s, h * Math.cos(t)).addScaledVector(_n, -h * Math.sin(t));
    camera.up.copy(_n);
    camera.lookAt(_s);
    if (pose.roll) camera.rotateZ(pose.roll * DEG);
    const d = camera.position.length();
    camera.near = clamp((d - 1) * 0.12, 0.008, 0.6);
    camera.far = d + 80;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    if (shift.x || shift.y) {                    // shift the globe off-centre (HUD framing) without distortion
      camera.projectionMatrix.elements[8] -= shift.x * 2;
      camera.projectionMatrix.elements[9] -= shift.y * 2;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    camera.updateMatrixWorld(true);
  }

  function settleGoal() { goal.lat = pose.lat; goal.lon = pose.lon; goal.dist = pose.dist; vLon = vLat = 0; }

  // ---------- fly ----------
  function finishFly(completed) {
    if (!fly) return;
    const f = fly; fly = null; mode = 'user'; settleGoal();
    f.resolve(completed);
  }
  function flyTo({ lat, lon, distance, seconds = 1.8, ease, tilt, roll, fov } = {}) {
    stopShots(); finishFly(false);
    const to = clonePose(pose);
    if (typeof lat === 'number') to.lat = clamp(lat, -89, 89);
    if (typeof lon === 'number') to.lon = wrapLon(lon);
    if (typeof distance === 'number') to.dist = clamp(distance, CAM.minDist, CAM.maxDist * 2);
    to.tilt = typeof tilt === 'number' ? tilt : autoTilt(to.dist);
    to.roll = typeof roll === 'number' ? roll : 0;
    to.fov = typeof fov === 'number' ? fov : CAM.baseFov;
    hold = typeof tilt === 'number' || typeof roll === 'number' || typeof fov === 'number';
    return new Promise((resolve) => {
      if (!(seconds > 0)) { Object.assign(pose, to); settleGoal(); moved = true; resolve(true); return; }
      const a = latLonToVec3(pose.lat, pose.lon, 1, new Vector3()), b = latLonToVec3(to.lat, to.lon, 1, new Vector3());
      const ang = Math.acos(clamp(a.dot(b), -1, 1));
      const hop = Math.max(0, Math.min(1.4, ang * 0.55) - Math.max(0, (Math.max(pose.dist, to.dist) - 2.2) * 0.6));
      fly = { from: clonePose(pose), to, a, b, t: 0, seconds, ease: easeFn(ease, 'inOutCubic'), hop, resolve };
      mode = 'fly';
    });
  }
  function stepFly(dt) {
    const f = fly;
    f.t = Math.min(1, f.t + dt / f.seconds);
    const e = f.ease(f.t);
    slerpUnit(f.a, f.b, e, _a); vec3ToLatLon(_a, _ll);
    pose.lat = _ll.lat; pose.lon = _ll.lon;
    pose.dist = Math.exp(Math.log(f.from.dist) + (Math.log(f.to.dist) - Math.log(f.from.dist)) * e) + f.hop * Math.sin(Math.PI * e) ** 2;
    pose.tilt = f.from.tilt + (f.to.tilt - f.from.tilt) * e;
    pose.roll = f.from.roll + (f.to.roll - f.from.roll) * e;
    pose.fov = f.from.fov + (f.to.fov - f.from.fov) * e;
    if (f.t >= 1) finishFly(true);
  }

  // ---------- shots ----------
  function shotPose(shot, base) {
    return {
      lat: clamp(typeof shot.lat === 'number' ? shot.lat : base.lat, -89, 89),
      lon: typeof shot.lon === 'number' ? shot.lon : base.lon,
      dist: clamp(typeof shot.distance === 'number' ? shot.distance : base.dist, 1.02, 40),
      tilt: typeof shot.tilt === 'number' ? shot.tilt : 0,
      roll: typeof shot.roll === 'number' ? shot.roll : 0,
      fov: typeof shot.fov === 'number' ? shot.fov : CAM.baseFov,
    };
  }
  function startSegment(i) {
    const s = seq, shot = s.shots[i];
    const cut = !!shot.from;
    if (cut) Object.assign(pose, shotPose({ ...shot, ...shot.from }, pose));
    const prevStart = (!cut && s.p1) ? s.p1 : null;
    s.p1 = clonePose(pose);
    s.p2 = shotPose(shot, s.p1);
    s.p2.lon = s.p1.lon + angDiff(s.p1.lon, s.p2.lon);
    const next = s.shots[i + 1];
    s.p3 = (next && !next.from) ? shotPose(next, s.p2) : s.p2;
    if (s.p3 !== s.p2) s.p3.lon = s.p2.lon + angDiff(s.p2.lon, s.p3.lon);
    s.p0 = prevStart || s.p1;
    if (prevStart) s.p0.lon = s.p1.lon + angDiff(s.p1.lon, s.p0.lon);
    s.i = i; s.t = 0; s.elapsed = 0;
    s.seconds = Math.max(0.001, +shot.seconds || 3);
    const first = cut || i === 0, last = s.p3 === s.p2;
    s.ease = shot.ease ? easeFn(shot.ease, 'inOutSine') : easeFn(first && last ? 'inOutSine' : first ? 'inSine' : last ? 'outSine' : 'linear');
    s.orbit = +shot.orbit || 0;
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
    pose.lon = catmull(p0.lon, p1.lon, p2.lon, p3.lon, u) + s.orbit * s.elapsed;
    pose.dist = Math.max(1.02, Math.exp(catmull(Math.log(p0.dist), Math.log(p1.dist), Math.log(p2.dist), Math.log(p3.dist), u)));
    pose.tilt = catmull(p0.tilt, p1.tilt, p2.tilt, p3.tilt, u);
    pose.roll = catmull(p0.roll, p1.roll, p2.roll, p3.roll, u);
    pose.fov = clamp(catmull(p0.fov, p1.fov, p2.fov, p3.fov, u), 5, 100);
    if (s.t >= 1) {
      if (s.i + 1 < s.shots.length) startSegment(s.i + 1);
      else if (s.loop) { s.p1 = null; startSegment(0); }
      else { pose.lon = wrapLon(pose.lon); stopShots(true); }
    }
  }

  // ---------- user orbit ----------
  function stepUser(dt) {
    idle += dt;
    if (!drag.active) {
      if (Math.abs(vLon) > 0.01 || Math.abs(vLat) > 0.01) {
        goal.lon += vLon * dt; goal.lat = clamp(goal.lat + vLat * dt, -CAM.maxLat, CAM.maxLat);
        const k = Math.exp(-3.2 * dt); vLon *= k; vLat *= k;
      }
      const want = autoRotate && idle > 3.5 ? 1 : 0;
      rotRamp += (want - rotRamp) * damp(0.9, dt);
      if (rotRamp > 0.001) goal.lon += 2.2 * rotRamp * dt;
    } else rotRamp = 0;
    const k = damp(11, dt);
    pose.lat += (goal.lat - pose.lat) * k;
    pose.lon += angDiff(pose.lon, goal.lon) * k;
    pose.dist = Math.exp(Math.log(pose.dist) + (Math.log(goal.dist) - Math.log(pose.dist)) * damp(7, dt));
    if (!hold) {
      const kt = damp(3.5, dt);
      pose.tilt += (autoTilt(pose.dist) - pose.tilt) * kt;
      pose.roll += (0 - pose.roll) * kt;
      pose.fov += (CAM.baseFov - pose.fov) * kt;
    }
    if (Math.abs(pose.lon) > 720) { const w = wrapLon(pose.lon); goal.lon += w - pose.lon; pose.lon = w; }
  }

  function update(dt) {
    const pl = pose.lat, po = pose.lon, pd = pose.dist, pt = pose.tilt, pr = pose.roll, pf = pose.fov, sx = shift.x, sy = shift.y;
    if (mode === 'fly' && fly) stepFly(dt);
    else if (mode === 'shots' && seq) stepShots(dt);
    else stepUser(dt);
    const ks = damp(4, dt);
    shift.x += (shift.gx - shift.x) * ks; shift.y += (shift.gy - shift.y) * ks;
    if (Math.abs(shift.gx - shift.x) < 1e-4) shift.x = shift.gx;
    if (Math.abs(shift.gy - shift.y) < 1e-4) shift.y = shift.gy;
    apply();
    moved = pl !== pose.lat || po !== pose.lon || pd !== pose.dist || pt !== pose.tilt || pr !== pose.roll || pf !== pose.fov || sx !== shift.x || sy !== shift.y;
    return moved;
  }

  // ---------- picking ----------
  /** Ray-casts canvas CSS pixel (x, y) onto the unit globe. Writes lat/lon into out; returns false if it misses. */
  function raycast(x, y, out) {
    _a.set((x / viewW) * 2 - 1, -(y / viewH) * 2 + 1, 0.5).unproject(camera);
    _b.copy(camera.position);
    _a.sub(_b).normalize();
    const b = _b.dot(_a), c = _b.lengthSq() - 1, disc = b * b - c;
    if (disc < 0) return false;
    const t = -b - Math.sqrt(disc);
    if (t <= 0) return false;
    _c.copy(_b).addScaledVector(_a, t);
    vec3ToLatLon(_c, out);
    return true;
  }

  // ---------- input ----------
  const drag = { active: false, id: -1, x: 0, y: 0, sx: 0, sy: 0, t0: 0, travelled: 0, lastT: 0 };
  const pointers = new Map();
  let pinchDist = 0;
  const pointer = { x: 0, y: 0, inside: false, down: false };
  const local = (e) => { const r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; };
  function userTook() {
    idle = 0; hold = false;
    if (mode === 'fly') finishFly(false);
    if (mode === 'shots') stopShots(false);
  }
  function degPerPx() { return Math.max(0.004, (pose.dist - 1) * 2 * Math.tan(pose.fov * DEG / 2) / viewH * RAD); }

  function onDown(e) {
    if (!interactive || (e.pointerType === 'mouse' && e.button !== 0)) return;
    local(e);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    if (pointers.size === 1) {
      userTook();
      drag.active = true; drag.id = e.pointerId; drag.x = e.clientX; drag.y = e.clientY; drag.sx = e.clientX; drag.sy = e.clientY;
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
      if (pinchDist > 0 && d > 0) goal.dist = clamp(goal.dist * (pinchDist / d), CAM.minDist, CAM.maxDist);
      pinchDist = d; idle = 0;
      return;
    }
    if (!drag.active || e.pointerId !== drag.id) return;
    drag.travelled += Math.abs(dx) + Math.abs(dy);
    const k = degPerPx();
    const dLon = -dx * k / Math.max(0.25, Math.cos(pose.lat * DEG)), dLat = dy * k;
    goal.lon += dLon; goal.lat = clamp(goal.lat + dLat, -CAM.maxLat, CAM.maxLat);
    const now = performance.now(), dtm = Math.max(1, now - drag.lastT) / 1000; drag.lastT = now;
    vLon = vLon * 0.6 + (dLon / dtm) * 0.4; vLat = vLat * 0.6 + (dLat / dtm) * 0.4;
    idle = 0;
  }
  function onUp(e) {
    local(e);
    const had = pointers.delete(e.pointerId);
    try { canvas.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    if (!had) return;
    if (drag.active && e.pointerId === drag.id) {
      drag.active = false; pointer.down = false;
      const quick = performance.now() - drag.t0 < 450;
      if (performance.now() - drag.lastT > 90) vLon = vLat = 0;       // released after a pause → no fling
      vLon = clamp(vLon, -240, 240); vLat = clamp(vLat, -160, 160);
      if (drag.travelled < 6 && quick && e.type === 'pointerup') { vLon = vLat = 0; hooks.onClick?.(pointer.x, pointer.y); }
    }
    if (pointers.size < 2) pinchDist = 0;
    hooks.onCursor?.();
  }
  function onWheel(e) {
    if (!interactive) return;
    e.preventDefault();
    userTook();
    const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1;
    goal.dist = clamp(goal.dist * Math.exp(clamp(e.deltaY * unit, -400, 400) * 0.0011), CAM.minDist, CAM.maxDist);
  }
  function onLeave() { pointer.inside = false; hooks.onCursor?.(); }
  function onDbl(e) {
    if (!interactive) return;
    local(e);
    if (raycast(pointer.x, pointer.y, _ll)) flyTo({ lat: _ll.lat, lon: _ll.lon, distance: Math.max(CAM.minDist + 0.1, pose.dist * 0.55), seconds: 1.1 });
  }
  const opts = { passive: true };
  canvas.addEventListener('pointerdown', onDown, opts);
  canvas.addEventListener('pointermove', onMove, opts);
  canvas.addEventListener('pointerup', onUp, opts);
  canvas.addEventListener('pointercancel', onUp, opts);
  canvas.addEventListener('pointerleave', onLeave, opts);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('dblclick', onDbl, opts);

  apply();
  return {
    pose, pointer, drag,
    get mode() { return mode; },
    get moved() { return moved; },
    update, apply, raycast, flyTo, playShots, stopShots,
    setViewport(w, h) { viewW = Math.max(1, w); viewH = Math.max(1, h); camera.aspect = viewW / viewH; apply(); },
    setInteractive(v) {
      interactive = !!v;
      if (!interactive) { drag.active = false; pointer.down = false; pointers.clear(); vLon = vLat = 0; }
    },
    get interactive() { return interactive; },
    setAutoRotate(v) { autoRotate = !!v; if (autoRotate) idle = Math.max(idle, 10); },
    setShift(x, y, instant) { shift.gx = clamp(+x || 0, -0.9, 0.9); shift.gy = clamp(+y || 0, -0.9, 0.9); if (instant) { shift.x = shift.gx; shift.y = shift.gy; } },
    setPose(p, instant = true) {
      stopShots(); finishFly(false);
      const np = shotPose({ lat: p.lat, lon: p.lon, distance: p.distance ?? p.dist, tilt: p.tilt ?? pose.tilt, roll: p.roll ?? pose.roll, fov: p.fov ?? pose.fov }, pose);
      hold = p.tilt !== undefined || p.roll !== undefined || p.fov !== undefined;
      if (instant) { Object.assign(pose, np); settleGoal(); } else { goal.lat = np.lat; goal.lon = np.lon; goal.dist = np.dist; }
      apply();
    },
    dispose() {
      stopShots(); finishFly(false);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('dblclick', onDbl);
    },
  };
}
