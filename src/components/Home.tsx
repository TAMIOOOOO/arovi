/* eslint-disable */
// @ts-nocheck  (the 3D scene below is plain three.js; remove this once you want strict typing)
import '/src/css/Home.css'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import Button from './button'
import AboutSection from './about'
import OwnerSection from './Owner'
import ServicesSection from './Services'
import ProjectSection from './projectSection'
import Contactsect from './contact'
import Footer from './footer'

function Home(){
    return(
        <>
            <section className="homeBody">
                <div><Banner/></div>
                <ServicesSection/>
                <ProjectSection/>
                <Contactsect/>
                <AboutSection/>
                <OwnerSection/>
                <Footer/>
            </section>
        </>
    )
}

function Banner(){
    return(
        <>
        <div className="welcomeBanner" id="home">
            {/* 3D scene sits behind the text */}
            <div className="bannerModel">
                <PowerScene/>
            </div>

            <div className='textAreaBanner'>
                 <p className='p1'>
                 Electrical Engineering Solutions, Designed for Performance. 
                 </p>
                 <p className='p2'>
                From electrical planning and system design to project implementation, 
                AROVI Engineering provides practical electrical engineering solutions for commercial, 
                industrial, and building projects. 
                </p>

                <p className='p3'>
                    We turn electrical requirements into reliable, efficient, and well-executed engineering solutions.
                </p>
            </div>
           
            <div className='ButtonArea'>
                <Button text={"Discuss Your Project"} href="#contactSection"/>
                <Button text={"Explore Our Projects"} href="#projectArea"/>
            </div>
        </div>
        </>
    )
}

