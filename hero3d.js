/* LZ1REB hero: a 3D walkie-talkie mascot that plays with the letters of the call sign.
   Needs three.js (global THREE) and an element #stage3d inside #hero. */
(function () {
"use strict";
var host = document.getElementById("stage3d"), heroEl = document.getElementById("hero");
if (!host || !heroEl || !window.THREE) return;
var T = THREE, PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, max = Math.max, min = Math.min, exp = Math.exp, rnd = Math.random;
var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
var V = function (x, y, z) { return new T.Vector3(x || 0, y || 0, z || 0); };
var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
var wrap = function (a) { while (a > PI) a -= TAU; while (a < -PI) a += TAU; return a; };
var isBG = function () { return (document.documentElement.lang || "").slice(0, 2) === "bg"; };

/* ---------- call sign: outlines of the letters (Unbounded Bold), normalised to height 1 ---------- */
var CALL = "LZ1REB", MORSE = { L: ".-..", Z: "--..", "1": ".----", R: ".-.", E: ".", B: "-..." };
var TOPX = { L: -.3, Z: 0, "1": .12, R: -.12, E: 0, B: -.12 };
var GLYPH = {"L":[0.916,["M -0.147 0.276 L -0.147 1.0 L -0.458 1.0 L -0.458 0.0 L 0.458 0.0 L 0.458 0.276 L -0.147 0.276"]],"Z":[0.979,["M -0.489 0.223 L -0.489 0.0 L 0.489 0.0 L 0.489 0.24 L -0.077 0.24 L 0.485 0.779 L 0.485 1.001 L -0.484 1.001 L -0.484 0.76 L 0.074 0.76 L -0.489 0.223"]],"1":[0.603,["M 0.301 0.0 L 0.301 1.0 L 0.075 1.0 L -0.301 0.921 L -0.301 0.684 L -0.005 0.736 L -0.005 0.0 L 0.301 0.0"]],"R":[1.037,["M -0.208 0.347 L -0.084 0.347 L 0.163 0.0 L 0.519 0.0 L 0.248 0.369 Q 0.273 0.377 0.296 0.387 Q 0.384 0.428 0.433 0.502 Q 0.483 0.576 0.483 0.672 Q 0.483 0.771 0.433 0.844 Q 0.384 0.917 0.296 0.959 Q 0.208 1.0 0.092 1.0 L -0.519 1.0 L -0.519 0.0 L -0.208 0.0 L -0.208 0.347","M -0.208 0.568 L -0.208 0.776 L 0.045 0.776 Q 0.104 0.776 0.137 0.749 Q 0.169 0.723 0.169 0.672 Q 0.169 0.621 0.137 0.595 Q 0.104 0.568 0.045 0.568 L -0.208 0.568"]],"E":[0.948,["M -0.121 0.391 L 0.427 0.391 L 0.427 0.609 L -0.121 0.609 L -0.144 0.752 L 0.467 0.752 L 0.467 1.0 L -0.474 1.0 L -0.399 0.5 L -0.474 0.0 L 0.474 0.0 L 0.474 0.248 L -0.144 0.248 L -0.121 0.391"]],"B":[1.095,["M 0.339 0.528 Q 0.348 0.533 0.357 0.538 Q 0.423 0.577 0.452 0.635 Q 0.481 0.692 0.481 0.756 Q 0.481 0.871 0.403 0.935 Q 0.325 1.0 0.186 1.0 L -0.547 1.0 L -0.471 0.513 L -0.547 0.0 L 0.214 0.0 Q 0.325 0.0 0.399 0.037 Q 0.474 0.073 0.511 0.138 Q 0.547 0.203 0.547 0.284 Q 0.547 0.361 0.51 0.419 Q 0.473 0.476 0.397 0.509 Q 0.37 0.52 0.339 0.528","M -0.222 0.211 L -0.191 0.411 L 0.113 0.411 Q 0.171 0.411 0.202 0.382 Q 0.233 0.353 0.233 0.309 Q 0.233 0.263 0.203 0.237 Q 0.174 0.211 0.122 0.211 L -0.222 0.211","M 0.069 0.616 L -0.192 0.616 L -0.22 0.789 L 0.071 0.789 Q 0.117 0.789 0.141 0.766 Q 0.166 0.743 0.166 0.708 Q 0.166 0.667 0.138 0.641 Q 0.11 0.616 0.069 0.616"]]};
var INIT = ["#ffb020", "#ff7a59", "#f0568f", "#9a7bff", "#27e1c1", "#5cc8ff"];
var PAL = ["#ffb020", "#ff6b6b", "#ff4fa0", "#a78bfa", "#5c7cff", "#27e1c1", "#7ee06a", "#f6e05e", "#ff8a3d", "#f4f7fc"];

/* ---------- renderer, scene, light ---------- */
heroEl.classList.add("has3d");
var R;
try { R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); }
catch (e) { heroEl.classList.remove("has3d"); return; }
R.setPixelRatio(min(window.devicePixelRatio || 1, 2));
R.setClearColor(0x000000, 0);
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
var cv = R.domElement;
cv.setAttribute("aria-hidden", "true");
host.insertBefore(cv, host.firstChild);
var scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 2, .1, 80);

