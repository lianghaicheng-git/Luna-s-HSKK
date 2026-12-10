/* 宠物 3D：three.js 程序化建模（QQ 宠物风格：圆胖一体、大眼、短手短脚），可拖动旋转 / 点击跳跃；不支持 WebGL 时保留 SVG */
(() => {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const host = () => document.getElementById('pet-body');
  const wrap = () => document.getElementById('pet');

  function webglOK() {
    try {
      if (!window.WebGLRenderingContext) return false;
      const c = document.createElement('canvas');
      return !!(c.getContext('webgl') || c.getContext('experimental-webgl'));
    } catch { return false; }
  }
  if (!webglOK()) return;

  let THREE = window.THREE || null;
  let loading = false;
  const S = { ready: false, rotY: 0, targetRotY: 0, drag: false, dragging: false, x0: 0, hop: 0, vel: 0, t: 0, suppressClick: 0,
    moodScale: 1, moodTarget: 1, spring: 0, springV: 0, roam: false, walk: 0, baseScale: 1,
    act: null, actT: 0, actDur: 1 };

  function loadThree(cb) {
    if (THREE) { cb(); return; }
    if (loading) return;
    loading = true;
    const s = document.createElement('script');
    s.src = 'three.min.js';
    s.onload = () => { loading = false; THREE = window.THREE; if (THREE) cb(); };
    s.onerror = () => { loading = false; };
    document.head.appendChild(s);
  }

  const cssVar = (el, name, fb) => {
    try { return getComputedStyle(el).getPropertyValue(name).trim() || fb; } catch { return fb; }
  };

  function palette() {
    const el = wrap() || host();
    return {
      fur: cssVar(el, '--pet-fur', '#f3b45f'),
      fur2: cssVar(el, '--pet-fur-2', '#ffe0a6'),
      face: cssVar(el, '--pet-face', '#fff4dc'),
      ear: cssVar(el, '--pet-ear', '#ef9f43'),
      detail: cssVar(el, '--pet-detail', '#6b4423'),
      blush: cssVar(el, '--pet-blush', '#ffb3c1'),
      accent: cssVar(el, '--pet-accent', '#e0574c'),
    };
  }

  function makePet(type, c) {
    const g = new THREE.Group();
    const mat = (color, opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.56, metalness: 0.02 }, opts));
    const ball = (parent, r, color, x, y, z, sx = 1, sy = 1, sz = 1, opts) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 28), mat(color, opts));
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); parent.add(m); return m;
    };
    const cone = (parent, r, h, color, x, y, z, rx = 0, rz = 0) => {
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 26), mat(color));
      m.position.set(x, y, z); m.rotation.set(rx, 0, rz); parent.add(m); return m;
    };
    const ring = (parent, r, tube, color, x, y, z, rx = 0) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 14, 44), mat(color));
      m.position.set(x, y, z); m.rotation.x = rx; parent.add(m); return m;
    };
    const dark = '#2b2b36';
    const eyes = [], ears = [], arms = [];

    // —— 头身一体的蛋形（QQ 宠物那种圆胖比例）——
    ball(g, 1, c.fur, 0, 0, 0, 1, 1.14, 0.94);
    ball(g, 0.95, type === 'pig' ? c.fur2 : c.face, 0, -0.42, 0.56, 0.68, 0.58, 0.52);

    // —— 小短手 + 小脚 ——
    const footColor = type === 'penguin' ? c.ear : type === 'dog' ? c.face : type === 'pig' ? c.ear : c.fur;
    for (const sx of [-1, 1]) {
      const a = ball(g, 0.31, c.fur, sx * 1.0, -0.12, 0.45, 0.5, 1.05, 0.56);
      a.rotation.z = sx * 0.24; arms.push(a);
      ball(g, 0.3, footColor, sx * 0.36, -1.06, 0.68, 0.92, 0.42, 1.15);
    }

    // —— 大眼睛（会眨）——
    for (const sx of [-1, 1]) {
      const eg = new THREE.Group();
      eg.position.set(sx * 0.31, 0.42, 0.9);
      g.add(eg);
      if (type === 'panda') ball(eg, 0.27, c.detail, sx * 0.02, 0.01, -0.06, 1.22, 1.3, 0.36);
      ball(eg, 0.2, '#ffffff', 0, 0, 0, 1, 1.16, 0.52);
      ball(eg, 0.112, dark, sx * 0.012, -0.012, 0.1, 1, 1.12, 0.62);
      ball(eg, 0.042, '#ffffff', -0.055, 0.085, 0.15);
      eyes.push(eg);
    }

    if (type === 'penguin') {
      cone(g, 0.17, 0.36, c.ear, 0, 0.12, 1.0, Math.PI / 2);                // 橙色小尖嘴
      cone(g, 0.075, 0.3, c.fur, -0.11, 1.2, 0.04, 0.24, 0.34);             // 呆毛
      cone(g, 0.06, 0.22, c.fur, 0.09, 1.22, 0.02, 0.14, -0.42);
      ring(g, 0.93, 0.1, c.accent, 0, -0.3, 0.03, Math.PI / 2);             // 红围巾
      const tail = ball(g, 0.28, c.accent, 0.72, -0.56, 0.62, 0.4, 0.85, 0.26);
      tail.rotation.z = 0.35;
    } else if (type === 'cat') {
      for (const sx of [-1, 1]) {
        ears.push(cone(g, 0.28, 0.5, c.ear, sx * 0.56, 1.02, -0.02, 0, -sx * 0.3));
        cone(g, 0.15, 0.3, c.blush, sx * 0.56, 1.03, 0.04, 0, -sx * 0.3);
      }
      ball(g, 0.18, c.face, 0, 0.08, 0.96, 1.5, 0.85, 0.42);
      ball(g, 0.055, c.detail, 0, 0.15, 1.03, 1.5, 0.8, 0.8);
      const t = ball(g, 0.22, c.fur, 0.88, -0.58, -0.5, 0.6, 1.5, 0.6);
      t.rotation.z = -0.5;
    } else if (type === 'bunny') {
      for (const sx of [-1, 1]) {
        const e = ball(g, 0.26, c.fur, sx * 0.28, 1.3, -0.02, 0.46, 2.1, 0.36);
        e.rotation.z = -sx * 0.12; ears.push(e);
        const i = ball(g, 0.26, c.blush, sx * 0.28, 1.32, 0.05, 0.3, 1.78, 0.2);
        i.rotation.z = -sx * 0.12;
      }
      ball(g, 0.18, c.face, 0, 0.08, 0.96, 1.4, 0.85, 0.42);
      ball(g, 0.052, c.detail, 0, 0.15, 1.03, 1.4, 0.8, 0.8);
    } else if (type === 'panda') {
      for (const sx of [-1, 1]) ball(g, 0.27, c.detail, sx * 0.6, 1.0, -0.08);
      ball(g, 0.18, c.face, 0, 0.08, 0.98, 1.3, 0.85, 0.42);
      ball(g, 0.055, c.detail, 0, 0.15, 1.05, 1.4, 0.85, 0.8);
    } else if (type === 'dog') {
      // 垂耳 + 白吻 + 黑鼻 + 吐舌头 + 项圈
      for (const sx of [-1, 1]) {
        const e = ball(g, 0.32, c.ear, sx * 0.96, 0.5, 0.08, 0.52, 1.58, 0.4);
        e.rotation.z = sx * 0.26; ears.push(e);
        const inner = ball(g, 0.32, c.blush, sx * 0.97, 0.48, 0.15, 0.3, 1.24, 0.2);
        inner.rotation.z = sx * 0.26;
      }
      ball(g, 0.27, c.face, 0, -0.02, 0.9, 1.3, 0.95, 0.56);
      ball(g, 0.098, '#2b2b36', 0, 0.1, 1.02, 1.3, 0.8, 0.62);
      ball(g, 0.1, '#ff8fa3', 0, -0.17, 0.98, 1.05, 1.25, 0.5);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.93, 0.15, 40, 1, true), mat(c.accent)); collar.position.set(0, -0.5, 0.02); g.add(collar);
      ball(g, 0.11, '#f6c453', 0, -0.6, 1.08, 1, 1, 0.42);
      const t = ball(g, 0.19, c.fur, 0.8, -0.52, -0.54, 0.5, 1.3, 0.5);
      t.rotation.z = -0.8;
    } else if (type === 'pig') {
      // 三角软耳 + 大鼻盘 + 卷尾巴
      for (const sx of [-1, 1]) {
        const pe = ball(g, 0.3, c.ear, sx * 0.66, 0.88, 0.04, 0.9, 0.78, 0.34);
        pe.rotation.z = sx * 0.42; ears.push(pe);
        const pi = ball(g, 0.3, c.blush, sx * 0.68, 0.88, 0.13, 0.5, 0.46, 0.2);
        pi.rotation.z = sx * 0.42;
      }
      ball(g, 0.37, c.ear, 0, -0.02, 0.9, 1.26, 0.92, 0.62);
      for (const sx of [-1, 1]) ball(g, 0.05, c.detail, sx * 0.13, -0.02, 1.12, 1, 1.3, 0.5);
      const t = ring(g, 0.15, 0.05, c.ear, 0.72, -0.5, -0.56, 0);
      t.rotation.set(0.3, 1.15, 0);
    } else {
      for (const sx of [-1, 1]) {
        ears.push(cone(g, 0.3, 0.74, c.ear, sx * 0.56, 1.1, -0.02, 0, -sx * 0.5));
        cone(g, 0.16, 0.42, c.face, sx * 0.56, 1.12, 0.04, 0, -sx * 0.5);
      }
      ball(g, 0.2, c.face, 0, 0.06, 0.96, 1.35, 0.9, 0.5);
      ball(g, 0.058, c.detail, 0, 0.14, 1.05, 1.4, 0.8, 0.8);
      const t = ball(g, 0.26, c.fur, 1.0, -0.52, -0.34, 0.5, 1.25, 0.5);
      t.rotation.z = -0.5;
    }

    for (const sx of [-1, 1]) ball(g, 0.15, c.blush, sx * 0.47, 0.02, 0.86, 1.1, 0.6, 0.22, { transparent: true, opacity: 0.85 });

    return { group: g, ears, eyes, arms };
  }

  function ensureScene() {
    const el = host();
    if (!el) return false;
    if (S.renderer) return true;

    const size = Math.max(64, Math.round(el.getBoundingClientRect().width || 94));
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(size, size, false);
    renderer.domElement.className = 'pet-canvas';
    renderer.domElement.style.opacity = '0';
    renderer.domElement.style.transition = 'opacity .35s ease';
    el.appendChild(renderer.domElement);
    const svg = el.querySelector('svg'); if (svg) svg.style.display = 'none';
    el.classList.add('pet-3d');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.42, 5.6);
    camera.lookAt(0, 0.02, 0);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7f74, 0.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.05); key.position.set(2.4, 3.6, 3.0); scene.add(key);
    const rim = new THREE.DirectionalLight(0xffe6c9, 0.55); rim.position.set(-2.6, 1.6, -2.2); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffffff, 0.22); fill.position.set(0, 0.5, 4); scene.add(fill);

    const pivot = new THREE.Group();
    scene.add(pivot);
    Object.assign(S, { renderer, scene, camera, pivot, ready: true });

    if(!el.dataset.pet3dBound){
    el.dataset.pet3dBound = '1';
    el.addEventListener('pointerdown', e => {
      // 拖动默认用来搬动宠物；按住 Shift 拖动才转身
      if (S.roam || !e.shiftKey) return;
      S.drag = true; S.dragging = false; S.x0 = e.clientX;
      try { el.setPointerCapture(e.pointerId); } catch {}
    });
    el.addEventListener('pointermove', e => {
      if (!S.drag) return;
      const dx = e.clientX - S.x0;
      if (Math.abs(dx) > 4) S.dragging = true;
      S.targetRotY = S.rotY + dx * 0.012;
    });
    const up = () => {
      if (S.dragging) { S.rotY = S.targetRotY; S.suppressClick = Date.now() + 150; }
      S.drag = false;
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('click', e => {
      if (S.suppressClick && Date.now() < S.suppressClick) { e.stopPropagation(); e.preventDefault(); return; }
      S.vel = 0.11;
    }, true);
    }

    let clock = new THREE.Clock();
    const tick = () => {
      requestAnimationFrame(tick);
      if (!S.pivot) return;
      const wrapEl = wrap();
      if (!wrapEl || wrapEl.hidden || document.hidden) return;
      const dt = Math.min(0.05, clock.getDelta());
      S.t += dt;
      S.rotY += (S.targetRotY - S.rotY) * 0.18;

      // —— 动作：挥手 / 转圈 / 跳舞 / 伸懒腰 / 张望 / 点头 / 蹦跳 ——
      let liftL = 0, liftR = 0, tilt = 0, spinAdd = 0, stretchY = 0, actBob = 0, actEnv = 0;
      if (S.act) {
        S.actT += dt;
        const p = Math.min(1, S.actT / S.actDur);
        const env = Math.sin(Math.PI * p);
        actEnv = env;
        const name = S.act;
        if (name === 'wave') {
          liftR = 1.55 * env; liftL = 0.28 * env;
          tilt = 0.07 * env * Math.sin(S.t * 2.4);
        } else if (name === 'dance') {
          liftL = liftR = 1.45 * env;
          tilt = Math.sin(S.t * 9) * 0.16 * env;
          spinAdd = Math.sin(S.t * 4.5) * 0.5 * env;
          actBob = Math.abs(Math.sin(S.t * 9)) * 0.14 * env;
          stretchY = Math.abs(Math.sin(S.t * 9)) * 0.04 * env;
        } else if (name === 'spin') {
          spinAdd = Math.PI * 2 * (1 - Math.pow(1 - p, 3));
        } else if (name === 'stretch') {
          liftL = liftR = 1.35 * env;
          stretchY = 0.18 * env;
          actBob = 0.07 * env;
        } else if (name === 'look') {
          spinAdd = Math.sin(S.t * 2.6) * 0.85 * env;
          tilt = Math.sin(S.t * 2.6) * 0.04 * env;
        } else if (name === 'nod') {
          tilt = Math.sin(S.t * 11) * 0.05 * env;
          actBob = -Math.abs(Math.sin(S.t * 11)) * 0.03 * env;
        } else if (name === 'hop') {
          actBob = Math.sin(Math.PI * p) * 0.3;
        }
        if (p >= 1) S.act = null;
      }

      const idle = Math.sin(S.t * 0.9) * 0.1;
      S.pivot.rotation.y = S.rotY + idle * 0.35 + spinAdd;
      S.pivot.rotation.x = -0.04 + Math.sin(S.t * 0.55) * 0.02;
      S.pivot.rotation.z = tilt;
      S.vel -= 0.03;
      S.hop = Math.max(0, S.hop + S.vel);
      const walkBob = S.walk ? Math.abs(Math.sin(S.t * 6.5)) * 0.1 * S.walk : 0;
      S.pivot.position.y = Math.sin(S.t * 1.25) * 0.045 + S.hop + walkBob + actBob;
      if (S.ears) S.ears.forEach((ear, i) => { if (ear) ear.rotation.x = Math.sin(S.t * 1.6 + i) * 0.06 + (S.walk ? Math.sin(S.t * 6.5 + i) * 0.05 : 0); });
      if (S.arms) S.arms.forEach((arm, i) => {
        if (!arm) return;
        const base = (i ? 1 : -1) * 0.34;
        const lf = i ? liftR : liftL;
        const wob = Math.sin(S.t * 1.5 + i * 1.2) * 0.07 * (1 - lf / 1.6);
        const extra = (i ? -1 : 1) * lf;
        const wave = (S.act === 'wave' && i === 1) ? Math.sin(S.t * 13) * 0.35 * actEnv : 0;
        arm.rotation.z = base + wob + extra + wave;
        arm.rotation.x = S.act === 'dance' ? Math.sin(S.t * 6.5 + i) * 0.3 * actEnv : 0;
      });
      if (S.eyes) {
        const ph = S.t % 3.6;
        const bl = ph > 3.32 ? Math.max(0.06, 1 - Math.sin((ph - 3.32) / 0.28 * Math.PI) * 1.06) : 1;
        S.moodScale += (S.moodTarget - S.moodScale) * 0.15;
        S.eyes.forEach(eg => { eg.scale.y = bl * S.moodScale; });
      }
      if (S.model) {
        if (S.spring || S.springV) {
          S.springV += -S.spring * 0.32 - S.springV * 0.22;
          S.spring += S.springV;
          if (Math.abs(S.spring) < 0.0015 && Math.abs(S.springV) < 0.0015) { S.spring = 0; S.springV = 0; }
        }
        const k = S.spring, bs = S.baseScale || 1;
        const sxz = bs * (1 - k * 0.13) * (1 - stretchY * 0.22);
        S.model.scale.set(sxz, bs * (1 + k * 0.19) * (1 + stretchY), sxz);
      }
      S.renderer.render(S.scene, S.camera);
      if (S.renderer.domElement.style.opacity !== '1') S.renderer.domElement.style.opacity = '1';
    };
    tick();

    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        if (!S.renderer) return;
        const w = Math.max(48, Math.round(el.getBoundingClientRect().width || 94));
        S.renderer.setSize(w, w, false);
      }).observe(el);
    }
    return true;
  }

  function buildModel() {
    if (!ensureScene()) return;
    if (S.model) { S.pivot.remove(S.model); S.model = null; }
    const box = wrap();
    const built = makePet((box && box.dataset.pet) || 'penguin', palette());
    const g = built.group;
    const bb = new THREE.Box3().setFromObject(g);
    const s = 2.7 / Math.max(0.001, bb.getSize(new THREE.Vector3()).y);
    g.scale.setScalar(s);
    S.baseScale = s;
    bb.setFromObject(g);
    const ctr = bb.getCenter(new THREE.Vector3());
    g.position.set(-ctr.x, -ctr.y, -ctr.z);
    S.pivot.add(g);
    S.model = g;
    S.ears = built.ears;
    S.eyes = built.eyes;
    S.arms = built.arms;
    S.petType = box ? box.dataset.pet : 'penguin';
    if (!S.shadow) {
      // 柔和落地阴影：径向渐变贴图，避免硬边圆盘
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      const ctx = cv.getContext('2d');
      const grd = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      grd.addColorStop(0, 'rgba(86,62,44,0.30)');
      grd.addColorStop(0.5, 'rgba(86,62,44,0.16)');
      grd.addColorStop(1, 'rgba(86,62,44,0)');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(cv);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
      sh.rotation.x = -Math.PI / 2; sh.position.set(0, -1.39, 0.14);
      S.pivot.add(sh); S.shadow = sh;
    }
  }

  function mount() {
    if (!THREE) return;
    const el = host();
    if (!el) return;
    // 图片模式（如 3D 熊猫 PNG）时，不挂载 three.js canvas，避免重叠
    if (el.querySelector('img')) {
      el.classList.remove('pet-3d');
      const cv = el.querySelector('canvas'); if (cv) cv.remove();
      return;
    }
    if (!el.querySelector('canvas')) {
      if (S.renderer) { try { S.renderer.dispose(); } catch {} S.renderer = null; S.scene = null; S.pivot = null; S.shadow = null; S.model = null; S.ears = null; S.eyes = null; S.arms = null; }
      if (!ensureScene()) return;
      buildModel();
      return;
    }
    const box = wrap();
    if (box && box.dataset.pet !== S.petType) buildModel();
  }
  const mood = name => { S.moodTarget = name === 'happy' ? 0.62 : name === 'sleepy' ? 0.1 : name === 'surprised' ? 1.3 : 1; };
  const spring = () => { S.springV = 0.85; };
  const roam = on => { S.roam = !!on; if (!on) S.walk = 0; };
  const face = dir => { S.targetRotY = (dir || 0) * 0.42; };
  const walk = on => { S.walk = on ? 1 : 0; };
  const ACTS = { wave: 2.2, spin: 1.15, dance: 2.6, stretch: 1.9, look: 2.8, nod: 1.5, hop: 0.9 };
  const act = name => {
    if (!ACTS[name]) return false;
    S.act = name; S.actT = 0; S.actDur = ACTS[name];
    if (name === 'hop') S.vel = 0.11;
    return true;
  };
  function loadExporter(cb){
    if (THREE && THREE.GLTFExporter) { cb(); return; }
    const sc = document.createElement('script');
    sc.src = 'gltf-exporter.js?v=20261208k';
    sc.onload = () => cb();
    sc.onerror = () => cb(new Error('exporter load failed'));
    document.head.appendChild(sc);
  }
  function exportGLB(){
    return new Promise((resolve, reject) => {
      if (!THREE || !S.model) { reject(new Error('model not ready')); return; }
      loadExporter(err => {
        if (err) { reject(err); return; }
        try {
          const clone = S.model.clone(true);
          const bs = S.baseScale || 1;
          clone.scale.set(bs, bs, bs);
          clone.rotation.set(0, 0, 0);
          clone.position.set(0, 0, 0);
          const box = new THREE.Box3().setFromObject(clone);
          const ctr = box.getCenter(new THREE.Vector3());
          clone.position.set(-ctr.x, -ctr.y, -ctr.z);
          new THREE.GLTFExporter().parse(clone, buf => {
            const bytes = new Uint8Array(buf);
            let bin = '';
            for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
            resolve(btoa(bin));
          }, { binary: true });
        } catch (e) { reject(e); }
      });
    });
  }
  window.HSK_PET3D = { mount, mood, spring, roam, face, walk, act, exportGLB };

  function start() {
    loadThree(() => {
      if (!host()) return;
      mount();
      if (window.MutationObserver) {
        new MutationObserver(() => buildModel()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else setTimeout(start, 250);
})();
