/**
 * Aetheria 10-Landmark Interactive 3D Campus + 2D Isometric SVG Fallback.
 * Zero purple-on-dark: Acoustics Lab spheres use antique brass (#e2c082) & celadon (#89dfd6).
 */

import * as THREE from 'three';

const LANDMARK_LAYOUT = [
  { id: 'dict', x: 0, z: -10.5, top: 7.2, sx: 450, sy: 175, w: 66, h: 68, roof: 'dome' },
  { id: 'piano', x: -10.5, z: -5, top: 12.2, sx: 235, sy: 230, w: 40, h: 102, roof: 'spire' },
  { id: 'metro', x: 10.5, z: -5, top: 12.6, sx: 665, sy: 230, w: 36, h: 112, roof: 'clock' },
  { id: 'ear', x: -13, z: 4.5, top: 5.5, sx: 145, sy: 345, w: 50, h: 48, roof: 'flat' },
  { id: 'fifth', x: 0, z: 0, top: 9.0, sx: 450, sy: 335, w: 52, h: 66, roof: 'dome' },
  { id: 'lab', x: 13, z: 4.5, top: 6.2, sx: 755, sy: 345, w: 50, h: 56, roof: 'flat' },
  { id: 'course', x: 0, z: 10.5, top: 6.2, sx: 450, sy: 472, w: 74, h: 36, roof: 'spire' },
  { id: 'repertoire', x: -7.5, z: 11, top: 7.6, sx: 265, sy: 455, w: 48, h: 58, roof: 'dome' },
  { id: 'intonation', x: 7.5, z: 11, top: 8.8, sx: 635, sy: 455, w: 36, h: 86, roof: 'spire' },
  { id: 'misol', x: 0, z: -15.5, top: 8.0, sx: 450, sy: 92, w: 68, h: 46, roof: 'dome' },
];