(function () {
  var e = new T.Scene(); e.background = new T.Color("#6f6a70");
  var p = function (w, h, x, y, z, i) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  p(8, 8, -4, 8, 5, 4); p(4, 9, 9, 3, 2, 2.2); p(4, 9, -9, 2, -2, 1.5); p(20, 20, 0, -8, 0, .35);
  var g = new T.PMREMGenerator(R); scene.environment = g.fromScene(e, .04).texture; g.dispose();
})();
scene.add(new T.HemisphereLight("#ffffff", "#8a8fa8", .8));
var sun = new T.DirectionalLight("#fff4e6", 2.1); sun.position.set(-5, 10, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 7, bottom: -7, near: 1, far: 30 });
sun.shadow.radius = 5; sun.shadow.bias = -.0005; sun.shadow.normalBias = .03; sun.target.position.set(0, 0, 0);
scene.add(sun, sun.target);
var fill = new T.DirectionalLight("#cfe0ff", .6); fill.position.set(6, 3, 9); scene.add(fill);
// floor: soft glow plus a shadow catcher
(function () {
  var c = document.createElement("canvas"); c.width = 256; c.height = 128; var x = c.getContext("2d");
  var g = x.createRadialGradient(128, 64, 4, 128, 64, 126); g.addColorStop(0, "rgba(255,176,32,.30)"); g.addColorStop(.55, "rgba(39,225,193,.10)"); g.addColorStop(1, "rgba(39,225,193,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  var m = new T.Mesh(new T.PlaneGeometry(17, 7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -PI / 2; m.position.set(0, .002, .6); scene.add(m);
  var s = new T.Mesh(new T.PlaneGeometry(30, 14), new T.ShadowMaterial({ opacity: .32 }));
  s.rotation.x = -PI / 2; s.position.y = .004; s.receiveShadow = true; scene.add(s);
})();

/* ---------- the letters ---------- */
var LH = 1.7, GAP = .3, LET = [], order = [], letterMeshes = [], DOT = .09;
function shapeFrom(cs) {
  var all = cs.map(function (c) {
    var p = new T.Path(), t = c.split(" "), i = 0, n = function () { return +t[i++]; };
    while (i < t.length) { var o = t[i++]; if (o === "M") p.moveTo(n(), n()); else if (o === "L") p.lineTo(n(), n()); else if (o === "Q") p.quadraticCurveTo(n(), n(), n(), n()); }
    return p;
  });
  all.sort(function (a, b) { return abs(T.ShapeUtils.area(b.getPoints())) - abs(T.ShapeUtils.area(a.getPoints())); });
  var clean = function (p) { return p.getPoints(8).filter(function (v, i, a) { return v.distanceTo(a[(i + 1) % a.length]) > .004; }); };
  var s = new T.Shape(clean(all[0])); s.holes = all.slice(1).map(function (p) { return new T.Path(clean(p)); }); return s;
}
CALL.split("").forEach(function (c, i) {
  var gd = GLYPH[c];
  var ge = new T.ExtrudeGeometry(shapeFrom(gd[1]), { depth: .16, bevelThickness: .03, bevelSize: .02, bevelSegments: 3, curveSegments: 10 });
  ge.scale(LH, LH, LH); ge.translate(0, .02 * LH, -.065 * LH);
  var col = new T.Color(INIT[i]);
  var fm = new T.MeshStandardMaterial({ color: col, roughness: .32, metalness: .1, emissive: col.clone(), emissiveIntensity: .08 });
  var sm = fm.clone();
  var g = new T.Group(), mesh = new T.Mesh(ge, [fm, sm]); mesh.castShadow = mesh.receiveShadow = true; g.add(mesh); scene.add(g);
  // morse marks on the floor in front of the letter
  var code = MORSE[c].split(""), marks = [], elems = [], tc = 0, tw = 0;
  code.forEach(function (k) { tw += (k === "." ? .11 : .27) + .08; }); tw -= .08;
  var mg = new T.Group(); mg.position.set(0, .06, .36); g.add(mg);
  var x = -tw / 2;
  code.forEach(function (k) {
    var d = k === ".", w = d ? .11 : .27;
    var mat = new T.MeshStandardMaterial({ color: "#6a7690", roughness: .5, emissive: "#000000" });
    var m = new T.Mesh(d ? new T.SphereGeometry(.055, 14, 10) : new T.CapsuleGeometry(.055, .16, 4, 10), mat);
    if (!d) m.rotation.z = PI / 2; else m.scale.y = .7;
    m.position.x = x + w / 2; m.castShadow = true; mg.add(m); x += w + .08;
    var len = d ? DOT : DOT * 3; elems.push({ a: tc, b: tc + len }); tc += len + DOT; marks.push(mat);
  });
  var L = { c: c, i: i, g: g, mesh: mesh, fm: fm, sm: sm, w: gd[0] * LH, topX: TOPX[c] * LH, x: 0, tx: 0, z: 0, y: 0, vx: 0, vy: 0, vz: 0,
    ry: 0, ryT: 0, rv: 0, rz: 0, rzv: 0, sq: 0, sqv: 0, ci: i, cur: col.clone(), tgt: col.clone(), marks: marks, elems: elems,
    dur: tc - DOT, m0: -99, drag: false, dragX: 0, side: 1 };
  LET.push(L); order.push(L); letterMeshes.push(mesh); mesh.userData.L = L;
});
var TOTAL = 0; LET.forEach(function (L) { TOTAL += L.w; }); TOTAL += GAP * 5;
function layout() { var x = -TOTAL / 2; order.forEach(function (L) { L.tx = x + L.w / 2; x += L.w + GAP; }); }
layout(); LET.forEach(function (L) { L.x = L.tx; });

/* ---------- the mascot ---------- */
var MS = .38;
var MC = { body: "#9c8fb8", trim: "#34563f", face: "#f8efe4", limb: "#4c6d50", hand: "#a07a62", shoe: "#8a3450", accent: "#c23a50", ant: "#4c6d50", tip: "#a32a42" };
var M = {};
Object.keys(MC).forEach(function (k) { M[k] = new T.MeshPhysicalMaterial({ color: MC[k], roughness: .42, clearcoat: k === "face" ? 0 : .45, clearcoatRoughness: .3, envMapIntensity: .55 }); });
var plain = function (c, o) { return new T.MeshPhysicalMaterial(Object.assign({ color: c, roughness: .3, envMapIntensity: .5 }, o || {})); };
var dark = plain("#1c1822", { roughness: .12, clearcoat: 1 }), white = new T.MeshBasicMaterial({ color: "#fff" }), mouthM = plain("#5a1a2c", { roughness: .7 }), tongueM = plain("#e27f8e"), glow = new T.MeshBasicMaterial({ color: "#dff0b4" }), cuffM = plain("#f4f7fc", { roughness: .85, envMapIntensity: .7 });
var addM = function (p, g, m, x, y, z) { var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
var ball = function (r) { return new T.SphereGeometry(r, 28, 20); }, cyl = function (a, b, h) { return new T.CylinderGeometry(a, b, h, 28); };
function box(w, h, d, r, b) {
  var x = w / 2 - b, y = h / 2 - b, q = max(r - b, .012), pts = [];
  [[x - q, -y + q, -PI / 2], [x - q, y - q, 0], [-x + q, y - q, PI / 2], [-x + q, -y + q, PI]].forEach(function (a) { for (var i = 0; i <= 12; i++) { var t = a[2] + i / 12 * PI / 2; pts.push(new T.Vector2(a[0] + cos(t) * q, a[1] + sin(t) * q)); } });
  var g = new T.ExtrudeGeometry(new T.Shape(pts), { depth: d - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 8, curveSegments: 14 }); g.translate(0, 0, -d / 2 + b); return g;
}
var H = new T.Group(); H.scale.setScalar(MS); scene.add(H);
var B = new T.Group(), C = new T.Group(); B.add(C); C.position.y = 1.5; H.add(B);
addM(C, box(2.1, 3, 1.16, .5, .2), M.body);
addM(C, box(2.18, 1.24, .16, .26, .05), M.trim, 0, -1.2, 0).rotation.x = PI / 2;
addM(C, box(1.76, 1.36, .16, .42, .06), M.face, 0, .62, .57);
addM(C, box(1.0, .34, .12, .1, .04), M.trim, -.36, -.3, .57);
var bars = []; for (var bi = 0; bi < 8; bi++) { var bb = addM(C, new T.BoxGeometry(.055, .2, .02), glow, -.72 + bi * .103, -.3, .64); bb.castShadow = false; bars.push(bb); }
[M.accent, M.ant].forEach(function (m, i) { var b = addM(C, cyl(.13, .14, .14), m, .38 + i * .35, -.3, .6); b.rotation.x = PI / 2; });
var slotG = new T.CapsuleGeometry(.04, 1, 4, 12);
for (var si = 0; si < 4; si++) { var sl = addM(C, slotG, M.trim, 0, -.64 - si * .13, .575); sl.rotation.z = PI / 2; sl.scale.y = [1.2, 1.2, 1.2, 1.05][si]; }
addM(C, box(.16, .62, .44, .08, .05), M.accent, -1.07, .75, 0);
addM(C, cyl(.26, .29, .12), M.trim, 0, 1.53, 0);
var knob = addM(C, cyl(.2, .22, .26), M.accent, 0, 1.68, 0); addM(knob, new T.BoxGeometry(.05, .03, .18), M.face, 0, .13, .08);
addM(C, box(1.6, 1.9, .16, .25, .06), M.trim, 0, -.05, -.58); addM(C, box(.6, 1.4, .12, .2, .05), M.hand, 0, .05, -.82); addM(C, box(.6, .3, .3, .1, .05), M.hand, 0, .6, -.72);
var eyes = [];
[-1, 1].forEach(function (s) {
  var g = new T.Group(); g.position.set(s * .4, .76, .66); C.add(g);
  var o = new T.Group(); g.add(o); var e = addM(o, ball(.2), dark); e.scale.set(.92, 1.2, .35); e.castShadow = false;
  var h = addM(o, ball(.068), white, -.055, .095, .055); h.scale.z = .4; var h2 = addM(o, ball(.034), white, .07, -.08, .062); h2.scale.z = .4; h.castShadow = h2.castShadow = false;
  var a = addM(g, new T.TorusGeometry(.18, .045, 12, 28, PI), dark, 0, -.05, 0); a.castShadow = false;
  [-1, 1].forEach(function (t) { addM(a, ball(.045), dark, t * .18, 0, 0).castShadow = false; });
  eyes.push({ o: o, a: a });
  var c = addM(C, ball(.15), M.accent, s * .66, .42, .645); c.scale.set(1, .68, .14); c.castShadow = false;
});
var mouth = new T.Group(); mouth.position.set(0, .5, .655); C.add(mouth);
(function () {
  var a = .33, b = .34, s = new T.Shape(); s.moveTo(-a, 0); s.quadraticCurveTo(0, -.07, a, 0); s.absellipse(0, 0, a, b, 0, -PI, true);
  addM(mouth, new T.ExtrudeGeometry(s, { depth: .012, bevelThickness: .012, bevelSize: .018, bevelSegments: 3, curveSegments: 28 }), mouthM).castShadow = false;
  var t = new T.Shape(), w = .23, y = function (x) { return -b * .94 * Math.sqrt(1 - (x / a) * (x / a)); };
  t.moveTo(-w, y(w)); for (var i = 1; i <= 20; i++) { var x = -w + i * w / 10; t.lineTo(x, y(x)); } t.quadraticCurveTo(0, -.1, -w, y(w));
  var m = new T.Mesh(new T.ShapeGeometry(t, 20), tongueM); m.position.z = .03; mouth.add(m);
})();
var ears = [-1, 1].map(function (s) {
  var root = new T.Group(); root.position.set(s * .76, 1.42, 0); root.rotation.z = -s * .24; C.add(root);
  addM(root, cyl(.2, .25, .2), M.trim, 0, .08, 0);
  for (var i = 0; i < 3; i++) { var r = addM(root, new T.TorusGeometry(.155, .04, 12, 28), M.ant, 0, .22 + i * .075, 0); r.rotation.x = PI / 2; }
  var p = root, y = .36, seg = [];
  for (var j = 0; j < 9; j++) { var g = new T.Group(); g.position.y = y; p.add(g); var rr = .135 - j * .006; addM(g, cyl(rr - .006, rr, .13), M.ant, 0, .065, 0); addM(g, ball(rr - .006), M.ant, 0, .13, 0); seg.push(g); p = g; y = .13; }
  var tip = addM(p, ball(.19), M.tip, 0, .24, 0);
  var rings = [0, 1, 2].map(function () { var m = new T.Mesh(new T.TorusGeometry(.3, .028, 8, 40, PI * .7), new T.MeshBasicMaterial({ transparent: true, color: MC.accent })); m.rotation.z = PI * .15; var h = new T.Group(); h.add(m); h.visible = false; H.add(h); return { h: h, m: m }; });
  return { s: s, seg: seg, tip: tip, rings: rings, b: 0, v: 0, f: 0, w: 0, tp: V() };
});
var UP = V(0, 1, 0);
function limb(l, r, m) {
  var g = cyl(r, r, l); g.translate(0, l / 2, 0);
  var a = addM(H, g, m), b = addM(H, g, m), j = addM(H, ball(r), m), k = addM(H, ball(r * 1.12), m);
  return function (p, q, pole) {
    var d = q.clone().sub(p), n = min(max(d.length(), .05), 2 * l - .004); d.normalize();
    var h = pole.clone().addScaledVector(d, -pole.dot(d)).normalize();
    var e = p.clone().addScaledVector(d, n / 2).addScaledVector(h, Math.sqrt(l * l - n * n / 4)), z = p.clone().addScaledVector(d, n), u = e.clone().sub(p).normalize(), w = z.clone().sub(e).normalize();
    a.position.copy(p); a.quaternion.setFromUnitVectors(UP, u); b.position.copy(e); b.quaternion.setFromUnitVectors(UP, w); j.position.copy(e); k.position.copy(p); return { z: z, w: w };
  };
}
var arms = [-1, 1].map(function (s) {
  var h = new T.Group(); H.add(h);
  addM(h, cyl(.19, .18, .14), cuffM, 0, .02, 0); var p = addM(h, ball(.23), M.hand, 0, .22, 0); p.scale.set(1, 1.02, .7);
  for (var i = -1; i < 2; i++) { var f = addM(h, new T.CapsuleGeometry(.078, .13, 6, 14), M.hand, i * .14, .43 - abs(i) * .035, 0); f.rotation.z = -i * .22; }
  var t = addM(h, new T.CapsuleGeometry(.078, .12, 6, 14), M.hand, -s * .24, .24, .03); t.rotation.z = s * .95;
  addM(C, ball(.24), M.trim, s * 1.03, .12, 0).scale.x = .6;
  return { s: s, h: h, ik: limb(.68, .125, M.limb) };
});
var legs = [-1, 1].map(function (s) {
  var f = new T.Group(); H.add(f);
  var sh = addM(f, new T.SphereGeometry(.36, 28, 18, 0, PI * 2, 0, PI / 2), M.shoe, 0, -.2, .16); sh.scale.set(.95, 1.02, 1.4);
  var so = addM(f, cyl(.37, .37, .09), M.face, 0, -.215, .16); so.scale.set(.97, 1, 1.4);
  addM(f, cyl(.22, .24, .15), cuffM, 0, .1, 0);
  return { s: s, f: f, ik: limb(.5, .15, M.limb) };
});

/* ---------- state ---------- */
var LANE = .8, STANDZ = .5, FAR = 2.0, XMAX = 7.2, XVIS = 6.2;
var pos = { x: -8.4, z: 1.3 }, yaw = .5, by = 0, bvy = 0, grounded = true, standOn = null, land = 0;
var mv = null, speed = 0, gait = 0, faceYaw = null, mode = "idle", speakT = 0, talkAmt = 0, keyAmt = 0, time = 0, dtLast = .016;
var reach = null, rw = 0, ptr = { x: 0, in: false };
var userRun = false, through = false, co = null, coWait = 0, coFn = null, idleT = .6, auto = !RM, lastR = "";
var REST = [1.5, -.85, .4];
var cur = null;

function hop(h) { bvy = Math.sqrt(2 * 26 * h); grounded = false; }
function say(en, bg, ms) {
  var el = host.querySelector(".bub"); if (!el) return;
  el.textContent = isBG() ? bg : en; el.classList.add("show"); speakT = (ms || 2200) / 1000;
  clearTimeout(say.t); say.t = setTimeout(function () { el.classList.remove("show"); }, ms || 2200);
}
var bubEl = document.createElement("div"); bubEl.className = "bub"; bubEl.setAttribute("aria-hidden", "true"); host.appendChild(bubEl);

/* ---------- sound and morse ---------- */
var ac = null, sndOn = false;
function audio() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } }
  if (ac && ac.state === "suspended") { try { ac.resume(); } catch (e) {} }
  return ac;
}
function beep(L) {
  if (!sndOn) return; var a = audio(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + .03;
  o.type = "sine"; o.frequency.value = 520 + L.i * 45; g.gain.value = 0;
  L.elems.forEach(function (e) { g.gain.setValueAtTime(0, t0 + e.a); g.gain.linearRampToValueAtTime(.16, t0 + e.a + .006); g.gain.setValueAtTime(.16, t0 + e.b - .006); g.gain.linearRampToValueAtTime(0, t0 + e.b); });
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + L.dur + .1);
}
function isLight() { var t = document.documentElement.getAttribute("data-theme"); return t ? t === "light" : matchMedia("(prefers-color-scheme: light)").matches; }
function palCol(i) { return i === PAL.length - 1 ? (isLight() ? "#2f3a5a" : "#f4f7fc") : PAL[i]; }
function recolor(L) {
  L.ci = (L.ci + 1 + ((rnd() * (PAL.length - 1)) | 0)) % PAL.length; L.tgt.set(palCol(L.ci));
}
new MutationObserver(function () { LET.forEach(function (L) { if (L.ci === PAL.length - 1) L.tgt.set(palCol(L.ci)); }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
function hit(L, quiet) {
  recolor(L); L.ryT += TAU; L.vy = 3.4; L.sqv += 1.2; L.m0 = time; if (userRun && !quiet) beep(L);
}
function waveLetters(spin) {
  order.slice().forEach(function (L, i) { setTimeout(function () { L.vy = 5.6; recolor(L); if (spin) L.ryT += TAU; }, i * 130); });
}
function applyOrder(no, cheerAfter) {
  var oldTx = {}; order.forEach(function (L) { oldTx[L.c] = L.tx; });
  order = no; layout();
  order.forEach(function (L) { var d = L.tx - oldTx[L.c]; if (abs(d) > .2) { L.side = d > 0 ? 1 : -1; L.vy = 4.5 + rnd() * 2; L.rzv += -L.side * 5; } });
}
function canonical() { return order.map(function (l) { return l.c; }).join("") === CALL; }

/* ---------- brain: a tiny coroutine runner ---------- */
function run(g, user) { userRun = !!user; through = false; co = g; coWait = 0; coFn = null; reach = null; faceYaw = null; mode = "idle"; mv = null; if (standOn) { standOn = null; } }
function tickBrain(dt) {
  if (!co) { idleT -= dt; if (idleT <= 0 && auto) run(pickRoutine()); return; }
  if (coWait > 0) { coWait -= dt; return; }
  if (coFn) { if (!coFn()) return; coFn = null; }
  var r;
  try { r = co.next(); } catch (e) { if (window.console) console.error(e); co = null; idleT = 2; return; }
  if (r.done) { co = null; idleT = .7 + rnd() * 1.6; mode = "idle"; reach = null; faceYaw = null; return; }
  if (typeof r.value === "number") coWait = r.value; else if (typeof r.value === "function") coFn = r.value;
}
function* go(x, z, fast) {
  mv = { x: clamp(x, -XMAX, XMAX), z: z, fast: !!fast }; var t = 0;
  yield function () { t += dtLast; return !mv || t > 10; };
  mv = null;
}
function* travel(x, z, fast) {
  if (abs(x - pos.x) > .15 && pos.z < LANE - .05) yield* go(pos.x, LANE, fast);
  if (abs(x - pos.x) > .05) yield* go(x, max(LANE, z), fast);
  yield* go(x, z, fast);
}
var lastL = null;
function pickL() { var L; do { L = LET[(rnd() * 6) | 0]; } while (L === lastL); lastL = L; return L; }
function* touchL(L, side, shove, fast) {
  if (!side) side = L === order[0] ? 1 : L === order[5] ? -1 : (rnd() < .5 ? -1 : 1);
  var sx = L.tx + side * (L.w / 2 + .52);
  yield* travel(sx, STANDZ, fast);
  faceYaw = -side * .5; mode = "idle";
  reach = { L: L, side: side, ai: -1, tl: V() };
  yield function () { return rw > .78; };
  hit(L); if (shove) { L.vx = -side * 6; L.rzv += side * 7; }
  yield max(.5, L.dur + .15);
  reach = null; yield .25; faceYaw = null;
}
function* cheer(n) {
  mode = "cheer"; for (var k = 0; k < (n || 1); k++) { hop(.55); yield .75; }
  mode = "idle";
}
function* rIntro() {
  yield* go(-4.6, 1.3, true); faceYaw = 0; mode = "wave";
  say("73! I am LZ1REB's radio.", "73! Аз съм радиото на LZ1REB.", 2600); yield 2.3; mode = "idle"; faceYaw = null;
}
function* rVisit() { yield* touchL(pickL()); if (rnd() < .35) yield* cheer(1); }
function* rPlay() { for (var k = 0, n = 2 + ((rnd() * 2) | 0); k < n; k++) yield* touchL(pickL(), 0, false, k > 0); }
function* rPush() {
  say("Hey, move over!", "Ей, мръдни се!", 1800);
  yield* touchL(pickL(), 0, true, true); yield .5;
}
function* rSpell() {
  say("Spelling my call sign…", "Изписвам позивната…", 2000);
  var list = order.slice();
  for (var i = 0; i < list.length; i++) yield* touchL(list[i], 0, false, true);
  yield* travel(0, 1.5, true); faceYaw = 0;
  waveLetters(true); mode = "cheer"; say("LZ1REB — 73!", "LZ1REB — 73!", 2400); yield 1.8; mode = "idle"; faceYaw = null;
}
function* rShuffle() {
  say("Let's mix them up!", "Ще ги разбъркам!", 2000);
  var a = pickL(), b; do { b = LET[(rnd() * 6) | 0]; } while (b === a);
  yield* touchL(a, 0, false, true); yield* touchL(b, 0, false, true);
  yield* travel(pos.x, FAR, true); faceYaw = 0;
  var o = order.slice(), ia = o.indexOf(a), ib = o.indexOf(b); o[ia] = b; o[ib] = a;
  applyOrder(o); yield .5; mode = "cheer"; hop(.7); say("Ta-da!", "Опа!", 1500); yield 1.1; mode = "idle"; faceYaw = null;
}
function* rReset() {
  say("Back in order!", "Всичко по местата!", 2000);
  yield* travel(pos.x, FAR, true); faceYaw = 0; yield .2; applyOrder(LET.slice()); yield .8;
  mode = "cheer"; hop(.6); yield 1; mode = "idle";
}
function* rClimb() {
  var L = pickL(); say("Look, I'm taller!", "Вижте ме отгоре!", 2200);
  yield* travel(L.tx + L.topX, LANE + .3, true); faceYaw = 0; yield .25;
  hop(2.15); standOn = L; mv = { x: L.tx + L.topX, z: 0, fast: false };
  yield function () { return grounded && !mv; };
  L.sqv += 1.5; faceYaw = 0; mode = "dance"; yield 3; mode = "wave"; yield 1.2; mode = "idle";
  standOn = null; mv = { x: L.tx + L.topX, z: LANE + .3, fast: false };
  yield function () { return grounded && !mv; };
}
function* rPeek() {
  var L = pickL(), e = (L.tx < 0 ? -1 : 1) * (TOTAL / 2 + 1);
  yield* go(pos.x, LANE); yield* go(e, LANE); yield* go(e, -1.3); yield* go(L.tx, -1.3);
  faceYaw = 0; yield .5; say("Peek-a-boo!", "Ку-ку!", 1600); hop(.9); mode = "cheer"; yield 1.6; mode = "idle";
  yield* go(e, -1.3); yield* go(e, LANE);
}
function* rThrough() {
  var dir = pos.x < 0 ? 1 : -1, x0 = -dir * (TOTAL / 2 + 1.3), x1 = dir * (TOTAL / 2 + 1.3);
  say("Excuse me, coming through!", "Извинете, минавам!", 2400);
  yield* travel(x0, LANE); yield* go(x0, 0); faceYaw = dir * .7; through = true;
  yield* go(x1, 0); through = false; faceYaw = null; yield* go(x1, LANE);
  faceYaw = 0; mode = "cheer"; hop(.5); yield .9; mode = "idle"; faceYaw = null;
}
function* rParty() {
  say("Party time!", "Купон!", 1800); yield* travel(clamp((rnd() - .5) * 8, -4, 4), 1.4); faceYaw = 0;
  mode = "dance"; for (var k = 0; k < 3; k++) { waveLetters(false); yield 1.3; } mode = "idle"; faceYaw = null;
}
function* rWave() {
  yield* travel(clamp((rnd() - .5) * 9, -5, 5), 1.5); faceYaw = 0; mode = "wave";
  say(rnd() < .5 ? "CQ CQ de LZ1REB" : "Tap a letter!", rnd() < .5 ? "CQ CQ de LZ1REB" : "Докосни буква!", 2200); yield 2.2; mode = "idle"; faceYaw = null;
}
var ROUT = [[rVisit, 3], [rPlay, 2], [rPush, 1.5], [rShuffle, 1.4], [rThrough, 1.6], [rSpell, 1.2], [rClimb, 1.3], [rPeek, 1], [rParty, 1], [rWave, .8]];
function pickRoutine() {
  var list = ROUT.slice();
  if (!canonical()) list.push([rReset, 3]);
  var tot = 0; list.forEach(function (r) { tot += r[1]; });
  var x = rnd() * tot, f = list[0][0];
  for (var i = 0; i < list.length; i++) { x -= list[i][1]; if (x <= 0) { f = list[i][0]; break; } }
  if (f.name === lastR) f = rVisit; lastR = f.name; return f();
}

/* ---------- pose ---------- */
function pose(t) {
  var p = { x: 0, y: 1.12 + sin(t * 2.6) * .035, z: 0, rx: 0, ry: 0, rz: sin(t * 1.3) * .03, sq: sin(t * 2.6) * .012,
    h: [REST.slice(), REST.slice()], f: [[.5, .26, 0, 0], [.5, .26, 0, 0]], m: .75, happy: 0 };
  if (!grounded) {
    p.y = 1.2; p.sq = bvy > 0 ? .05 : -.03; p.f = [[.5, .62, .05, .35], [.5, .7, -.05, .35]]; p.h = [[1.72, 1.1, .35], [1.72, 1.1, .35]]; p.m = 1; p.happy = 1; p.fast = 1;
  } else if (speed > .4) {
    var w = gait; p.y = 1.06 + abs(cos(w)) * .08; p.rz = sin(w) * .07; p.ry = sin(w) * .12; p.rx = .05;
    p.f = [0, 1].map(function (i) { var q = w + i * PI, l = max(0, cos(q)); return [.45, .26 + l * .32, sin(q) * .46, -sin(q) * .25 + l * .25]; });
    p.h = [0, 1].map(function (i) { return [1.38, -.62 + abs(sin(w)) * .1, .15 - sin(w + i * PI) * .75]; });
    if (through) { p.h = [[1.2, .1, 1.05], [1.2, .1, 1.05]]; p.rx = .16; p.happy = 1; }
  } else if (mode === "wave") {
    p.rz = -.07 + sin(t * 3) * .03; p.h[1] = [1.78 + sin(t * 9) * .27, 1.02 - abs(sin(t * 9)) * .05, .4]; p.h[0] = [1.32, -.62, .35]; p.m = .95; p.happy = 1;
  } else if (mode === "dance") {
    var b = t * PI * 2 / 1.0, k = sin(b / 2); p.x = k * .24; p.y = 1.0 + abs(cos(b / 2)) * .13; p.rz = -k * .17; p.ry = sin(b / 4) * .35; p.sq = cos(b) * .03; var u = k * .75;
    p.h = [[1.72, .35 + u, .5], [1.72, .35 - u, .5]]; p.f = [[.55, .26 + max(0, k) * .3, .05, -max(0, k) * .4], [.55, .26 + max(0, -k) * .3, .05, -max(0, -k) * .4]]; p.m = 1; p.happy = 1;
  } else if (mode === "cheer") {
    p.h = [[1.72, 1.15, .35], [1.72, 1.15, .35]]; p.m = 1; p.happy = 1; p.y += .03 * sin(t * 12);
  }
  if (land > .01) { p.sq -= land * .22; p.y -= land * .18; p.f[0][1] += land * .1; p.f[1][1] += land * .1; }
  if (speakT > 0 && !p.fast) { p.m = .35 + .65 * abs(sin(t * 13)); p.happy = 1; }
  return p;
}
function mix(a, b, k) {
  for (var i in b) { if (typeof b[i] === "object") mix(a[i], b[i], k); else if (typeof b[i] !== "boolean") a[i] = (a[i] === undefined ? 0 : a[i]) + (b[i] - (a[i] === undefined ? 0 : a[i])) * k; }
}
cur = pose(0); cur.hp = 0;

/* ---------- per-frame update ---------- */
var last = V(), lv = V(), tmp = V(), first = true, inv = new T.Matrix4(), qInv = new T.Quaternion(), tipP = V(), bubP = V();
function loc(o, v) { return v.applyMatrix4(o.matrixWorld).applyMatrix4(inv); }
function updLetter(L, dt) {
  var psh = through && !L.drag && abs(pos.x - L.x) < L.w / 2 + .65;
  if (psh && !L.pushed) { L.vy = 2.2; L.rzv += (rnd() - .5) * 8; }
  L.pushed = psh;
  var tx = L.drag ? L.dragX : L.tx, zt = L.drag ? .9 : psh ? -1.15 : (abs(L.tx - L.x) > .45 ? L.side * 1.05 : 0);
  L.rxv += (((psh ? -.38 : 0) - L.rx) * 90 - L.rxv * 11) * dt; L.rx += L.rxv * dt;
  L.vx += ((tx - L.x) * 70 - L.vx * 14) * dt; L.x += L.vx * dt;
  L.vz += ((zt - L.z) * 70 - L.vz * 14) * dt; L.z += L.vz * dt;
  if (L.drag) { L.vy += ((.45 - L.y) * 90 - L.vy * 14) * dt; L.y += L.vy * dt; }
  else { L.vy -= 24 * dt; L.y += L.vy * dt; if (L.y < 0) { if (L.vy < -2) L.sqv += -L.vy * .22; L.y = 0; L.vy = abs(L.vy) * .25; if (L.vy < 1.2) L.vy = 0; } }
  var tz = clamp(-L.vx * .05, -.3, .3) + (L.drag ? .12 : 0);
  L.rzv += ((tz - L.rz) * 90 - L.rzv * 10) * dt; L.rz += L.rzv * dt;
  L.rv += ((L.ryT - L.ry) * 80 - L.rv * 12) * dt; L.ry += L.rv * dt;
  L.sqv += (-L.sq * 120 - L.sqv * 9) * dt; L.sq += L.sqv * dt;
  // colour and glow, morse marks
  L.cur.lerp(L.tgt, 1 - exp(-dt * 9));
  var tl = time - L.m0, key = 0;
  for (var i = 0; i < L.elems.length; i++) { var on = tl >= L.elems[i].a && tl < L.elems[i].b; if (on) key = 1; var mt = L.marks[i]; mt.emissive.copy(on ? L.cur : mt.emissive.setScalar(0)); mt.emissiveIntensity = on ? .9 : 0; mt.color.set(on ? "#ffffff" : "#6a7690"); }
  L.key = key; L.glow += ((key ? 1 : (tl < L.dur + .5 && tl > 0 ? .25 : 0)) - L.glow) * (1 - exp(-dt * 14));
  L.fm.color.copy(L.cur); L.sm.color.copy(L.cur).multiplyScalar(.82);
  L.fm.emissive.copy(L.cur); L.sm.emissive.copy(L.cur); L.fm.emissiveIntensity = L.sm.emissiveIntensity = .06 + .6 * L.glow;
  L.g.position.set(L.x, max(L.y, 0), L.z); L.g.rotation.set(L.rx, L.ry, L.rz);
  var s = clamp(L.sq, -.3, .4); L.g.scale.set(1 + s * .5, 1 - s, 1 + s * .5);
}
LET.forEach(function (L) { L.glow = 0; L.key = 0; L.rx = 0; L.rxv = 0; L.pushed = false; });

function step(dt) {
  dtLast = dt; time += dt; if (speakT > 0) speakT -= dt;
  tickBrain(dt);
  // walking
  var moved = 0;
  if (mv) {
    var dx = mv.x - pos.x, dz = mv.z - pos.z, d = Math.hypot(dx, dz);
    if (d < .05) { mv = null; }
    else {
      var sp = mv.fast ? 6.4 : 3.4; speed += (sp - speed) * (1 - exp(-dt * 7)); moved = min(speed * dt, d);
      pos.x += dx / d * moved; pos.z += dz / d * moved; mv.yaw = clamp(Math.atan2(dx, dz) * .6, -1.2, 1.2);
    }
  }
  if (!mv) speed *= exp(-dt * 12);
  if (grounded) gait += (moved / MS) * 3.4;
  // vertical physics
  var supY = standOn ? standOn.y + LH * .98 : 0;
  if (!grounded || by > supY + .001) {
    bvy -= 26 * dt; by += bvy * dt;
    if (by <= supY && bvy <= 0) { if (bvy < -3) { land = min(.5, -bvy * .04); if (standOn) standOn.sqv += 1.2; } by = supY; bvy = 0; grounded = true; }
    else grounded = false;
  }
  if (grounded) { by = supY; if (standOn && !mv) pos.x = standOn.x + standOn.topX; }
  land *= exp(-dt * 7);
  // facing
  var yt = faceYaw !== null ? faceYaw : (mv ? mv.yaw : clamp(((ptr.in ? ptr.x : 0) - pos.x) * .1, -.5, .5));
  yaw += wrap(yt - yaw) * (1 - exp(-dt * (mv ? 9 : 6)));
  H.position.set(pos.x, by, pos.z); H.rotation.y = yaw;
  // letters
  for (var i = 0; i < LET.length; i++) updLetter(LET[i], dt);
  // pose
  var p = pose(time), hp = p.happy ? 1 : 0;
  mix(cur, p, 1 - exp(-dt * (p.fast ? 22 : 13))); cur.hp += (hp - cur.hp) * (1 - exp(-dt * 18));
  B.position.set(cur.x, cur.y, cur.z); B.rotation.set(cur.rx, cur.ry, cur.rz); B.scale.set(1 - cur.sq * .6, 1 + cur.sq, 1 - cur.sq * .6);
  H.updateMatrixWorld(true); inv.copy(H.matrixWorld).invert();
  // reaching
  var rt = reach ? 1 : 0; rw += (rt - rw) * (1 - exp(-dt * 9));
  if (reach) {
    var Lr = reach.L, wx = Lr.x + reach.side * (Lr.w / 2 - .06), wy = Lr.y + LH * .5 + sin(time * 20) * .015 * (time - Lr.m0 < Lr.dur ? 1 : 0), wz = Lr.z + .12;
    reach.tl.set(wx, wy, wz); H.worldToLocal(reach.tl); if (reach.ai < 0) reach.ai = reach.tl.x > 0 ? 1 : 0;
  }
  for (var ai = 0; ai < 2; ai++) {
    var a = arms[ai], hh = cur.h[ai], sh = loc(C, V(a.s * 1.1, .12, 0)), hpv = loc(C, V(a.s * hh[0], hh[1], hh[2]));
    if (reach && ai === reach.ai && rw > .001) hpv.lerp(reach.tl, rw);
    var r = a.ik(sh, hpv, V(a.s * .8, -.7, -.35));
    a.h.position.copy(r.z); var yv = r.w, xv = V(1, 0, 0).cross(yv).lengthSq() < .02 ? V(0, 0, -a.s) : yv.clone().cross(V(0, 0, 1)).normalize(), zv = xv.clone().cross(yv).normalize();
    a.h.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(xv, yv, zv));
  }
  for (var li = 0; li < 2; li++) {
    var l = legs[li], f = cur.f[li], q = V(l.s * f[0], f[1], f[2]), rr = l.ik(loc(B, V(l.s * .48, .1, 0)), q, V(l.s * .25, 0, 1));
    l.f.position.copy(rr.z); l.f.rotation.set(f[3], l.s * .22, 0);
  }
  // eyes, mouth
  var bl = time % 3.4, bk = bl < .16 ? abs(bl - .08) / .08 : 1, op = (1 - cur.hp) * bk;
  eyes.forEach(function (e) { e.o.scale.y = max(op, .04); e.o.visible = op > .08; e.a.visible = op <= .3; e.a.scale.setScalar(.75 + .25 * cur.hp); });
  mouth.scale.y = cur.m;
  // antennas spring from real movement
  tmp.set(0, 1.5, 0).applyMatrix4(C.matrixWorld).divideScalar(MS);
  if (first) { last.copy(tmp); first = false; }
  var v = tmp.clone().sub(last).divideScalar(max(dt, .001)), acc = v.clone().sub(lv).divideScalar(max(dt, .001)); acc.clampLength(0, 40); last.copy(tmp); lv.copy(v);
  qInv.copy(H.quaternion).invert(); acc.applyQuaternion(qInv);
  var anyKey = 0; LET.forEach(function (L) { if (L.key) anyKey = 1; });
  keyAmt += (anyKey - keyAmt) * (1 - exp(-dt * 22)); talkAmt += (((speakT > 0 || anyKey) ? 1 : 0) - talkAmt) * (1 - exp(-dt * 8));
  ears.forEach(function (e) {
    var n = 4; for (var i = 0; i < n; i++) { var d = dt / n; e.v += (-130 * e.b - 7 * e.v + acc.x * 2.2 - e.s * acc.y * 1.6) * d; e.b += e.v * d; e.w += (-130 * e.f - 7 * e.w - acc.z * 2) * d; e.f += e.w * d; }
    e.b = clamp(e.b, -1.3, 1.3); var o = -e.s * .12 + sin(time * 2.1 + e.s) * .06;
    e.seg.forEach(function (g) { g.rotation.set(e.f / 9, 0, (e.b + o) / 9); });
    e.tip.updateWorldMatrix(true, false); tipP.set(0, 0, 0).applyMatrix4(e.tip.matrixWorld).applyMatrix4(inv); e.tp.copy(tipP);
    e.rings.forEach(function (r, i) { var u = (time * 1.1 + i / 3) % 1; r.h.position.copy(e.tp); r.h.scale.setScalar(.8 + u * 1.6); r.m.material.opacity = (1 - u) * min(1, talkAmt * 2.5); r.h.visible = talkAmt > .03; });
  });
  M.tip.emissive.set("#ff5a6e"); M.tip.emissiveIntensity = keyAmt * 1.1;
  bars.forEach(function (b, i) { b.scale.y = .35 + .75 * abs(sin(time * (talkAmt > .3 ? 9 : 2.4) + i * 1.1)) * (.4 + .6 * abs(sin(i * 2 + time * 1.7))); });
  knob.rotation.y = sin(time * .8) * .8;
  // speech bubble follows the head
  if (bubEl.classList.contains("show")) {
    bubP.set(pos.x, by + 2.35, pos.z).project(cam);
    var bx = (bubP.x * .5 + .5) * host.clientWidth, byy = (-bubP.y * .5 + .5) * host.clientHeight;
    bubEl.style.left = clamp(bx, 70, host.clientWidth - 70) + "px"; bubEl.style.top = max(byy, 34) + "px";
  }
}

/* ---------- camera and loop ---------- */
var SPAN = 13.6, VSPAN = 5.7, SPANW = 13.6;
function resize() {
  var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
  R.setSize(w, h, false); cam.aspect = w / h;
  var narrow = cam.aspect < 1.3; MS = narrow ? .46 : .38; H.scale.setScalar(MS); SPAN = narrow ? 12.2 : SPANW; XVIS = SPAN / 2 - .8;
  var th = Math.tan(cam.fov * PI / 360), d = max((SPAN / 2) / (th * cam.aspect), (VSPAN / 2) / th), el = .33;
  cam.position.set(0, .95 + d * sin(el), .3 + d * cos(el)); cam.lookAt(0, .95, .3); cam.updateProjectionMatrix();
}
resize();
if (window.ResizeObserver) new ResizeObserver(resize).observe(host); else addEventListener("resize", resize);
var visible = true, prev = 0, raf = 0;
function loop(n) {
  raf = 0; if (!visible || document.hidden) return;
  var dt = min((n - prev) / 1000 || .016, .04); prev = n;
  try { step(dt); R.render(scene, cam); } catch (e) { if (window.console) console.error(e); return; }
  raf = requestAnimationFrame(loop);
}
function kick() { if (!raf && visible && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(loop); } }
if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }, { threshold: .02 }).observe(host);
document.addEventListener("visibilitychange", kick);
step(.016); step(.016); R.render(scene, cam); kick();

