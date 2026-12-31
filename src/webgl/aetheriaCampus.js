/**
 * Aetheria 10-Landmark Cinematic PBR 3D Campus + Zero-Jump Side Preview Drawer + Non-Overlapping 2D SVG Fallback.
 * Features:
 * - MeshStandardMaterial / MeshPhysicalMaterial with dynamic sun/moon arc, hemisphere fill, rim light & FogExp2
 * - Sculpted tapered floating rock island underside, 3 cascading waterfalls, 2 rotating mist rings
 * - Emissive glowing lantern windows synchronized with SkyClock (Live / 2-Min Cycle / Manual)
 * - Zero-jump interaction: clicking any landmark smoothly focuses the camera and opens #campus-drawer inside the frame
 * - Zero purple-on-dark: Acoustics Lab spheres use antique brass (#e2c082) & celadon (#89dfd6)
 */

import * as THREE from 'three';

const LANDMARK_LAYOUT = [
  { id: 'misol', x: 0, z: -15.6, top: 9.2, sx: 490, sy: 108, w: 66, h: 42, roof: 'dome' },
  { id: 'dict', x: -8.6, z: -9.8, top: 7.8, sx: 280, sy: 192, w: 56, h: 52, roof: 'dome' },
  { id: 'lab', x: 9.2, z: -9.2, top: 7.0, sx: 700, sy: 192, w: 50, h: 46, roof: 'flat' },
  { id: 'piano', x: -14.2, z: -1.5, top: 12.6, sx: 145, sy: 318, w: 38, h: 92, roof: 'spire' },
  { id: 'fifth', x: 0, z: 0.4, top: 10.6, sx: 490, sy: 326, w: 54, h: 60, roof: 'dome' },
  { id: 'metro', x: 14.2, z: -1.5, top: 13.0, sx: 835, sy: 318, w: 36, h: 98, roof: 'clock' },
  { id: 'ear', x: -12.6, z: 7.2, top: 6.2, sx: 215, sy: 454, w: 48, h: 44, roof: 'flat' },
  { id: 'intonation', x: 12.2, z: 7.4, top: 9.8, sx: 765, sy: 454, w: 36, h: 78, roof: 'spire' },
  { id: 'repertoire', x: -4.8, z: 13.0, top: 7.6, sx: 375, sy: 542, w: 46, h: 48, roof: 'dome' },
  { id: 'course', x: 5.2, z: 13.0, top: 6.6, sx: 615, sy: 542, w: 54, h: 36, roof: 'spire' },
];

