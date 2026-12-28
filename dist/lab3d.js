/* Locally bundled Three.js workbench. All readings are ideal teaching models. */
let benchCleanup = () => {};
function disposeLab3D() {
  benchCleanup();
  benchCleanup = () => {};
}
function mountLab3D(mode) {
  disposeLab3D();
  const host = document.querySelector('#bench-canvas');
  if (!host || !host.appendChild || !document.createElement) return;
  function fallback() {
    host.innerHTML =
      '<p class="bench-fallback">3D unavailable. Open the drawing guide for a labelled setup. The controls and results still work.</p>';
    host.classList?.add('no-webgl');
    document.querySelectorAll?.('.bench-toolbar button,#bench-part').forEach((el) => (el.hidden = true));
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch {
    fallback();
    return;
  }
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#e6dfd2');
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  let az = 0.55,
    el = 0.65,
    distance = 10;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  host.appendChild(renderer.domElement);
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive three-dimensional apparatus. Drag to rotate; use the zoom buttons.',
  );
  renderer.domElement.setAttribute('role', 'img');
  scene.add(new THREE.HemisphereLight(0xffffff, 0x605949, 2));
  const light = new THREE.DirectionalLight(0xffffff, 2.2);
  light.position.set(2, 8, 5);
  scene.add(light);
  const group = new THREE.Group();
  scene.add(group);
  const moving = [];
  const mat = (c, alpha = 1) =>
    new THREE.MeshStandardMaterial({
      color: c,
      roughness: 0.38,
      metalness: c === 0xaaaaaa ? 0.65 : 0.12,
      side: THREE.DoubleSide,
      transparent: alpha < 1,
      opacity: alpha,
      depthWrite: alpha === 1,
    });
  function mesh(geo, c, x, y, z, name, alpha = 1, parent = group) {
    const o = new THREE.Mesh(geo, mat(c, alpha));
    o.position.set(x, y, z);
    o.userData.label = name || '';
    parent.add(o);
    return o;
  }
  const box = (x, y, z, w, h, d, c, n, parent) =>
    mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, n, 1, parent);
  const cyl = (x, y, z, r, h, c, n, alpha = 1) =>
    mesh(new THREE.CylinderGeometry(r, r, h, 32, 1, alpha < 1), c, x, y, z, n, alpha);
  const ball = (x, y, z, r, c, n) => mesh(new THREE.SphereGeometry(r, 24, 16), c, x, y, z, n);
  function line(points, c, r = 0.035, n = 'Connecting lead') {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return mesh(new THREE.TubeGeometry(curve, 40, r, 8, false), c, 0, 0, 0, n);
  }
  function label(text, x, y, z) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const map = new THREE.CanvasTexture(canvas),
      sp = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }));
    sp.scale.set(2, 0.375, 1);
    sp.position.set(x, y, z);
    group.add(sp);
    let previous;
    function write(value) {
      if (previous === value) return;
      previous = value;
      ctx.fillStyle = '#fdf9ef';
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = '#282522';
      ctx.font = 'bold 56px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(value, 256, 67, 490);
      map.needsUpdate = true;
    }
    write(text);
    return write;
  }
  function beaker(x, z, name, colour = 0x78b9bc) {
    cyl(x, 0.95, z, 0.52, 1.55, 0xcde9eb, name, 0.24);
    const fluid = cyl(x, 0.55, z, 0.48, 0.7, colour, 'Liquid in ' + name, 0.45);
    label(name, x, 1.95, z);
    return fluid;
  }
  box(0, -0.2, 0, 7, 0.25, 4.6, 0x98816b, 'Laboratory bench');
  if (mode === 'circuit') {
    box(-2, 0.15, 0, 1.1, 0.55, 0.8, 0x353535, 'Low-voltage battery holder');
    cyl(-2, 0.53, 0, 0.2, 0.25, 0xaaaaaa, 'Battery terminals');
    label('Low voltage only', -2, 1.35, 0);
    box(0, 0.05, 1, 1.3, 0.18, 0.7, 0xc4ad8c, 'Resistor board');
    cyl(0, 0.35, 1, 0.18, 0.65, 0xb29a6a, 'Resistor').rotation.z = Math.PI / 2;
    label('Resistor', 0, 1, 1);
    for (const [x, z, s] of [
      [2, 0, 'A'],
      [0, -1.25, 'V'],
    ]) {
      box(x, 0.5, z, 1.1, 0.9, 0.55, 0x292c2d, s === 'A' ? 'Ammeter: series' : 'Voltmeter: parallel');
      box(x, 0.68, z + 0.29, 0.86, 0.42, 0.025, 0xf1ead8, 'Meter display');
      for (const dx of [-0.3, 0.3])
        ball(x + dx, 0.21, z + 0.31, 0.09, dx < 0 ? 0x151515 : 0xc34340, 'Banana socket');
      moving.push(label(s, x, 1.35, z));
    }
    box(-1.65, 0.08, 1.35, 0.68, 0.14, 0.3, 0x333333, 'Closed switch');
    box(-1.65, 0.2, 1.35, 0.55, 0.08, 0.09, 0xaaaaaa, 'Closed switch contact');
    line(
      [
        [-2, 0.35, 0.4],
        [-2.3, 0.1, 1.3],
        [-1.91, 0.2, 1.35],
      ],
      0xc8423d,
    );
    line(
      [
        [-1.39, 0.2, 1.35],
        [-0.325, 0.35, 1],
      ],
      0xc8423d,
    );
    line(
      [
        [0.325, 0.35, 1],
        [2.3, 0.08, 1],
        [2.3, 0.21, 0.32],
      ],
      0xc8423d,
    );
    line(
      [
        [1.7, 0.21, 0.32],
        [2.4, 0.08, -0.7],
        [-1.5, 0.1, -0.7],
        [-2, 0.35, -0.4],
      ],
      0x242424,
    );
    line(
      [
        [-0.325, 0.35, 1],
        [-0.8, 0.1, -1],
        [0.3, 0.21, -0.94],
      ],
      0x242424,
    );
    line(
      [
        [0.325, 0.35, 1],
        [0.8, 0.1, -1],
        [-0.3, 0.21, -0.94],
      ],
      0xc8423d,
    );
  } else if (mode === 'pendulum') {
    box(-1.6, 0, 0, 1.5, 0.15, 1.4, 0x363636, 'Retort stand base');
    cyl(-1.6, 1.7, 0, 0.045, 3.4, 0xaaaaaa, 'Stand');
    box(-0.6, 3.35, 0, 2, 0.09, 0.1, 0xaaaaaa, 'Support arm');
    const pivot = new THREE.Group();
    pivot.position.set(0.3, 3.3, 0);
    group.add(pivot);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.2), mat(0xeeeeee));
    string.position.y = -1.1;
    pivot.add(string);
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 16), mat(0xaaaaaa));
    bob.position.y = -2.2;
    pivot.add(bob);
    moving.push({ pivot, string, bob });
    label('Pivot → string → bob', 0.3, 3.85, 0);
  } else if (mode === 'microscope') {
    box(0, 0.08, 0, 1.7, 0.25, 1.3, 0x282c2d, 'Microscope base');
    box(-0.55, 1.2, -0.15, 0.3, 2.2, 0.45, 0xd6d7d0, 'Microscope arm');
    box(0.1, 1.15, 0.15, 1.6, 0.12, 1, 0x272b2c, 'Stage');
    box(0.15, 1.24, 0.15, 0.7, 0.025, 0.28, 0x9bc5c0, 'Prepared onion epidermis slide');
    cyl(0.1, 1.8, 0.15, 0.1, 0.6, 0xaaaaaa, 'Objective lens');
    cyl(0.1, 2.4, 0.15, 0.2, 0.65, 0xd6d7d0, 'Body tube');
    cyl(0.1, 2.85, 0.15, 0.13, 0.3, 0x25292c, 'Eyepiece');
    ball(-0.75, 1.5, 0.15, 0.18, 0x282c2d, 'Focus knob');
    cyl(0.1, 0.45, 0.15, 0.22, 0.1, 0xffffff, 'Illuminator');
    label('Eyepiece', 0.1, 3.25, 0.15);
    label('Stage & slide', 0.4, 0.8, 1.1);
  } else if (mode === 'filtration') {
    box(-1.3, 0, 0, 1.3, 0.12, 1.1, 0x333333, 'Stand base');
    cyl(-1.3, 1.6, 0, 0.045, 3.2, 0xaaaaaa, 'Retort stand');
    line(
      [
        [-1.3, 2.6, 0],
        [-0.2, 2.6, 0],
      ],
      0xaaaaaa,
      0.045,
      'Clamp',
    );
    const funnel = mesh(
      new THREE.ConeGeometry(0.65, 0.9, 40, 1, true),
      0xcae2e6,
      0,
      2.3,
      0,
      'Filter funnel',
      0.35,
    );
    funnel.rotation.z = Math.PI;
    const paper = mesh(
      new THREE.ConeGeometry(0.56, 0.75, 40, 1, true),
      0xf5efe0,
      0,
      2.36,
      0,
      'Filter paper',
      0.8,
    );
    paper.rotation.z = Math.PI;
    cyl(0, 1.6, 0, 0.08, 0.65, 0xcde7ea, 'Funnel stem', 0.4);
    moving.push({
      out: beaker(0, 0, 'Filtrate'),
      sand: ball(0, 2.35, 0, 0.15, 0xa0835b, 'Sand residue'),
      source: beaker(2, 0, 'Sand + water', 0xb19570),
    });
  } else if (mode === 'neutralization') {
    box(-1.3, 0, 0, 1.2, 0.12, 1.2, 0x333333, 'Stand base');
    cyl(-1.3, 1.8, 0, 0.04, 3.6, 0xaaaaaa, 'Stand');
    line(
      [
        [-1.3, 3, 0],
        [0, 3, 0],
      ],
      0xaaaaaa,
      0.04,
      'Burette clamp',
    );
    cyl(0, 2.6, 0, 0.1, 2.1, 0xd9edef, 'Burette', 0.4);
    cyl(0, 1.45, 0, 0.035, 0.25, 0xaaaaaa, 'Burette tip');
    box(0, 1.55, 0, 0.4, 0.06, 0.07, 0x292c2d, 'Tap');
    mesh(
      new THREE.CylinderGeometry(0.18, 0.65, 0.9, 40, 1, true),
      0xd1e9e9,
      0,
      0.55,
      0,
      'Conical flask',
      0.3,
    );
    const liquid = cyl(0, 0.22, 0, 0.5, 0.25, 0xdfa4b5, 'Indicator solution', 0.6);
    moving.push({ liquid, alkali: cyl(0, 2.6, 0, 0.075, 2, 0x8ab8ba, 'Alkali', 0.6) });
    label('Burette: alkali', 0.4, 3.9, 0);
    label('Flask: acid', 0.8, 0.8, 1);
  } else if (mode === 'chromatography') {
    cyl(0, 1.2, 0, 1, 2.4, 0xd3e4e5, 'Chromatography chamber', 0.22);
    cyl(0, 0.2, 0, 0.94, 0.25, 0x8ab8ba, 'Solvent, below baseline', 0.4);
    box(0, 1.3, 0, 0.7, 2.2, 0.025, 0xf4eee0, 'Chromatography paper');
    box(0, 0.56, 0.03, 0.68, 0.018, 0.02, 0x666666, 'Pencil baseline');
    const front = box(0, 1, 0.03, 0.68, 0.018, 0.02, 0x388391, 'Solvent front');
    const bands = [0xbe659b, 0x7f69ae, 0x5b897a].map((c) =>
      box(0, 1, 0.035, 0.35, 0.045, 0.01, c, 'Separated pigment band'),
    );
    moving.push({ front, bands });
    label('Paper & solvent front', 0, 2.9, 0);
  } else if (mode === 'density') {
    cyl(0, 1.35, 0, 0.48, 2.7, 0xcfe3e7, 'Measuring cylinder', 0.25);
    const water = cyl(0, 0.65, 0, 0.44, 1.3, 0x64a7b3, 'Water', 0.5);
    const solid = box(0, 0.45, 0, 0.45, 0.55, 0.4, 0x7d7366, 'Fully immersed solid');
    moving.push({ water, solid });
    box(-2, 0.15, 0, 1.3, 0.3, 1, 0xd9d9d1, 'Balance');
    label('Read meniscus at eye level', 0, 3, 0);
    moving.push(label('Balance', -2, 0.9, 0));
  } else if (mode === 'spring') {
    box(-1.5, 0, 0, 1.4, 0.15, 1.4, 0x333333, 'Stand base');
    cyl(-1.5, 1.8, 0, 0.045, 3.6, 0xaaaaaa, 'Clamp stand');
    box(-0.6, 3.55, 0, 1.9, 0.08, 0.1, 0xaaaaaa, 'Clamp arm');
    const points = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120;
      return [0.3 + 0.18 * Math.cos(t * Math.PI * 18), 3.4 - 1.3 * t, 0.18 * Math.sin(t * Math.PI * 18)];
    });
    const spring = line(points, 0xb3a06d, 0.035, 'Spring coils');
    const load = cyl(0.3, 1.8, 0, 0.24, 0.35, 0x555555, 'Load hanger');
    box(1.15, 1.8, 0, 0.12, 3.1, 0.1, 0xf2e9d5, 'Vertical ruler');
    label('Unloaded length + extension', 0.2, 4, 0);
    moving.push({ spring, load });
  } else if (mode === 'lever') {
    box(0, 0.05, 0, 1.4, 0.15, 1.2, 0x333333, 'Stable base');
    mesh(new THREE.ConeGeometry(0.45, 1, 4), 0xaaaaaa, 0, 0.65, 0, 'Pivot support');
    box(0, 1.2, 0, 4, 0.13, 0.32, 0xc2ac81, 'Rigid beam');
    const load = cyl(-1, 0.75, 0, 0.22, 0.5, 0x555555, 'Applied force load');
    label('Pivot', 0, 1.85, 0);
    label('Perpendicular distance', -1.2, 2.5, 0);
    moving.push({ load });
  } else if (mode === 'refraction') {
    box(0, 0.15, 0.9, 4, 0.35, 1.8, 0xabcfd6, 'Transparent medium', group);
    line(
      [
        [0, 0.4, -1.7],
        [0, 0.4, 1.7],
      ],
      0x777777,
      0.018,
      'Normal to boundary',
    );
    const incident = line(
      [
        [-1.4, 0.45, -1.4],
        [0, 0.45, 0],
      ],
      0xc44747,
      0.028,
      'Incident light ray',
    );
    const refracted = line(
      [
        [0, 0.45, 0],
        [0.8, 0.45, 1.2],
      ],
      0xc44747,
      0.028,
      'Refracted light ray',
    );
    label('Air', -1.3, 1, -1.2);
    label('Higher-index medium', 0.8, 1.1, 1.1);
    moving.push({ incident, refracted, last: '' });
  } else if (mode === 'expansion') {
    beaker(0, 0, 'Warm-water bath', 0x8db5ba);
    mesh(new THREE.CylinderGeometry(0.17, 0.35, 0.8, 32), 0xcce4e4, 0, 0.8, 0, 'Flask with air', 0.38);
    cyl(0, 1.45, 0, 0.1, 0.5, 0xcce4e4, 'Flask neck', 0.38);
    const balloon = ball(0, 1.92, 0, 0.25, 0xcfa3b5, 'Flexible balloon');
    cyl(1.4, 1.15, 0, 0.035, 1.5, 0xdddddd, 'Bath thermometer', 0.65);
    label('Qualitative expansion', 0.3, 3, 0);
    moving.push({ balloon });
  } else {
    beaker(-1.2, 0, 'Distilled water');
    beaker(1.2, 0, 'Salt solution');
    for (const x of [-1.2, 1.2]) box(x, 0.65, 0, 0.18, 1, 0.18, 0xe8d8a0, 'Potato strip');
    label('Equal starting strips', 0, 2.6, 0);
  }
  const ray = new THREE.Raycaster(),
    pointer = new THREE.Vector2();
  let drag = null,
    stopped = false,
    frame = 0,
    running = mode === 'pendulum' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    time = 0,
    last = 0;
  if (mode === 'pendulum' && !running) document.querySelector('#bench-play').textContent = 'Resume motion';
  function invalidate() {
    if (!frame && !stopped) frame = requestAnimationFrame(tick);
  }
  function lost() {
    disposeLab3D();
    fallback();
  }
  renderer.domElement.addEventListener('webglcontextlost', lost);
  document.addEventListener('input', onSetting);
  function onSetting(e) {
    if (['model-a', 'model-b'].includes(e.target.id)) invalidate();
  }

  const resize = () => {
    const w = host.clientWidth || 600,
      h = host.clientHeight || 380;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    invalidate();
  };
  resize();
  const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  observer?.observe(host);
  function down(e) {
    drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY };
    renderer.domElement.setPointerCapture?.(e.pointerId);
  }
  function move(e) {
    if (!drag) return;
    az -= (e.clientX - drag.x) * 0.008;
    el = Math.max(0.18, Math.min(1.35, el + (e.clientY - drag.y) * 0.006));
    drag.x = e.clientX;
    drag.y = e.clientY;
    invalidate();
  }
  function up(e) {
    if (drag && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < 8) {
      const r = renderer.domElement.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, (-(e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(group.children, true).find((x) => x.object.userData.label);
      if (hit) document.querySelector('#bench-part').textContent = hit.object.userData.label;
    }
    drag = null;
  }
  renderer.domElement.addEventListener('pointerdown', down);
  renderer.domElement.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('pointerup', up);
  renderer.domElement.addEventListener('pointercancel', () => (drag = null));
  const action = (e) => {
    const id = e.target.closest('button')?.id;
    if (id?.startsWith('bench-')) invalidate();
    if (id === 'bench-turn') az += Math.PI / 6;
    if (id === 'bench-in') distance = Math.max(4, distance - 1);
    if (id === 'bench-out') distance = Math.min(16, distance + 1);
    if (id === 'bench-reset') {
      az = 0.55;
      el = 0.65;
      distance = 10;
    }
    if (id === 'bench-play') {
      running = !running;
      e.target.textContent = running ? 'Pause motion' : 'Resume motion';
    }
  };
  document.addEventListener('click', action);
  function tick(now) {
    frame = 0;
    if (stopped) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (running) time += dt;
    const a = Number(document.querySelector('#model-a')?.value || 1);
    const b = Number(document.querySelector('#model-b')?.value || 1);
    if (
      !Number.isFinite(a) ||
      !Number.isFinite(b) ||
      a < 0 ||
      b <= 0 ||
      (mode === 'pendulum' && !a) ||
      (mode === 'refraction' && b < 1)
    )
      return;
    if (mode === 'pendulum') {
      const m = moving[0],
        length = a * 2;
      m.string.scale.y = length / 2.2;
      m.string.position.y = -length / 2;
      m.bob.position.y = -length;
      m.pivot.rotation.z = 0.18 * Math.cos(time * Math.sqrt(9.81 / a));
    }
    const m = moving[0];
    if (mode === 'neutralization') {
      m.liquid.material.color.set(a < 25 ? 0xd74121 : a > 25 ? 0x633ea6 : 0x288541);
      m.alkali.scale.y = 1 - a / 50;
      m.alkali.position.y = 1.6 + m.alkali.scale.y;
      m.alkali.visible = a < 50;
    }
    if (mode === 'filtration') {
      for (const [obj, fraction] of [
        [m.out, a / 100],
        [m.source, 1 - a / 100],
      ]) {
        obj.visible = fraction > 0;
        obj.scale.y = fraction;
        obj.position.y = 0.2 + 0.35 * fraction;
      }
      m.sand.visible = a > 0;
      m.sand.scale.setScalar(Math.cbrt(a / 100));
    }
    if (mode === 'density') {
      m.water.scale.y = (1 + 0.025 * a) / 1.3;
      m.water.position.y = 0.65 * m.water.scale.y;
      m.solid.scale.setScalar(Math.cbrt(a / 25));
    }
    if (mode === 'chromatography') {
      m.front.position.y = 0.56 + 0.17 * a;
      m.bands.forEach((band, i) => (band.position.y = 0.56 + 0.17 * a * [0.3, 0.65, 0.9][i]));
    }
    if (mode === 'density') moving[1](b + ' g');
    if (mode === 'circuit') {
      moving[0]((a / b).toFixed(3) + ' A');
      moving[1](a.toFixed(1) + ' V');
    }
    if (mode === 'expansion') {
      const factor = 1 + Math.max(0, a - 20) * 0.012;
      moving[0].balloon.scale.set(factor, factor, factor);
    }
    if (mode === 'spring') {
      const m = moving[0],
        extension = a / b;
      m.spring.scale.y = 1 + extension;
      m.spring.position.y = -3.4 * extension;
      m.load.position.y = 1.8 - 1.3 * extension;
    }
    if (mode === 'lever') {
      m.load.position.x = -b * 1.7;
      m.load.scale.x = m.load.scale.z = Math.sqrt(a / 4);
    }
    if (mode === 'refraction') {
      const m = moving[0],
        key = a + ':' + b;
      if (m.last !== key) {
        const ir = (a * Math.PI) / 180,
          rr = Math.asin(Math.sin(ir) / b);
        for (const [o, pts] of [
          [
            m.incident,
            [
              [-1.6 * Math.sin(ir), 0.45, -1.6 * Math.cos(ir)],
              [0, 0.45, 0],
            ],
          ],
          [
            m.refracted,
            [
              [0, 0.45, 0],
              [1.6 * Math.sin(rr), 0.45, 1.6 * Math.cos(rr)],
            ],
          ],
        ]) {
          o.geometry.dispose();
          o.geometry = new THREE.TubeGeometry(
            new THREE.LineCurve3(new THREE.Vector3(...pts[0]), new THREE.Vector3(...pts[1])),
            2,
            0.028,
            8,
            false,
          );
        }
        m.last = key;
      }
    }
    camera.position.set(
      distance * Math.cos(el) * Math.sin(az),
      distance * Math.sin(el),
      distance * Math.cos(el) * Math.cos(az),
    );
    camera.lookAt(0, 1.2, 0);
    renderer.render(scene, camera);
    if (running) invalidate();
  }
  benchCleanup = () => {
    stopped = true;
    document.removeEventListener('input', onSetting);
    renderer.domElement.removeEventListener?.('webglcontextlost', lost);
    cancelAnimationFrame(frame);
    observer?.disconnect();
    document.removeEventListener('click', action);
    scene.traverse((o) => {
      o.geometry?.dispose();
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      ms.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    });
    renderer.dispose();
    renderer.forceContextLoss?.();
    renderer.domElement.remove();
  };
}