/* ---------- pointer: tap letters, drag to rearrange, tap floor or mascot ---------- */
var ray = new T.Raycaster(), ndc = new T.Vector2(), floorP = new T.Plane(new T.Vector3(0, 1, 0), 0), drag = null;
function aim(e) { var r = cv.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam); }
function floorPt() { var p = V(); return ray.ray.intersectPlane(floorP, p) ? p : null; }
function whatIsUnder() {
  var a = ray.intersectObjects(letterMeshes, false)[0], m = ray.intersectObject(H, true)[0];
  if (m && (!a || m.distance < a.distance)) return { mascot: true };
  if (a) return { L: a.object.userData.L };
  return null;
}
function unlock() { if (!sndOn && !unlock.done) { unlock.done = true; sndOn = true; syncSnd(); } audio(); }
var sndBtn = document.getElementById("h3-snd");
function syncSnd() { if (sndBtn) sndBtn.setAttribute("aria-pressed", sndOn ? "true" : "false"); }
cv.addEventListener("pointerdown", function (e) {
  unlock(); aim(e); var u = whatIsUnder();
  drag = { x: e.clientX, y: e.clientY, u: u, moved: false };
  if (u && u.L) { try { cv.setPointerCapture(e.pointerId); } catch (er) {} }
});
cv.addEventListener("pointermove", function (e) {
  aim(e); var f = floorPt(); if (f) { ptr.x = clamp(f.x, -8, 8); ptr.in = true; }
  if (drag && drag.u && drag.u.L) {
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) { drag.moved = true; drag.u.L.drag = true; if (standOn === drag.u.L) standOn = null; }
    if (drag.moved && f) drag.u.L.dragX = clamp(f.x, -TOTAL / 2, TOTAL / 2);
  } else if (e.pointerType === "mouse") { cv.style.cursor = whatIsUnder() ? "pointer" : "default"; }
});
cv.addEventListener("pointerleave", function () { ptr.in = false; });
function finish(e, cancel) {
  if (!drag) return; var d = drag; drag = null; aim(e);
  if (d.moved && d.u && d.u.L) {
    var L = d.u.L; L.drag = false;
    var others = order.filter(function (o) { return o !== L; }), idx = others.filter(function (o) { return o.tx < L.dragX; }).length;
    others.splice(idx, 0, L); var changed = others.some(function (o, i) { return o !== order[i]; });
    if (changed) { applyOrder(others); say("Nice mix!", "Хубаво разместване!", 1500); run((function* () { yield .6; yield* cheer(1); })()); }
    return;
  }
  if (cancel) return;
  if (d.u && d.u.L) { var L2 = d.u.L; L2.vy = 3; run((function* () { yield* touchL(L2, 0, false, true); })(), true); }
  else if (d.u && d.u.mascot) { run(canonical() ? rShuffle() : rReset());   } else {
    var f = floorPt(); if (!f) return; var tx = clamp(f.x, -XVIS, XVIS), tz = clamp(f.z, LANE + .1, 2.3);
    run((function* () { yield* travel(tx, tz, true); faceYaw = 0; mode = "wave"; yield 1.2; mode = "idle"; faceYaw = null; })());
  }
}
cv.addEventListener("pointerup", function (e) { finish(e, false); });
cv.addEventListener("pointercancel", function (e) { if (drag && drag.moved && drag.u && drag.u.L) drag.u.L.drag = false; drag = null; });