export function initAetheriaCampus({ getDict, skyClock, onNavigateLandmark }) {
  const host = document.getElementById('sa-campus-stage');
  const mapSvg = document.getElementById('sa-map');
  const mapBox = document.getElementById('sa-mapbox');
  const infoEl = document.getElementById('sa-info');
  const modeSelect = document.getElementById('mode');

  const drawer = document.getElementById('campus-drawer');
  const drawerKicker = document.getElementById('campus-drawer-kicker');
  const drawerTitle = document.getElementById('campus-drawer-title');
  const drawerDesc = document.getElementById('campus-drawer-desc');
  const drawerGoBtn = document.getElementById('campus-drawer-go');
  const drawerCloseBtn = document.getElementById('campus-drawer-close');

  if (!host || !mapSvg || !mapBox || !infoEl) return { updateLabels: () => {} };

  let currentClock = skyClock.getState();
  let hotId = null;
  let selectedId = null;

  function labelPair(id) {
    return getDict().landmarks[id] || [id, ''];
  }

  function ctaLabelFor(id) {
    const d = getDict();
    if (id === 'dict' || id === 'repertoire' || id === 'intonation') return d.drawerOpenHall;
    if (id === 'course') return d.drawerViewCourse;
    if (id === 'misol') return d.drawerViewMisol;
    return d.drawerEnterStudio;
  }

  function openPreviewDrawer(id) {
    selectedId = id;
    const [name, desc] = labelPair(id);
    if (drawerKicker) drawerKicker.textContent = `AETHERIA · ${id.toUpperCase()}`;
    if (drawerTitle) drawerTitle.textContent = name;
    if (drawerDesc) drawerDesc.textContent = desc;
    if (drawerGoBtn) drawerGoBtn.textContent = ctaLabelFor(id);
    if (drawerCloseBtn) drawerCloseBtn.textContent = getDict().drawerClose;
    if (drawer) drawer.hidden = false;
    infoEl.textContent = `${name} ｜ ${desc}`;
  }

  function closePreviewDrawer() {
    selectedId = null;
    if (drawer) drawer.hidden = true;
    focusId = null;
    infoEl.textContent = getDict().campusHintDefault;
  }

  drawerGoBtn?.addEventListener('click', () => {
    if (selectedId) onNavigateLandmark(selectedId);
  });
  drawerCloseBtn?.addEventListener('click', closePreviewDrawer);

  function renderSvgFallback() {
    mapSvg.setAttribute('viewBox', '0 0 980 620');
    const roads = [
      'M490 108L490 326',
      'M280 192L490 108L700 192L835 318L765 454L615 542L375 542L215 454L145 318Z',
      'M145 318L835 318',
      'M280 192L615 542',
      'M700 192L375 542',
    ];
    let art = `<defs><radialGradient id="sa-g"><stop stop-color="#225b66"/><stop offset="1" stop-color="#081a27"/></radialGradient></defs>
      <path d="M490 22L960 320L490 610L20 320Z" fill="url(#sa-g)" stroke="#e2c082" stroke-opacity=".48"/>`;
    for (let i = 0; i < 42; i++) {
      const a = i * 2.4;
      const r = 0.42 + ((i * 37) % 52) / 100;
      const tx = 490 + Math.cos(a) * r * 410;
      const ty = 325 + Math.sin(a) * r * 225;
      art += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="${4 + (i % 4)}" fill="${i % 3 ? '#2c7263' : '#3c8f78'}" opacity=".7"/>`;
    }
    roads.forEach((p) => {
      art += `<path d="${p}" fill="none" stroke="#e2c08250" stroke-width="5.5" stroke-linejoin="round"/>
              <path class="sa-flow" d="${p}" fill="none" stroke="#f5d89e" stroke-width="2.4" stroke-linecap="round"/>`;
    });
    art += '<rect class="sa-dark" width="980" height="620" fill="#030a22"/>';
    for (let i = 0; i < 50; i++) {
      art += `<circle class="sa-star" cx="${(i * 193) % 980}" cy="${(i * 67) % 190}" r="${1 + (i % 3) * 0.45}" fill="#fff"/>`;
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
            : `<circle cx="${x}" cy="${top}" r="13" fill="#f5efe1" stroke="#a8834d" stroke-width="3"/><path d="M${x} ${top - 8}V${top}l6 4" stroke="#112836" stroke-width="2.2" fill="none"/>`;
      const pillW = Math.max(114, Math.min(180, name.length * 14 + 24));
      art += `<g tabindex="0" role="button" data-id="${id}" aria-label="${name}: ${desc}">
        <ellipse cx="${x}" cy="${y + k}" rx="${w * 1.25}" ry="${k * 0.85}" fill="#0006"/>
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
      g.onclick = () => openPreviewDrawer(id);
      g.onpointerenter = enter;
      g.onfocus = enter;
      g.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openPreviewDrawer(id);
        }
      };
    });
  }

  let renderer = null;
  let stage3d = null;
  let tags = {};
  let tourBtn = null;
  let cycleBtn = null;
  let tourTimer = null;
  let focusId = null;

  function init3D() {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      mapBox.hidden = false;
      return;
    }

    stage3d = document.createElement('div');
    stage3d.id = 'sa-3d';
    host.prepend(stage3d);
    stage3d.append(renderer.domElement);
    mapBox.hidden = true;
    renderer.setPixelRatio(Math.min(1.65, window.devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(0x163447, 0.0095);
    scene.fog = fog;
    const cam = new THREE.PerspectiveCamera(38, 1, 1, 340);

    // Dynamic Solar PBR Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xcbe8f2, 0x1a3846, 1.15);
    const sunLight = new THREE.DirectionalLight(0xffe2ab, 2.1);
    sunLight.position.set(28, 36, 22);
    const rimLight = new THREE.DirectionalLight(0x89dfd6, 0.9);
    rimLight.position.set(-28, 18, -24);
    scene.add(hemiLight, sunLight, rimLight);

    const wins = [];
    const spinFns = [];
    const groups = {};

    const pbr = (color, opts = {}) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: opts.roughness ?? 0.62,
        metalness: opts.metalness ?? 0.14,
        ...opts,
      });

    const brassMat = pbr(0xe2c082, { metalness: 0.72, roughness: 0.28, emissive: 0x3b2a10, emissiveIntensity: 0.18 });
    const bronzeDark = pbr(0x9b7740, { metalness: 0.68, roughness: 0.36 });
    const stoneLight = pbr(0x3a6c82, { roughness: 0.7, metalness: 0.08 });
    const stoneDark = pbr(0x1c3d50, { roughness: 0.76, metalness: 0.1 });
    const stoneTrim = pbr(0x285469, { roughness: 0.66, metalness: 0.12 });
    const celadonGlass = new THREE.MeshPhysicalMaterial({
      color: 0x72dad0,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.75,
      emissive: 0x124e52,
      emissiveIntensity: 0.42,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: '#e2c082', transparent: true, opacity: 0.28 });

    const put = (parent, geo, mat, x = 0, y = 0, z = 0, showEdge = false) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      if (showEdge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat));
      parent.add(m);
      return m;
    };

    const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    const C = (a, b, h, n = 16) => new THREE.CylinderGeometry(a, b, h, n);
    const S = (r) => new THREE.SphereGeometry(r, 20, 14);
    const dome = (r) => new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const ring = (r, t) => new THREE.TorusGeometry(r, t, 10, 64);

    // Emissive warm lantern windows texture
    const winCanvas = document.createElement('canvas');
    winCanvas.width = winCanvas.height = 64;
    const wg = winCanvas.getContext('2d');
    wg.clearRect(0, 0, 64, 64);
    wg.fillStyle = '#ffe5a3';
    wg.fillRect(18, 12, 28, 38);
    wg.fillStyle = '#fff8e0';
    wg.fillRect(24, 18, 16, 22);
    const offMat = new THREE.MeshBasicMaterial({ visible: false });

    const addWindows = (p, w, h, d) => {
      const tex = new THREE.CanvasTexture(winCanvas);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(Math.max(1, Math.round(w * 0.9)), Math.max(1, Math.round(h * 0.72)));
      const wm = new THREE.MeshStandardMaterial({
        color: 0xffe49e,
        emissive: 0xffc663,
        emissiveMap: tex,
        emissiveIntensity: 0.7,
        map: tex,
        transparent: true,
        opacity: 0.92,
      });
      wins.push(wm);
      put(p, B(w + 0.08, h * 0.82, d + 0.08), [wm, wm, offMat, offMat, wm, wm], 0, h / 2, 0, false);
    };

    const addTower = (p, w, h, d) => {
      put(p, B(w, h, d), [stoneLight, stoneDark, brassMat, stoneDark, stoneTrim, stoneDark], 0, h / 2, 0, true);
      // Cornice band
      put(p, B(w + 0.42, 0.28, d + 0.42), brassMat, 0, h - 0.14, 0);
      addWindows(p, w, h, d);
    };

    // Sculpted Floating Island Base: terraced stone deck + brass rim + tapered cliff underside
    put(scene, C(21.2, 22.0, 1.0, 48), pbr(0x163d44, { roughness: 0.8 }), 0, -0.5, 0);
    put(scene, C(21.5, 21.5, 0.22, 48), brassMat, 0, -0.05, 0);
    put(scene, C(16.8, 17.4, 0.35, 36), pbr(0x1f4f58, { roughness: 0.74 }), 0, 0.04, 0);
    // Tapered floating rock underside
    const cliff = put(scene, C(20.6, 2.2, 13.5, 11), pbr(0x102733, { roughness: 0.92, flatShading: true }), 0, -7.7, 0);
    cliff.rotation.y = 0.4;
    put(scene, C(11.5, 1.0, 8.2, 9), pbr(0x0b1c26, { roughness: 0.95, flatShading: true }), -4.5, -6.5, 3.0);
    put(scene, C(9.0, 0.8, 7.2, 8), pbr(0x0d212c, { roughness: 0.95, flatShading: true }), 5.8, -5.8, -2.5);

    // 3 cascading translucent waterfalls off the rim
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x89dfd6,
      transparent: true,
      opacity: 0.46,
      roughness: 0.15,
      emissive: 0x20686e,
      emissiveIntensity: 0.35,
    });
    [0.65, 2.55, 4.4].forEach((ang, i) => {
      const wf = put(scene, B(1.8, 11 + i * 2, 0.18), waterMat, Math.cos(ang) * 21.1, -6.0 - i, Math.sin(ang) * 21.1);
      wf.rotation.y = -ang + Math.PI / 2;
      spinFns.push((t) => {
        wf.material.opacity = 0.36 + 0.12 * Math.sin(t * 2.5 + i);
      });
    });

    // 2 slowly rotating mist rings orbiting beneath the island
    const mist1 = put(scene, ring(25.5, 0.9), new THREE.MeshBasicMaterial({ color: 0xcbe8ee, transparent: true, opacity: 0.10 }), 0, -3.5, 0);
    mist1.rotation.x = Math.PI / 2;
    const mist2 = put(scene, ring(31.0, 1.2), new THREE.MeshBasicMaterial({ color: 0xe2c082, transparent: true, opacity: 0.06 }), 0, -6.8, 0);
    mist2.rotation.x = Math.PI / 2;
    spinFns.push((t) => {
      mist1.rotation.z = t * 0.04;
      mist2.rotation.z = -t * 0.025;
    });

    // Stylized emerald pine clusters around courtyard
    const treeDark = pbr(0x1f5b52, { roughness: 0.85, flatShading: true });
    const treeLight = pbr(0x327e6c, { roughness: 0.8, flatShading: true });
    for (let i = 0; i < 68; i++) {
      const a = i * 2.39;
      const r = 13.5 + ((i * 37) % 62) / 10;
      const tx = Math.cos(a) * r;
      const tz = Math.sin(a) * r;
      put(scene, new THREE.ConeGeometry(0.42, 1.2 + (i % 3) * 0.38, 6), i % 3 ? treeDark : treeLight, tx, 0.72, tz);
    }

    let pendulum = null;
    LANDMARK_LAYOUT.forEach(({ id, x, z, top }) => {
      const p = new THREE.Group();
      p.position.set(x, 0, z);
      p.userData.id = id;
      scene.add(p);
      groups[id] = p;

      if (id === 'dict') {
        // Grand circular celestial library
        put(p, C(3.1, 3.4, 3.2, 20), stoneLight, 0, 1.6);
        addWindows(p, 4.6, 2.8, 4.6);
        put(p, dome(2.8), celadonGlass, 0, 3.2);
        put(p, ring(3.15, 0.12), brassMat, 0, 3.2).rotation.x = Math.PI / 2;
        put(p, C(0.1, 0.16, 1.5, 8), brassMat, 0, 6.2);
      } else if (id === 'piano') {
        addTower(p, 2.6, 8.2, 2.6);
        put(p, new THREE.ConeGeometry(2.0, 3.2, 4), brassMat, 0, 9.8).rotation.y = 0.785;
        for (let i = 0; i < 7; i++) {
          put(p, B(0.38, 0.16, 1.0), pbr(i % 2 ? 0x0e1f2c : 0xf5efe1, { roughness: 0.35 }), -1.14 + i * 0.38, 0.15, 1.9);
        }
      } else if (id === 'metro') {
        addTower(p, 2.3, 8.8, 2.3);
        put(p, new THREE.ConeGeometry(1.75, 3.4, 4), bronzeDark, 0, 10.5).rotation.y = 0.785;
        pendulum = new THREE.Group();
        pendulum.position.set(0, 4.8, 1.32);
        p.add(pendulum);
        put(pendulum, B(0.11, 3.4, 0.1), brassMat, 0, 1.7, 0);
        put(pendulum, S(0.34), brassMat, 0, 2.6, 0);
      } else if (id === 'ear') {
        put(p, C(2.5, 2.8, 2.6, 20), stoneTrim, 0, 1.3);
        put(p, dome(2.5), brassMat, 0, 2.6).scale.y = 0.56;
        for (let i = 1; i <= 3; i++) {
          const o = put(p, ring(i * 0.85, 0.055), new THREE.MeshBasicMaterial({ color: 0x89dfd6, transparent: true }), 0, 4.4, 0);
          o.rotation.x = Math.PI / 2;
          spinFns.push((t) => {
            const k = (t * 0.45 + i / 3) % 1;
            o.scale.setScalar(0.45 + k);
            o.material.opacity = (1 - k) * 0.9;
          });
        }
      } else if (id === 'fifth') {
        // Central Observatory
        put(p, C(2.5, 3.0, 4.2, 24), stoneLight, 0, 2.1);
        put(p, ring(2.85, 0.14), brassMat, 0, 4.1).rotation.x = Math.PI / 2;
        put(p, dome(2.4), celadonGlass, 0, 4.2);
        const o = new THREE.Group();
        o.position.y = 7.3;
        o.rotation.x = 0.25;
        p.add(o);
        put(o, ring(3.3, 0.06), brassMat, 0, 0, 0).rotation.x = Math.PI / 2;
        for (let i = 0; i < 12; i++) {
          put(o, S(i ? 0.19 : 0.36), i ? brassMat : celadonGlass, Math.cos(i * 0.5236) * 3.3, 0, Math.sin(i * 0.5236) * 3.3);
        }
        spinFns.push((t) => { o.rotation.y = t * 0.28; });
      } else if (id === 'lab') {
        // Brass & Celadon harmonic oscillators (NO purple!)
        addTower(p, 4.0, 3.0, 3.2);
        [-0.95, 0.95].forEach((dx, i) => {
          const orbNode = put(p, S(0.55), i ? brassMat : celadonGlass, dx, 4.2, 0);
          spinFns.push((t) => { orbNode.position.y = 4.2 + Math.sin(t * (2.8 + i * 0.32)) * 0.65; });
        });
      } else if (id === 'repertoire') {
        addTower(p, 3.6, 3.2, 3.2);
        put(p, dome(1.7), brassMat, 0, 3.2).scale.y = 0.68;
        const r = put(p, ring(1.9, 0.06), celadonGlass, 0, 5.4, 0);
        const r2 = put(p, ring(1.4, 0.045), brassMat, 0, 5.4, 0);
        spinFns.push((t) => {
          r.rotation.set(0.5, t * 0.55, 0.2);
          r2.rotation.set(1.1, -t * 0.42, 0.3);
        });
      } else if (id === 'intonation') {
        put(p, C(1.2, 1.9, 4.4, 8), stoneTrim, 0, 2.2);
        const crystal = put(p, new THREE.OctahedronGeometry(1.15), celadonGlass, 0, 6.4, 0);
        crystal.scale.set(0.68, 1.72, 0.68);
        const halo = put(p, ring(1.7, 0.05), brassMat, 0, 6.1, 0);
        halo.rotation.x = Math.PI / 2;
        spinFns.push((t) => {
          crystal.rotation.y = t * 0.48;
          halo.rotation.z = -t * 0.2;
        });
      } else if (id === 'misol') {
        // Bronze 7-ring concert hall sanctuary
        addTower(p, 6.6, 2.9, 3.9);
        put(p, dome(2.4), bronzeDark, 0, 2.9).scale.y = 0.68;
        const halo = put(p, ring(2.8, 0.065), brassMat, 0, 5.3, 0);
        halo.rotation.x = 1.15;
        const halo2 = put(p, ring(2.2, 0.04), celadonGlass, 0, 5.3, 0);
        halo2.rotation.x = 0.45;
        spinFns.push((t) => {
          halo.rotation.z = t * 0.28;
          halo2.rotation.y = -t * 0.35;
        });
      } else {
        // Mentor Court
        addTower(p, 5.8, 2.4, 3.4);
        const roof = put(p, new THREE.ConeGeometry(3.8, 2.2, 4), brassMat, 0, 3.5);
        roof.rotation.y = 0.785;
        roof.scale.z = 0.64;
      }

      if (id !== 'fifth') {
        const len = Math.hypot(x, z);
        const road = put(scene, B(0.46, 0.07, len), pbr(0x8f7a53, { roughness: 0.7 }), x / 2, 0.16, z / 2);
        road.rotation.y = Math.atan2(x, z);
        for (let i = 0; i < 2; i++) {
          const pulse = put(scene, S(0.15), new THREE.MeshBasicMaterial({ color: 0xf5d89e }), 0, 0.34, 0);
          spinFns.push((t) => {
            const k = (t * 0.16 + i / 2) % 1;
            pulse.position.set(x * k, 0.34, z * k);
          });
        }
      }

      const tag = document.createElement('button');
      tag.type = 'button';
      tag.className = 'sa-tag';
      tag.textContent = labelPair(id)[0];
      stage3d.append(tag);
      tags[id] = { tag, at: V(x, top, z) };
      tag.onclick = () => selectLandmark(id);
      tag.onpointerenter = () => hover(id);
      tag.onfocus = () => hover(id);
    });

    // Orbiting brass airship beacons
    for (let i = 0; i < 5; i++) {
      const o = new THREE.Group();
      scene.add(o);
      const body = put(o, new THREE.ConeGeometry(0.3, 1.35, 6), i % 2 ? brassMat : celadonGlass, 0, 0, 0);
      body.rotation.x = Math.PI / 2;
      put(o, B(0.06, 0.06, 2.8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xe2c082 : 0x89dfd6, transparent: true, opacity: 0.4 }), 0, 0, -1.9);
      const r = 18 + i * 1.9;
      const y = 10 + (i % 3) * 2.1;
      const v = (i % 2 ? 1 : -1) * (0.1 + i * 0.014);
      spinFns.push((t) => {
        const a = t * v + i * 1.6;
        o.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
        o.lookAt(Math.cos(a + v) * r, y, Math.sin(a + v) * r);
      });
    }

    const pts = [];
    for (let i = 0; i < 420; i++) {
      const a = i * 2.39;
      pts.push(Math.cos(a) * 95, 10 + ((i * 7) % 60), Math.sin(a) * 95);
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)),
      new THREE.PointsMaterial({ color: '#fffdf4', size: 0.52, transparent: true })
    );
    scene.add(stars);

    tourBtn = document.createElement('button');
    tourBtn.type = 'button';
    tourBtn.className = 'sa-ctl';
    tourBtn.style.left = '14px';
    tourBtn.textContent = getDict().campusTourBtn;
    tourBtn.onclick = startTour;

    cycleBtn = document.createElement('button');
    cycleBtn.type = 'button';
    cycleBtn.className = 'sa-ctl';
    cycleBtn.style.right = '14px';
    cycleBtn.textContent = getDict().clockCycle;
    cycleBtn.onclick = () => {
      skyClock.setMode(currentClock.mode === 'cycle' ? 'live' : 'cycle');
    };

    stage3d.append(tourBtn, cycleBtn);

    let theta = 0.34;
    let dist = 50;
    let seen = false;
    let down = null;
    let dragged = false;
    let last = 0;
    let clock = 0;
    const look = V(0, 1.5, 0);
    const targetLook = V(0, 1.5, 0);
    const proj = V(0, 0, 0);
    const ray = new THREE.Raycaster();
    const el = renderer.domElement;

    function hover(id) {
      hotId = id;
      Object.entries(tags).forEach(([k, v]) => v.tag.classList.toggle('is-hot', k === id || k === selectedId));
      if (id) {
        const [n, d] = labelPair(id);
        infoEl.textContent = `${n} ｜ ${d}`;
      } else if (!selectedId) {
        infoEl.textContent = getDict().campusHintDefault;
      }
    }

    function stopTour() {
      if (tourTimer) {
        clearInterval(tourTimer);
        tourTimer = null;
      }
    }

    function selectLandmark(id) {
      stopTour();
      focusId = id;
      hover(id);
      openPreviewDrawer(id);
    }

    function startTour() {
      stopTour();
      let i = 0;
      const step = () => {
        if (i >= LANDMARK_LAYOUT.length) {
          stopTour();
          closePreviewDrawer();
          return;
        }
        const id = LANDMARK_LAYOUT[i++].id;
        focusId = id;
        hover(id);
        openPreviewDrawer(id);
      };
      step();
      tourTimer = window.setInterval(step, 3400);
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
        if (id) selectLandmark(id);
      }
      down = null;
    });
    el.addEventListener('pointercancel', () => { down = null; });

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(stage3d);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const dayFog = new THREE.Color(0x3a6e82);
    const duskFog = new THREE.Color(0x523934);
    const nightFog = new THREE.Color(0x061320);

    const animate = (ms) => {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      if (!seen || document.hidden || stage3d.hidden) return;
      const still = mq.matches || modeSelect?.value === 'low';
      if (!still) {
        clock += dt;
        if (!down && !focusId && !hotId) theta += dt * 0.04;
      }

      const W = stage3d.clientWidth || 1;
      const H = stage3d.clientHeight || 1;
      const pr = renderer.getPixelRatio();
      if (el.width !== Math.floor(W * pr) || el.height !== Math.floor(H * pr)) {
        renderer.setSize(W, H, false);
        cam.aspect = W / H;
        cam.updateProjectionMatrix();
      }

      // Sync PBR lighting rig with Solar Sky Clock
      const st = currentClock;
      stage3d.style.setProperty('--night', String(st.night));
      stage3d.style.setProperty('--dusk', String(Math.max(st.dusk, st.dawn) * 0.85));

      const sunAngle = ((st.hour - 6) / 12) * Math.PI;
      sunLight.position.set(Math.cos(sunAngle) * 34, Math.max(12, Math.sin(sunAngle) * 38), 22);
      const warmMix = Math.max(st.dawn, st.dusk);
      sunLight.color.setHex(st.night > 0.55 ? 0x99cfe2 : warmMix > 0.35 ? 0xffb978 : 0xffe8b8);
      sunLight.intensity = st.night > 0.6 ? 1.15 : 2.15;
      hemiLight.intensity = 1.25 - st.night * 0.55;
      rimLight.intensity = 0.7 + st.night * 0.55;

      fog.color.copy(dayFog).lerp(duskFog, warmMix * 0.75).lerp(nightFog, st.night);
      wins.forEach((m) => { m.emissiveIntensity = 0.18 + st.night * 1.15; });
      stars.material.opacity = st.night;

      const f = focusId && groups[focusId]?.position;
      targetLook.set(f ? f.x : 0, f ? 3.5 : 1.0, f ? f.z : 0);
      const ease = still ? 1 : 1 - Math.pow(0.025, dt);
      look.lerp(targetLook, ease);
      const desiredDist = f ? 24 : Math.max(49, 55 / Math.min(cam.aspect, 1.25));
      dist += (desiredDist - dist) * ease;

      cam.position.set(look.x + Math.sin(theta) * dist, look.y + dist * 0.54, look.z + Math.cos(theta) * dist);
      cam.lookAt(look);

      spinFns.forEach((fn) => fn(clock));
      if (pendulum) pendulum.rotation.z = Math.sin(clock * 3.8) * 0.42;
      Object.entries(groups).forEach(([id, g]) => {
        g.position.y += ((id === hotId || id === selectedId ? 0.6 : 0) - g.position.y) * 0.14;
      });

      renderer.render(scene, cam);

      const sw = stage3d.clientWidth || 1000;
      const sh = stage3d.clientHeight || 520;
      const items = Object.entries(tags).map(([id, { tag, at }]) => {
        proj.copy(at).project(cam);
        const estW = Math.min(130, Math.max(66, (tag.textContent?.length || 4) * 11 + 22));
        return {
          id,
          tag,
          z: proj.z,
          w: estW,
          h: 26,
          x: Math.max(estW * 0.5 + 10, Math.min(sw - estW * 0.5 - 10, ((proj.x + 1) * 0.5) * sw)),
          y: Math.max(36, Math.min(sh - 56, ((1 - proj.y) * 0.5) * sh)),
        };
      });
      // Gentle vertical relaxation so overlapping architectural labels separate cleanly
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i];
            const b = items[j];
            const minX = (a.w + b.w) * 0.5 + 6;
            const minY = (a.h + b.h) * 0.5 + 5;
            const dx = Math.abs(a.x - b.x);
            const dy = Math.abs(a.y - b.y);
            if (dx < minX && dy < minY) {
              const pushY = (minY - dy) * 0.52;
              if (a.y <= b.y) { a.y -= pushY; b.y += pushY; }
              else { a.y += pushY; b.y -= pushY; }
              a.y = Math.max(34, Math.min(sh - 54, a.y));
              b.y = Math.max(34, Math.min(sh - 54, b.y));
            }
          }
        }
      }
      items.forEach(({ tag, x, y, z }) => {
        tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        tag.style.zIndex = String(Math.round((1 - z) * 100) + 5);
      });
    };
    requestAnimationFrame(animate);
  }

  function syncMode() {
    const low = modeSelect?.value === 'low' || !renderer;
    if (stage3d) stage3d.hidden = low;
    mapBox.hidden = !low;
  }

  skyClock.subscribe((st) => {
    currentClock = st;
    mapSvg.style.setProperty('--night', String(st.night));
    if (stage3d) stage3d.style.setProperty('--night', String(st.night));
    if (cycleBtn) cycleBtn.classList.toggle('is-active', st.mode === 'cycle');
  });

  renderSvgFallback();
  init3D();
  syncMode();
  modeSelect?.addEventListener('change', syncMode);

  return {
    updateLabels: () => {
      renderSvgFallback();
      if (tourBtn) tourBtn.textContent = getDict().campusTourBtn;
      if (cycleBtn) cycleBtn.textContent = getDict().clockCycle;
      Object.entries(tags).forEach(([id, { tag }]) => { tag.textContent = labelPair(id)[0]; });
      if (selectedId) openPreviewDrawer(selectedId);
      else infoEl.textContent = getDict().campusHintDefault;
    },
    closeDrawer: closePreviewDrawer,
  };
}