export function initAetheriaCampus({ getDict, onSelectLandmark, onToggleDayNight }) {
  const host = document.getElementById('sa-campus-stage');
  const mapSvg = document.getElementById('sa-map');
  const mapBox = document.getElementById('sa-mapbox');
  const infoEl = document.getElementById('sa-info');
  const modeSelect = document.getElementById('mode');
  if (!host || !mapSvg || !mapBox || !infoEl) return { setNight: () => {}, updateLabels: () => {} };

  let currentNight = 0.25;
  let hotId = null;

  function labelPair(id) {
    const lm = getDict().landmarks[id];
    return lm || [id, ''];
  }

  function renderSvgFallback() {
    mapSvg.setAttribute('viewBox', '0 0 900 570');
    const roads = [
      'M450 92L450 472',
      'M450 175L235 230L145 345L265 455L450 472L635 455L755 345L665 230Z',
      'M235 230L755 345',
      'M665 230L145 345',
    ];
    let art = `<defs><radialGradient id="sa-g"><stop stop-color="#225b66"/><stop offset="1" stop-color="#091d2b"/></radialGradient></defs>
      <path d="M450 26L890 300L450 562L10 300Z" fill="url(#sa-g)" stroke="#e2c082" stroke-opacity=".48"/>`;
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4;
      const r = 0.42 + ((i * 37) % 52) / 100;
      const tx = 450 + Math.cos(a) * r * 380;
      const ty = 305 + Math.sin(a) * r * 195;
      art += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${4 + (i % 4)}" fill="${i % 3 ? '#2c7263' : '#3c8f78'}" opacity=".72"/>`;
    }
    roads.forEach((p) => {
      art += `<path d="${p}" fill="none" stroke="#e2c08255" stroke-width="6" stroke-linejoin="round"/>
              <path class="sa-flow" d="${p}" fill="none" stroke="#f5d89e" stroke-width="2.5" stroke-linecap="round"/>`;
    });
    art += '<rect class="sa-dark" width="900" height="570" fill="#030a22"/>';
    for (let i = 0; i < 45; i++) {
      art += `<circle class="sa-star" cx="${(i * 173) % 900}" cy="${(i * 61) % 180}" r="${1 + (i % 3) * 0.45}" fill="#fff"/>`;
    }
    LANDMARK_LAYOUT.forEach(({ id, sx: x, sy: y, w, h, roof }) => {
      const [name, desc] = labelPair(id);
      const k = w / 2;
      const top = y - h;
      let win = '';
      for (let r = 12; r < h - 8; r += 16) {
        win += `<path d="M${x - w * 0.72} ${y + w * 0.1 - r}l${w * 0.52} ${w * 0.26}M${x + w * 0.2} ${y + w * 0.36 - r}l${w * 0.52} ${-w * 0.26}"/>`;
      }
      const cap =
        roof === 'dome'
          ? `<path d="M${x - k} ${top}a${k} ${k} 0 0 1 ${w} 0a${k} ${k / 3} 0 0 1 ${-w} 0Z" fill="#89dfd6"/><path d="M${x} ${top - k}v-12" stroke="#f5d89e" stroke-width="2.5"/>`
          : roof === 'spire'
            ? `<path d="M${x - w} ${top}L${x} ${top + k}L${x} ${top - w * 0.85}Z" fill="#e2c082"/><path d="M${x + w} ${top}L${x} ${top + k}L${x} ${top - w * 0.85}Z" fill="#a8834d"/>`
            : `<circle cx="${x}" cy="${top}" r="14" fill="#f5efe1" stroke="#a8834d" stroke-width="3"/><path d="M${x} ${top - 9}V${top}l7 4" stroke="#112836" stroke-width="2.5" fill="none"/>`;
      const pillW = Math.max(118, name.length * 14 + 26);
      art += `<g tabindex="0" role="button" data-id="${id}" aria-label="${name}: ${desc}">
        <ellipse cx="${x}" cy="${y + k}" rx="${w * 1.25}" ry="${k * 0.9}" fill="#0006"/>
        <path d="M${x - w} ${top}L${x} ${top + k}V${y + k}L${x - w} ${y}Z" fill="#27566d"/>
        <path d="M${x + w} ${top}L${x} ${top + k}V${y + k}L${x + w} ${y}Z" fill="#15364a"/>
        <path d="M${x} ${top - k}L${x + w} ${top}L${x} ${top + k}L${x - w} ${top}Z" fill="#c9a35f"/>
        <g class="sa-win">${win}</g>${cap}
        <rect x="${x - pillW / 2}" y="${y + k + 6}" width="${pillW}" height="24" rx="12" fill="#06131ee8" stroke="#e2c08288"/>
        <text x="${x}" y="${y + k + 22}">${name}</text>
      </g>`;
    });
    mapSvg.innerHTML = art;
    mapSvg.querySelectorAll('g[data-id]').forEach((g) => {
      const id = g.dataset.id;
      const enter = () => {
        const [n, d] = labelPair(id);
        infoEl.textContent = `${n} ｜ ${d}`;
      };
      g.onclick = () => onSelectLandmark(id);
      g.onpointerenter = enter;
      g.onfocus = enter;
      g.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectLandmark(id);
        }
      };
    });
  }

  let renderer = null;
  let stage3d = null;
  let tags = {};
  let tourBtn = null;
  let dnBtn = null;
  let tourTimer = null;
  let focusId = null;

  function init3D() {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      mapBox.hidden = false;
      return;
    }

    stage3d = document.createElement('div');
    stage3d.id = 'sa-3d';
    host.prepend(stage3d);
    stage3d.append(renderer.domElement);
    mapBox.hidden = true;
    renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio || 1));

    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(40, 1, 1, 320);
    const dimMats = [];
    const wins = [];
    const spinFns = [];
    const groups = {};

    const lit = (color, opts = {}) => new THREE.MeshBasicMaterial({ color, ...opts });
    const mat = (color) => {
      const m = lit(color);
      dimMats.push([m, m.color.clone()]);
      return m;
    };
    const edge = new THREE.LineBasicMaterial({ color: '#e2c082', transparent: true, opacity: 0.52 });
    const put = (parent, geo, m, x = 0, y = 0, z = 0, showEdge = true) => {
      const o = new THREE.Mesh(geo, m);
      o.position.set(x, y, z);
      if (showEdge) o.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), edge));
      parent.add(o);
      return o;
    };

    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const C = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
    const S = (r) => new THREE.SphereGeometry(r, 18, 12);
    const dome = (r) => new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const ring = (r, t) => new THREE.TorusGeometry(r, t, 8, 48);

    const winCanvas = document.createElement('canvas');
    winCanvas.width = winCanvas.height = 32;
    const wg = winCanvas.getContext('2d');
    wg.fillStyle = '#ffe19b';
    wg.fillRect(9, 8, 13, 17);
    const offMat = lit('#000', { visible: false });

    const addWindows = (p, w, h, d) => {
      const tex = new THREE.CanvasTexture(winCanvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, Math.round(w)), Math.max(1, Math.round(h * 0.78)));
      const wm = lit('#fff', { map: tex, transparent: true });
      wins.push(wm);
      put(p, B(w + 0.06, h * 0.84, d + 0.06), [wm, wm, offMat, offMat, wm, wm], 0, h / 2, 0, false);
    };

    const addTower = (p, w, h, d) => {
      put(p, B(w, h, d), ['#26566e', '#15364a', '#c9a35f', '#10212e', '#326a82', '#1d475e'].map(mat), 0, h / 2);
      addWindows(p, w, h, d);
    };

    // Main floating island deck
    put(scene, C(20.5, 21.8, 1.1, 48), mat('#184448'), 0, -0.55);
    for (let i = 0; i < 82; i++) {
      const a = i * 2.4;
      const r = 8 + ((i * 37) % 105) / 10;
      put(scene, new THREE.ConeGeometry(0.36, 1 + (i % 3) * 0.35, 6), mat(i % 3 ? '#2c7263' : '#43977c'), Math.cos(a) * r, 0.55, Math.sin(a) * r, false);
    }

    let pendulum = null;
    LANDMARK_LAYOUT.forEach(({ id, x, z, top }) => {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      p.userData.id = id;
      scene.add(p);
      groups[id] = p;

      if (id === 'dict') {
        addTower(p, 5.8, 3.6, 3.8);
        put(p, dome(1.9), mat('#89dfd6'), 0, 3.6);
      } else if (id === 'piano') {
        addTower(p, 2.5, 8.0, 2.5);
        put(p, new THREE.ConeGeometry(1.9, 3.0, 4), mat('#e2c082'), 0, 9.5).rotation.y = 0.785;
        for (let i = 0; i < 7; i++) {
          put(p, B(0.38, 0.14, 0.95), lit(i % 2 ? '#0e1f2c' : '#f5efe1'), -1.14 + i * 0.38, 0.1, 1.85, false);
        }
      } else if (id === 'metro') {
        addTower(p, 2.2, 8.4, 2.2);
        put(p, new THREE.ConeGeometry(1.6, 3.2, 4), mat('#a8834d'), 0, 10.0).rotation.y = 0.785;
        pendulum = new THREE.Group();
        pendulum.position.set(0, 4.4, 1.25);
        p.add(pendulum);
        put(pendulum, B(0.11, 3.2, 0.1), lit('#f5d89e'), 0, 1.6, 0, false);
        put(pendulum, S(0.32), lit('#f5d89e'), 0, 2.5, 0, false);
      } else if (id === 'ear') {
        put(p, C(2.4, 2.7, 2.6), mat('#26566e'), 0, 1.3);
        put(p, dome(2.4), mat('#c9a35f'), 0, 2.6).scale.y = 0.52;
        for (let i = 1; i <= 3; i++) {
          const o = put(p, ring(i * 0.85, 0.05), lit('#89dfd6', { transparent: true }), 0, 4.3, 0, false);
          o.rotation.x = Math.PI / 2;
          spinFns.push((t) => {
            const k = (t * 0.45 + i / 3) % 1;
            o.scale.setScalar(0.4 + k);
            o.material.opacity = 1 - k;
          });
        }
      } else if (id === 'fifth') {
        put(p, C(2.1, 2.5, 4.0), mat('#326a82'), 0, 2.0);
        put(p, dome(2.1), mat('#89dfd6'), 0, 4.0);
        const o = new THREE.Group();
        o.position.y = 6.7;
        o.rotation.x = 0.25;
        p.add(o);
        put(o, ring(3.0, 0.055), lit('#f5d89e'), 0, 0, 0, false).rotation.x = Math.PI / 2;
        for (let i = 0; i < 12; i++) {
          put(o, S(i ? 0.19 : 0.36), lit(i ? '#f5d89e' : '#89dfd6'), Math.cos(i * 0.5236) * 3, 0, Math.sin(i * 0.5236) * 3, false);
        }
        spinFns.push((t) => { o.rotation.y = t * 0.25; });
      } else if (id === 'lab') {
        addTower(p, 3.8, 3.0, 3.2);
        // Brass & Celadon harmonic oscillators (NO purple!)
        [-0.9, 0.9].forEach((dx, i) => {
          const orbNode = put(p, S(0.54), lit(i ? '#e2c082' : '#89dfd6'), dx, 4.0, 0, false);
          spinFns.push((t) => { orbNode.position.y = 4.0 + Math.sin(t * (3 + i * 0.3)) * 0.68; });
        });
      } else if (id === 'repertoire') {
        // Atrium Silentii — Archive pavilion with floating brass astrolabe
        addTower(p, 3.4, 3.2, 3.2);
        put(p, dome(1.6), mat('#e2c082'), 0, 3.2).scale.y = 0.7;
        const r = put(p, ring(1.85, 0.055), lit('#89dfd6'), 0, 5.2, 0, false);
        spinFns.push((t) => { r.rotation.set(0.5, t * 0.55, 0.2); });
      } else if (id === 'intonation') {
        // Speculum Boreale — Tall celadon frost crystal spire
        put(p, C(1.1, 1.8, 4.4, 8), mat('#1f4d62'), 0, 2.2);
        const crystal = put(p, new THREE.OctahedronGeometry(1.1), lit('#89dfd6', { transparent: true, opacity: 0.92 }), 0, 6.2, 0);
        crystal.scale.set(0.65, 1.65, 0.65);
        spinFns.push((t) => { crystal.rotation.y = t * 0.45; });
      } else if (id === 'misol') {
        // MISOL Concert Hall — Bronze 7-ring sanctuary
        addTower(p, 6.2, 2.8, 3.8);
        put(p, dome(2.3), mat('#e2c082'), 0, 2.8).scale.y = 0.65;
        const halo = put(p, ring(2.6, 0.06), lit('#f5d89e'), 0, 5.0, 0, false);
        halo.rotation.x = 1.2;
        spinFns.push((t) => { halo.rotation.z = t * 0.28; });
      } else {
        // Mentor Court
        addTower(p, 6.0, 2.4, 3.4);
        const roof = put(p, new THREE.ConeGeometry(3.8, 2.2, 4), mat('#e2c082'), 0, 3.5);
        roof.rotation.y = 0.785;
        roof.scale.z = 0.62;
      }

      if (id !== 'fifth') {
        const len = Math.hypot(x, z);
        put(scene, B(0.42, 0.06, len), lit('#8f7a53'), x / 2, 0.04, z / 2, false).rotation.y = Math.atan2(x, z);
        for (let i = 0; i < 2; i++) {
          const pulse = put(scene, S(0.16), lit('#f5d89e'), 0, 0.28, 0, false);
          spinFns.push((t) => {
            const k = (t * 0.16 + i / 2) % 1;
            pulse.position.set(x * k, 0.28, z * k);
          });
        }
      }

      const tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'sa-tag';
      tag.textContent = labelPair(id)[0];
      stage3d.append(tag);
      tags[id] = { tag, at: V(x, top, z) };
      tag.onclick = () => focusAndOpen(id);
      tag.onpointerenter = () => hover(id);
      tag.onfocus = () => hover(id);
    });

    // Orbiting airship beacons
    for (let i = 0; i < 6; i++) {
      const o = new THREE.Group();
      scene.add(o);
      const body = put(o, new THREE.ConeGeometry(0.28, 1.2, 5), lit(i % 2 ? '#e2c082' : '#89dfd6'), 0, 0, 0, false);
      body.rotation.x = Math.PI / 2;
      put(o, B(0.06, 0.06, 2.8), lit(i % 2 ? '#e2c082' : '#89dfd6', { transparent: true, opacity: 0.35 }), 0, 0, -1.9, false);
      const r = 16 + i * 1.7;
      const y = 9 + (i % 3) * 2.2;
      const v = (i % 2 ? 1 : -1) * (0.11 + i * 0.014);
      spinFns.push((t) => {
        const a = t * v + i * 1.6;
        o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        o.lookAt(Math.cos(a + v) * r, y, Math.sin(a + v) * r);
      });
    }

    const pts = [];
    for (let i = 0; i < 380; i++) {
      const a = i * 2.39;
      pts.push(Math.cos(a) * 92, 8 + ((i * 7) % 58), Math.sin(a) * 92);
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)),
      new THREE.PointsMaterial({ color: '#fff', size: 0.48, transparent: true })
    );
    scene.add(stars);

    tourBtn = document.createElement('button');
    tourBtn.type = 'button';
    tourBtn.className = 'sa-ctl';
    tourBtn.style.left = '12px';
    tourBtn.textContent = getDict().campusTourBtn;
    tourBtn.onclick = startTour;

    dnBtn = document.createElement('button');
    dnBtn.type = 'button';
    dnBtn.className = 'sa-ctl';
    dnBtn.style.right = '12px';
    dnBtn.textContent = getDict().campusDayNightBtn;
    dnBtn.onclick = () => onToggleDayNight(currentNight < 0.5);

    stage3d.append(tourBtn, dnBtn);

    let theta = 0.32;
    let dist = 48;
    let seen = false;
    let down = null;
    let dragged = false;
    let last = 0;
    let clock = 0;
    const look = V(0, 2, 0);
    const targetLook = V(0, 2, 0);
    const proj = V(0, 0, 0);
    const ray = new THREE.Raycaster();
    const el = renderer.domElement;

    function hover(id) {
      hotId = id;
      Object.entries(tags).forEach(([k, v]) => v.tag.classList.toggle('is-hot', k === id));
      if (id) {
        const [n, d] = labelPair(id);
        infoEl.textContent = `${n} ｜ ${d}`;
      } else {
        infoEl.textContent = getDict().campusHintDefault;
      }
    }

    function stopTour() {
      if (tourTimer) {
        clearTimeout(tourTimer);
        clearInterval(tourTimer);
        tourTimer = null;
      }
      focusId = null;
    }

    function focusAndOpen(id) {
      stopTour();
      focusId = id;
      hover(id);
      tourTimer = window.setTimeout(() => {
        focusId = null;
        onSelectLandmark(id);
      }, 650);
    }

    function startTour() {
      stopTour();
      let i = 0;
      const step = () => {
        if (i >= LANDMARK_LAYOUT.length) {
          stopTour();
          hover(null);
          return;
        }
        focusId = LANDMARK_LAYOUT[i++].id;
        hover(focusId);
      };
      step();
      tourTimer = window.setInterval(step, 2600);
    }

    const pick = (e) => {
      const r = el.getBoundingClientRect();
      ray.setFromCamera({ x: ((e.clientX - r.left) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.top) / r.height) * 2 }, cam);
      const hit = ray.intersectObjects(Object.values(groups), true)[0];
      let o = hit && hit.object;
      while (o && !o.userData.id) o = o.parent;
      return o && o.userData.id;
    };

    el.addEventListener('pointerdown', (e) => {
      stopTour();
      down = { x: e.clientX, t: theta };
      dragged = false;
      el.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (down) {
        const dx = e.clientX - down.x;
        if (Math.abs(dx) > 6) dragged = true;
        if (dragged) theta = down.t - dx * 0.008;
      } else {
        const id = pick(e);
        el.style.cursor = id ? 'pointer' : 'grab';
        if (id) hover(id);
        else if (hotId) hover(null);
      }
    });
    el.addEventListener('pointerup', (e) => {
      if (down && !dragged) {
        const id = pick(e);
        if (id) focusAndOpen(id);
      }
      down = null;
    });
    el.addEventListener('pointercancel', () => { down = null; });

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stage3d);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const animate = (ms) => {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      if (!seen || document.hidden || stage3d.hidden) return;
      const still = mq.matches || modeSelect?.value === 'low';
      if (!still) {
        clock += dt;
        if (!down && !focusId && !hotId) theta += dt * 0.045;
      }

      const W = stage3d.clientWidth || 1;
      const H = stage3d.clientHeight || 1;
      const pr = renderer.getPixelRatio();
      if (el.width !== Math.floor(W * pr) || el.height !== Math.floor(H * pr)) {
        renderer.setSize(W, H, false);
        cam.aspect = W / H;
        cam.updateProjectionMatrix();
      }

      stage3d.style.setProperty('--night', String(currentNight));
      dimMats.forEach(([m, base]) => m.color.copy(base).multiplyScalar(1 - currentNight * 0.62));
      wins.forEach((m) => { m.opacity = 0.28 + currentNight * 0.72; });
      stars.material.opacity = currentNight;

      const f = focusId && groups[focusId]?.position;
      targetLook.set(f ? f.x : 0, f ? 4 : 2, f ? f.z : 0);
      const ease = still ? 1 : 1 - Math.pow(0.025, dt);
      look.lerp(targetLook, ease);
      const desiredDist = f ? 24 : Math.max(46, 52 / Math.min(cam.aspect, 1.25));
      dist += (desiredDist - dist) * ease;

      cam.position.set(look.x + Math.sin(theta) * dist, look.y + dist * 0.56, look.z + Math.cos(theta) * dist);
      cam.lookAt(look);

      spinFns.forEach((fn) => fn(clock));
      if (pendulum) pendulum.rotation.z = Math.sin(clock * 3.8) * 0.42;
      Object.entries(groups).forEach(([id, g]) => {
        g.position.y += ((id === hotId ? 0.65 : 0) - g.position.y) * 0.14;
      });

      renderer.render(scene, cam);

      Object.entries(tags).forEach(([, { tag, at }]) => {
        proj.copy(at).project(cam);
        tag.style.left = `${Math.max(10, Math.min(90, (proj.x + 1) * 50))}%`;
        tag.style.top = `${Math.max(12, Math.min(88, (1 - proj.y) * 50))}%`;
        tag.style.zIndex = String(Math.round((1 - proj.z) * 100) + 5);
      });
    };
    requestAnimationFrame(animate);
  }

  function syncMode() {
    const low = modeSelect?.value === 'low' || !renderer;
    if (stage3d) stage3d.hidden = low;
    mapBox.hidden = !low;
  }

  renderSvgFallback();
  init3D();
  syncMode();
  modeSelect?.addEventListener('change', syncMode);

  return {
    setNight: (night) => {
      currentNight = night;
      mapSvg.style.setProperty('--night', String(night));
      if (stage3d) stage3d.style.setProperty('--night', String(night));
    },
    updateLabels: () => {
      renderSvgFallback();
      if (tourBtn) tourBtn.textContent = getDict().campusTourBtn;
      if (dnBtn) dnBtn.textContent = getDict().campusDayNightBtn;
      Object.entries(tags).forEach(([id, { tag }]) => {
        tag.textContent = labelPair(id)[0];
      });
      if (hotId) {
        const [n, d] = labelPair(hotId);
        infoEl.textContent = `${n} ｜ ${d}`;
      } else {
        infoEl.textContent = getDict().campusHintDefault;
      }
    },
  };
}