// buttons
function bind(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener("click", function () { unlock(); fn(); }); }
bind("h3-spell", function () { run(rSpell(), true); });
bind("h3-shuf", function () { run(rShuffle()); });
bind("h3-sort", function () { run(rReset()); });
if (sndBtn) sndBtn.addEventListener("click", function () { unlock.done = true; sndOn = !sndOn; if (sndOn) audio(); syncSnd(); });
syncSnd();

// first scene: the mascot runs in and says hello
run(rIntro());
window.__hero3d = { order: function () { return order.map(function (l) { return l.c; }).join(""); }, LET: LET, pos: pos, state: function () { return { mode: mode, reach: !!reach, speed: speed, by: by, busy: !!co, sound: sndOn }; }, run: run, routines: { rSpell: rSpell, rShuffle: rShuffle, rThrough: rThrough, rReset: rReset, rClimb: rClimb, rPeek: rPeek, rParty: rParty, rPush: rPush, rVisit: rVisit }, say: say, camera: cam, project: function (L, dx) { var p = V(L.x + (dx || 0), LH / 2, L.z).project(cam); var r = cv.getBoundingClientRect(); return { x: r.left + (p.x * .5 + .5) * r.width, y: r.top + (-p.y * .5 + .5) * r.height }; }, mascotScreen: function () { var p = V(pos.x, by + 1, pos.z).project(cam); var r = cv.getBoundingClientRect(); return { x: r.left + (p.x * .5 + .5) * r.width, y: r.top + (-p.y * .5 + .5) * r.height }; } };
})();