// ===================== 3D power scene (was PowerScene.tsx) =====================
function PowerScene() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // A fresh canvas per mount: React StrictMode runs this effect twice in dev, and
    // re-using one canvas/WebGL context after dispose() corrupts the textures (grey scene).
    const host = hostRef.current!
    const canvas = document.createElement('canvas')
    canvas.className = 'powerScene'
    host.appendChild(canvas)
    // Works with old (r128) and modern three.js: modern versions use physical light units + color spaces
    const rev = parseInt(THREE.REVISION, 10);
    const modern = rev >= 152;
    const LI = rev >= 155 ? Math.PI : 1;
    const SHOW_PULSES = false;   // true = glowing current pulses on the wires
    const AUTO_SPEED = 0.1;      // rad/s slow turntable (0 = none)

    // Lighter rendering on phones/tablets: lower pixel ratio and smaller shadow map
    const isSmall = matchMedia('(max-width: 900px)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall ? 1.5 : 2));
    if (modern) renderer.outputColorSpace = THREE.SRGBColorSpace; else renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1a2f52, 55, 110);
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const rnd = (a, b) => a + Math.random() * (b - a);
    function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
    function tex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) { if (modern) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding; } t.anisotropy = 8; return t; }

    // ---------- Dusk sky for reflections ----------
    (function () {
      const [c, g] = cv(8, 256);
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#0c1830'); gr.addColorStop(.5, '#1d3558'); gr.addColorStop(.72, '#8a5a36'); gr.addColorStop(1, '#10151c');
      g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
      const es = new THREE.Scene();
      es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({ map: tex(c), side: THREE.BackSide })));
      const panel = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshBasicMaterial({ color: 0x7a6a50 }));
      panel.position.set(20, 18, 25); panel.lookAt(0, 0, 0); es.add(panel);
      scene.environment = new THREE.PMREMGenerator(renderer).fromScene(es).texture;
    })();

    // ---------- Lights ----------
    scene.add(new THREE.HemisphereLight(0x9db8e0, 0x2a3328, 0.35 * LI));
    const sun = new THREE.DirectionalLight(0xffd2a1, 1.5 * LI);
    sun.position.set(12, 14, 9); sun.castShadow = true;
    sun.shadow.mapSize.set(isSmall ? 1024 : 2048, isSmall ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 55 });
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0x7fa6ff, 0.4 * LI); rim.position.set(-10, 6, -10); scene.add(rim);

    const world = new THREE.Group(); scene.add(world);

    // ---------- Ground: dark stone plinth with etched detail ----------
    (function () {
      const S = 2048, W = 34, R = 17, [c, g] = cv(S, S);
      const P = (x, z) => [(x + W / 2) / W * S, (z + W / 2) / W * S];
      g.fillStyle = '#1f252e'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 90000; i++) { const v = rnd(28, 58) | 0; g.fillStyle = `rgba(${v},${v + 3},${v + 9},.5)`; g.fillRect(rnd(0, S), rnd(0, S), 2, 2); }
      g.strokeStyle = 'rgba(120,150,190,.07)'; g.lineWidth = 1;
      for (let i = 0; i <= W; i++) { const [a] = P(i - W / 2, 0); g.beginPath(); g.moveTo(a, 0); g.lineTo(a, S); g.stroke(); g.beginPath(); g.moveTo(0, a); g.lineTo(S, a); g.stroke(); }
      [[6, .1], [11, .1], [15.6, .1], [16.5, .35]].forEach(([r, o]) => { g.strokeStyle = `rgba(245,179,36,${o})`; g.lineWidth = r > 16 ? 3 : 2; g.beginPath(); g.arc(S / 2, S / 2, r / W * S, 0, Math.PI * 2); g.stroke(); });
      const slab = (x0, z0, x1, z1, col, joints = true) => {
        const [a, b] = P(x0, z0), [d, e] = P(x1, z1);
        g.fillStyle = col; g.fillRect(a, b, d - a, e - b);
        for (let i = 0; i < 9000; i++) { const v = rnd(60, 110) | 0; g.fillStyle = `rgba(${v},${v + 4},${v + 10},.3)`; g.fillRect(rnd(a, d), rnd(b, e), 2, 2); }
        if (!joints) return;
        g.strokeStyle = 'rgba(12,15,20,.65)'; g.lineWidth = 2;
        for (let x = a; x < d; x += 92) { g.beginPath(); g.moveTo(x, b); g.lineTo(x, e); g.stroke(); }
        for (let y = b; y < e; y += 92) { g.beginPath(); g.moveTo(a, y); g.lineTo(d, y); g.stroke(); }
      };
      slab(-7.2, 5.2, 7.2, 12.2, '#262d37', false);   // solar bed
      slab(-6.2, -6.6, 6.2, -1.3, '#3a424e');          // building plaza
      slab(-1.1, -1.4, 1.1, 0.8, '#343c48');           // path to substation
      slab(-.2, 4.4, .24, 15.6, '#343c48');            // walkway between solar tables
      const m = new THREE.Mesh(new THREE.CircleGeometry(R, 128), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .9, metalness: 0 }));
      m.rotation.x = -Math.PI / 2; m.receiveShadow = true; world.add(m);

      const side = new THREE.MeshStandardMaterial({ color: 0x151a22, metalness: .8, roughness: .35 });
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(R, R, .5, 128), side); rim.position.y = -.255; rim.receiveShadow = true; world.add(rim);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(R + .7, R + .9, .3, 128), new THREE.MeshStandardMaterial({ color: 0x0e1218, metalness: .8, roughness: .4 })); base.position.y = -.66; world.add(base);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + .01, .03, 8, 220), new THREE.MeshBasicMaterial({ color: 0xf5b324, fog: false }));
      ring.rotation.x = Math.PI / 2; ring.position.y = -.02; world.add(ring);

      // soft amber underglow
      const [gc2, gg2] = cv(256, 256), gr = gg2.createRadialGradient(128, 128, 60, 128, 128, 128);
      gr.addColorStop(0, 'rgba(245,179,36,.0)'); gr.addColorStop(.72, 'rgba(245,179,36,.35)'); gr.addColorStop(1, 'rgba(245,179,36,0)');
      gg2.fillStyle = gr; gg2.fillRect(0, 0, 256, 256);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), new THREE.MeshBasicMaterial({ map: tex(gc2), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, opacity: .55 }));
      glow.rotation.x = -Math.PI / 2; glow.position.y = -.95; world.add(glow);

      // gravel under the transformer
      const [gc, gg] = cv(256, 256);
      gg.fillStyle = '#5a5d63'; gg.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 9000; i++) { const v = rnd(60, 140) | 0; gg.fillStyle = `rgb(${v},${v - 2},${v - 6})`; gg.fillRect(rnd(0, 256), rnd(0, 256), 3, 3); }
      const gt = tex(gc); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(3, 3);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5, .07, 3.8), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }));
      pad.position.set(0, .035, 2.5); pad.receiveShadow = true; world.add(pad);
    })();

    // ---------- Shared materials ----------
    const steel = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: .6, roughness: .55 });
    const ceramic = new THREE.MeshStandardMaterial({ color: 0xc9c3b6, metalness: .1, roughness: .22 });
    const cableM = new THREE.MeshStandardMaterial({ color: 0x2b3036, metalness: .7, roughness: .45 });
    const concrete = new THREE.MeshStandardMaterial({ color: 0x8c9096, roughness: .95 });
    const unit = new THREE.CylinderGeometry(1, 1, 1, 5);
    function strut(a, b, r) {
      const d = b.clone().sub(a), len = d.length(), m = new THREE.Mesh(unit, steel);
      m.scale.set(r, len, r); m.position.copy(a).addScaledVector(d, .5);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = true; return m;
    }

    // ---------- Lattice transmission tower ----------
    function pylon(x, h) {
      const grp = new THREE.Group(); grp.position.set(x, 0, 0);
      const bw = 1.05, tw = .16, n = 9;
      const ring = i => { const t = i / n, w = bw + (tw - bw) * Math.pow(t, .9), y = h * .8 * t; return [V(-w, y, -w), V(w, y, -w), V(w, y, w), V(-w, y, w)]; };
      for (let i = 0; i <= n; i++) {
        const r = ring(i);
        for (let k = 0; k < 4; k++) grp.add(strut(r[k], r[(k + 1) % 4], .02));
        if (i < n) {
          const r2 = ring(i + 1);
          for (let k = 0; k < 4; k++) {
            grp.add(strut(r[k], r2[k], .04));
            grp.add(strut(r[k], r2[(k + 1) % 4], .02));
            grp.add(strut(r[(k + 1) % 4], r2[k], .02));
          }
        }
      }
      grp.add(strut(V(0, ring(n)[0].y, 0), V(0, h, 0), .045));
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => {
        const ft = new THREE.Mesh(new THREE.BoxGeometry(.34, .5, .34), concrete);
        ft.position.set(sx * bw, .2, sz * bw); ft.castShadow = ft.receiveShadow = true; grp.add(ft);
      });
      const attach = [];
      [.5, .66, .82].forEach((f, i) => {
        const y = h * f, arm = 2.1 - i * .4;
        grp.add(strut(V(0, y, -arm), V(0, y, arm), .045));
        grp.add(strut(V(0, y + .75, 0), V(0, y, arm), .025));
        grp.add(strut(V(0, y + .75, 0), V(0, y, -arm), .025));
        [-1, 1].forEach(s => {
          for (let d = 0; d < 6; d++) {
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(.12, .1, .035, 14), ceramic);
            disc.position.set(0, y - .08 - d * .075, s * arm); disc.castShadow = true; grp.add(disc);
          }
          attach.push(V(x, y - .56, s * arm));
        });
      });
      world.add(grp);
      attach.push(V(x, h, 0));
      return attach;
    }

    // ---------- Wires ----------
    const pulses = [], pGeo = new THREE.SphereGeometry(.06, 10, 10), pMat = new THREE.MeshBasicMaterial({ color: 0xffc94a });
    function wire(a, b, sag, r = .03) {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t - 4 * sag * t * (1 - t), a.z + (b.z - a.z) * t)); }
      const curve = new THREE.CatmullRomCurve3(pts);
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, r, 6, false), cableM); m.castShadow = true; world.add(m);
      if (SHOW_PULSES) for (let i = 0; i < 2; i++) { const p = new THREE.Mesh(pGeo, pMat); world.add(p); pulses.push({ p, curve, t: i / 2 + Math.random() * .1, s: .1 + Math.random() * .05 }); }
    }
    const A = pylon(-6.5, 10), B = pylon(6.5, 10);
    for (let i = 0; i < 6; i++) wire(A[i], B[i], .9);
    wire(A[6], B[6], .7, .018);
    [.25, .5, .75].forEach(t => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshStandardMaterial({ color: 0xff6a1a, roughness: .5 }));
      m.position.set(A[6].x + (B[6].x - A[6].x) * t, 10 - 4 * .7 * t * (1 - t) - .2, 0); m.castShadow = true; world.add(m);
    });

    // ---------- Solar modules (instanced) ----------
    const MODS = [], POSTS = [];
    const mod = (x, y, z, rx) => MODS.push(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0, 0)), V(1, 1, 1)));
    const post = (x, z, h) => POSTS.push(new THREE.Matrix4().compose(V(x, h / 2, z), new THREE.Quaternion(), V(.07, h, .07)));
    const TILT = Math.PI / 6;
    function table(x0, z, n) {
      for (let i = 0; i < n; i++) mod(x0 + i * 1.04 + .52, .5 + .8 * Math.sin(TILT), z, -(Math.PI / 2 - TILT));
      const dz = .8 * Math.cos(TILT);
      [0, n / 2, n].forEach(k => { post(x0 + k * 1.04, z + dz, .5); post(x0 + k * 1.04, z - dz, .5 + 1.6 * Math.sin(TILT)); });
    }
    [6.4, 8.6, 10.8].forEach(z => { table(-6.5, z, 6); table(.3, z, 6); });

    // ---------- Buildings ----------
    function facade(cols, rows, lit) {
      const cw = 40, ch = 52, [c, g] = cv(cols * cw, rows * ch), [e, eg] = cv(cols * cw, rows * ch);
      g.fillStyle = '#1a2230'; g.fillRect(0, 0, c.width, c.height);
      eg.fillStyle = '#000'; eg.fillRect(0, 0, e.width, e.height);
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const x = q * cw + 3, y = r * ch + 4, w = cw - 6, h = ch - 8, gr = g.createLinearGradient(x, y, x + w, y + h);
        gr.addColorStop(0, '#5f86b3'); gr.addColorStop(1, '#2b3f5e'); g.fillStyle = gr; g.fillRect(x, y, w, h);
        if (Math.random() < lit) { g.fillStyle = '#ffd89a'; g.fillRect(x, y, w, h); eg.fillStyle = '#ffb860'; eg.fillRect(x, y, w, h); }
      }
      return { map: tex(c), emissiveMap: tex(e) };
    }
    function building(w, h, d, x, z) {
      const cols = Math.round(w / .42), colsD = Math.round(d / .42), rows = Math.round(h / .55);
      const side = n => { const f = facade(n, rows, .28); return new THREE.MeshPhysicalMaterial({ clearcoat: .6, clearcoatRoughness: .15, map: f.map, emissiveMap: f.emissiveMap, emissive: 0xffffff, emissiveIntensity: .9, metalness: .25, roughness: .3 }); };
      const roof = new THREE.MeshStandardMaterial({ color: 0x4a515b, roughness: .9 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side(colsD), side(colsD), roof, roof, side(cols), side(cols)]);
      b.position.set(x, h / 2, z); b.castShadow = b.receiveShadow = true; world.add(b);
      const pod = new THREE.Mesh(new THREE.BoxGeometry(w + .5, .3, d + .5), new THREE.MeshStandardMaterial({ color: 0x5b626c, roughness: .8 }));
      pod.position.set(x, .15, z); pod.castShadow = pod.receiveShadow = true; world.add(pod);
      const par = new THREE.Mesh(new THREE.BoxGeometry(w + .1, .12, d + .1), new THREE.MeshStandardMaterial({ color: 0x8a9099, roughness: .6 }));
      par.position.set(x, h + .02, z); world.add(par);
    }
    building(2.6, 7, 2.2, 0, -3.8);
    world.add(strut(V(-.8, 7.1, -3.8), V(-.8, 8.4, -3.8), .03));
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(.07, 12, 12), beaconMat); beacon.position.set(-.8, 8.45, -3.8); world.add(beacon);
    const door = new THREE.Mesh(new THREE.BoxGeometry(.9, 1.1, .05), new THREE.MeshBasicMaterial({ color: 0xffd8a0 })); door.position.set(0, .85, -2.69); world.add(door);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.7, .07, .55), new THREE.MeshStandardMaterial({ color: 0x9aa1aa, metalness: .6, roughness: .4 })); canopy.position.set(0, 1.5, -2.5); canopy.castShadow = true; world.add(canopy);
    building(2.4, 3.6, 2.2, -3.8, -3.6);
    building(1.4, 2.6, 1.5, 3.1, -3.1);
    // rooftop solar on the mid building
    [-.6, .6].forEach(dx => mod(-3.8 + dx, 3.66 + .1 + .8 * Math.sin(.26), -3.6, -(Math.PI / 2 - .26)));
    const hv = new THREE.Mesh(new THREE.BoxGeometry(.9, .35, .6), new THREE.MeshStandardMaterial({ color: 0x8b939c, metalness: .5, roughness: .5 }));
    hv.position.set(3.1, 2.8, -3.1); hv.castShadow = true; world.add(hv);

    // build instanced solar meshes
    (function () {
      const [c, g] = cv(240, 384);
      g.fillStyle = '#0f1b34'; g.fillRect(0, 0, 240, 384);
      for (let r = 0; r < 10; r++) for (let q = 0; q < 6; q++) {
        const x = q * 40 + 2, y = r * 38.4 + 2, gr = g.createLinearGradient(x, y, x + 36, y + 34);
        gr.addColorStop(0, '#1d3560'); gr.addColorStop(1, `hsl(222,50%,${14 + Math.random() * 5}%)`);
        g.fillStyle = gr; g.fillRect(x, y, 36, 34);
        g.strokeStyle = 'rgba(190,205,230,.55)'; g.lineWidth = 1;
        [12, 24].forEach(o => { g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o, y + 34); g.stroke(); });
      }
      const glass = new THREE.MeshPhysicalMaterial({ map: tex(c), metalness: .35, roughness: .2, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.3 });
      const frame = new THREE.MeshStandardMaterial({ color: 0xb7bec6, metalness: .9, roughness: .35 });
      const fi = new THREE.InstancedMesh(new THREE.BoxGeometry(1.02, 1.62, .04), frame, MODS.length);
      const gi = new THREE.InstancedMesh(new THREE.PlaneGeometry(.96, 1.56), glass, MODS.length);
      const off = new THREE.Matrix4().makeTranslation(0, 0, .022);
      MODS.forEach((m, i) => { fi.setMatrixAt(i, m); gi.setMatrixAt(i, m.clone().multiply(off)); });
      [fi, gi].forEach(o => { o.castShadow = o.receiveShadow = true; world.add(o); });
      const pi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), steel, POSTS.length);
      POSTS.forEach((m, i) => pi.setMatrixAt(i, m)); pi.castShadow = true; world.add(pi);
    })();

    // ---------- Substation ----------
    const paint = new THREE.MeshStandardMaterial({ color: 0x7f8b96, metalness: .55, roughness: .45 });
    const tank = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 1.2), paint);
    tank.position.set(0, .66, 2.5); tank.castShadow = tank.receiveShadow = true; world.add(tank);
    const cons = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, 1.5, 20), paint);
    cons.rotation.z = Math.PI / 2; cons.position.set(0, 1.5, 2.1); cons.castShadow = true; world.add(cons);
    for (let i = 0; i < 12; i++) [-1, 1].forEach(s => {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(.04, .95, .5), paint);
      fin.position.set(s * 1.1, .66, 2.0 + i * .09); fin.castShadow = true; world.add(fin);
    });
    const prof = [];
    for (let i = 0; i < 8; i++) prof.push(new THREE.Vector2(.07, i * .09), new THREE.Vector2(.13, i * .09 + .03), new THREE.Vector2(.07, i * .09 + .06));
    const tops = [];
    [-.55, 0, .55].forEach(bx => {
      const bu = new THREE.Mesh(new THREE.LatheGeometry(prof, 18), ceramic);
      bu.position.set(bx, 1.22, 2.7); bu.castShadow = true; world.add(bu);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .1, 10), steel);
      cap.position.set(bx, 1.96, 2.7); world.add(cap); tops.push(V(bx, 2.0, 2.7));
    });
    wire(A[0], tops[0], .5, .025); wire(A[1], tops[2], .5, .025);
    [-.6, 0, .6].forEach((dx, i) => wire(tops[i], V(dx, 7.1 + i * .05, -2.7), .6, .025));

    // chain-link fence around substation
    (function () {
      const [c, g] = cv(64, 64); g.strokeStyle = '#b8c0c8'; g.lineWidth = 3;
      for (let i = -64; i < 128; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 64, 64); g.stroke(); g.beginPath(); g.moveTo(i + 64, 0); g.lineTo(i, 64); g.stroke(); }
      const base = tex(c); base.wrapS = base.wrapT = THREE.RepeatWrapping;
      const side = (x, z, len, rot) => {
        const t = base.clone(); t.needsUpdate = true; t.repeat.set(len * 2.5, 3.5);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.4), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: .4, side: THREE.DoubleSide, metalness: .6, roughness: .5 }));
        m.position.set(x, .75, z); m.rotation.y = rot; world.add(m);
      };
      side(0, .55, 5.4, 0); side(0, 4.45, 5.4, 0); side(-2.65, 2.5, 3.9, Math.PI / 2); side(2.65, 2.5, 3.9, Math.PI / 2);
      [[-2.65, .55], [2.65, .55], [-2.65, 4.45], [2.65, 4.45], [0, .55], [0, 4.45], [-2.65, 2.5], [2.65, 2.5]].forEach(([x, z]) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 1.5, 8), steel); p.position.set(x, .75, z); p.castShadow = true; world.add(p);
      });
    })();

    // inverter cabinet + buried cable to the transformer
    const inv = new THREE.Mesh(new THREE.BoxGeometry(1.1, .85, .55), new THREE.MeshStandardMaterial({ color: 0xd5dae0, metalness: .3, roughness: .5 }));
    inv.position.set(5.2, .43, 4.8); inv.castShadow = inv.receiveShadow = true; world.add(inv);
    const vent = new THREE.Mesh(new THREE.BoxGeometry(.7, .3, .02), new THREE.MeshStandardMaterial({ color: 0x2c333c }));
    vent.position.set(5.2, .5, 5.08); world.add(vent);
    const duct = new THREE.CatmullRomCurve3([V(5.2, .1, 4.5), V(4.2, .06, 3.9), V(2.6, .06, 3.4), V(1.0, .1, 3.2)]);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(duct, 30, .05, 6), cableM));
    const feeder = new THREE.CatmullRomCurve3([V(5.2, .85, 4.6), V(5.4, 1.6, 5.2), V(5.6, .3, 6.2), V(5.6, .12, 6.3)]);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(feeder, 24, .04, 6), cableM));

    // street lamps with warm light pools
    function lamp(x, z, rot) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .06, 3.2, 8), steel); pole.position.y = 1.6; pole.castShadow = true; g.add(pole);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.7, .05, .05), steel); arm.position.set(.3, 3.2, 0); g.add(arm);
      const head = new THREE.Mesh(new THREE.BoxGeometry(.4, .06, .18), new THREE.MeshBasicMaterial({ color: 0xffd9a0 })); head.position.set(.6, 3.15, 0); g.add(head);
      const pl = new THREE.PointLight(0xffc27a, modern ? 8 : 1.4, 9, 2); pl.position.set(.6, 3, 0); g.add(pl);
      world.add(g);
    }
    lamp(-4.6, -1.0, 0); lamp(4.6, -1.0, Math.PI); lamp(8.8, 6, Math.PI);

    // tone down reflections so surfaces never blow out to white
    scene.environmentIntensity = 0.3;
    scene.traverse(o => {
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach(m => { if ('envMapIntensity' in m) m.envMapIntensity = 0.3; });
    });

    // ---------- Interaction: drag, then continue from where it was left ----------
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const auto = reduce ? 0 : AUTO_SPEED;
    let dragging = false, lastX = 0, lastT = 0, vel = auto;
    world.rotation.y = -0.45;
    canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0; canvas.setPointerCapture(e.pointerId); });
    const onUp = () => { dragging = false; };
    addEventListener('pointerup', onUp);
    canvas.addEventListener('pointermove', e => {
      if (!dragging) return;
      const now = performance.now(), dt = Math.max((now - lastT) / 1000, .008), dx = (e.clientX - lastX) * .008;
      world.rotation.y += dx; vel = Math.max(-3, Math.min(3, vel * .6 + (dx / dt) * .4));
      lastX = e.clientX; lastT = now;
    });

    function resize() {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      camera.position.set(0, 9, w / h < 1 ? 44 : 33); camera.lookAt(0, 2.4, 0);
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize); ro.observe(host); resize();

    let last = performance.now();
    let raf = 0;
    // Stop rendering while the banner is scrolled out of view (saves battery on mobile)
    let visible = true;
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    io.observe(host);
    (function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible) { last = now; return; }
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (!dragging) { vel += (auto - vel) * Math.min(1, dt * 1.2); world.rotation.y += vel * dt; }
      if (!reduce) pulses.forEach(o => { o.t = (o.t + o.s * dt) % 1; o.p.position.copy(o.curve.getPoint(o.t)); });
      const k = .5 + .5 * Math.sin(now / 450); beaconMat.color.setRGB(.15 + .85 * k, .03, .03);
      renderer.render(scene, camera);
    })(last);

    // ---------- Cleanup (React StrictMode mounts twice in dev) ----------
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      removeEventListener('pointerup', onUp);
      scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        const m = o.material;
        if (m) (Array.isArray(m) ? m : [m]).forEach(x => {
          Object.values(x).forEach(v => { if (v && v.isTexture) v.dispose(); });
          x.dispose();
        });
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [])

  return <div ref={hostRef} style={{ width: '100%', height: '100%' }} />
}

export default Home