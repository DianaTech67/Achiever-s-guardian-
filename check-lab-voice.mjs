import { labScripts, labImages, protectedFiles } from './lab-files.mjs';
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read = (f) => fs.readFileSync('dist/' + f, 'utf8');
const events = {},
  nodes = new Map(),
  saved = new Map();
const node = (id) => {
  if (!nodes.has(id))
    nodes.set(id, {
      value: id === '#voice-language' ? 'en-GB' : '',
      textContent: '',
      innerHTML: '',
      disabled: false,
    });
  return nodes.get(id);
};
const ctx = {
  document: { querySelector: node, addEventListener: (n, f) => (events[n] ||= []).push(f) },
  window: { addEventListener() {} },
  localStorage: { getItem: (k) => saved.get(k), setItem: (k, v) => saved.set(k, v) },
  location: { hash: '#voice' },
  console,
  setTimeout,
  toast() {},
  downloadText() {},
  esc: (s) => String(s).replaceAll('<', '&lt;'),
  pageHero: () => '',
  labubuCharm: () => '',
  applyStudentTheme() {},
  currentLook: 'girl',
};
vm.createContext(ctx);
for (const f of [...labScripts, 'voice.js']) {
  new vm.Script(read(f), { filename: f });
  vm.runInContext(read(f), ctx);
}
const ps = vm.runInContext('PRACTICALS', ctx);
assert.equal(ps.length, 30);
assert.equal(new Set(ps.map((p) => p.id)).size, ps.length);
for (const p of ps) {
  for (const field of [
    'scenario',
    'aim',
    'hypothesis',
    'safety',
    'expected',
    'conclusion',
    'source',
    'review',
  ])
    assert(p[field]?.length > 10, p.id + ' ' + field);
  assert(p.equipment.length && p.procedure.length);
  assert(p.source.startsWith('https://ncdc.go.ug/'));
  vm.runInContext(`chosenPractical=${JSON.stringify(p.id)}`, ctx);
  for (const tab of ['bench', 'report', 'check']) {
    vm.runInContext(`labTab=${JSON.stringify(tab)}`, ctx);
    assert(ctx.virtualLab().includes(p.title));
  }
}
assert.equal(ctx.modelReading('circuit', 3, 10).value, 0.3);
assert(Math.abs(ctx.modelReading('pendulum', 1, 1).value - 2.006) < 0.001);
assert.equal(ctx.modelReading('density', 20, 60).value, 3);
assert.equal(ctx.modelReading('neutralization', 25, 1).value, 7);
assert.equal(ctx.modelReading('neutralization', 0, 1).value, 1);
assert(ctx.modelReading('neutralization', 50, 1).value > 12);
assert.equal(ctx.modelReading('chromatography', 8, 1).value, 0.65);
for (const mode of [
  'circuit',
  'pendulum',
  'density',
  'osmosis',
  'microscope',
  'filtration',
  'neutralization',
  'chromatography',
  'spring',
  'lever',
  'refraction',
  'expansion',
])
  assert(Number.isFinite(ctx.modelReading(mode, 4, 10).value));
assert(Math.abs(ctx.spreadsheetMean([2.1, 2.3, 2.2]) - 2.2) < 1e-12);
assert.equal(ctx.spreadsheetMean(['', 2, 3]), null);
assert.equal(ctx.spreadsheetMean(['bad', 2, 3]), null);
assert.equal(ctx.spreadsheetMean([0, -2, 2]), 0);
assert(ctx.spreadsheetCSV().includes('Sample group,Trial 1,Trial 2,Trial 3,Mean'));
vm.runInContext("labSpreadsheetRows=[['',2,3]]", ctx);
assert.equal(ctx.spreadsheetCSV(), null);
vm.runInContext('labSpreadsheetRows=[[1,2,3]]', ctx);
assert(ctx.spreadsheetCSV().endsWith('1,1,2,3,2'));
vm.runInContext("labQuery='';labSubject='Physics'", ctx);
assert(ctx.virtualLab().includes('Physics'));
assert.notEqual(vm.runInContext('selectedPractical()', ctx)?.subject, 'ICT');
assert(ps.filter((p) => p.subject === 'Physics').length >= 8);
assert.equal(ctx.modelReading('spring', 2, 20).value, 0.1);
assert.equal(ctx.modelReading('lever', 4, 0.5).value, 2);
assert(Math.abs(ctx.modelReading('refraction', 30, 1.5).value - 19.4712) < 0.001);
assert.equal(ctx.modelReading('expansion', 20, 1).value, 20);
let starts = 0,
  aborts = 0,
  recognition;
class Speech {
  constructor() {
    recognition = this;
  }
  start() {
    starts++;
    this.onstart();
  }
  stop() {
    this.onend();
  }
  abort() {
    aborts++;
  }
}
ctx.window.SpeechRecognition = Speech;
ctx.mountVoice();
assert.equal(starts, 0, 'Rendering must not activate microphone');
node('#voice-transcript').value = 'Help with';
ctx.startVoice();
assert.equal(starts, 1);
assert(node('#voice-start').disabled);
recognition.onresult({
  resultIndex: 0,
  results: [Object.assign([{ transcript: ' osmosis' }], { isFinal: true })],
});
assert.equal(node('#voice-transcript').value, 'Help with osmosis');
ctx.stopVoice();
assert.equal(aborts, 1);
assert.equal(recognition.onresult, null, 'Stale recognition must not modify another page');
assert(node('#voice-stop').disabled);
ctx.startVoice();
recognition.onerror({ error: 'not-allowed' });
assert(node('#voice-status').textContent.includes('denied'));
ctx.stopVoice();
delete ctx.window.SpeechRecognition;
ctx.mountVoice();
assert(node('#voice-start').disabled);
assert(node('#voice-support').textContent.includes('unavailable'));
// Build all twelve scenes with actual Three.js geometries and a renderer stub.
// This checks construction/disposal, not WebGL rendering or visual appearance.
const c = {
  console: { warn() {}, error() {} },
  document: {
    createElement: () => ({ width: 0, height: 0, getContext: () => ({ fillRect() {}, fillText() {} }) }),
    querySelector: node,
    addEventListener() {},
    removeEventListener() {},
  },
  window: { devicePixelRatio: 1 },
  requestAnimationFrame: () => 1,
  cancelAnimationFrame() {},
};
vm.createContext(c);
vm.runInContext(read('vendor/three.min.js'), c);
let rendered,
  removed = 0;
const canvas = {
  setAttribute() {},
  addEventListener() {},
  remove() {
    removed++;
  },
};
c.THREE.WebGLRenderer = class {
  constructor() {
    this.domElement = canvas;
  }
  setPixelRatio() {}
  setSize() {}
  render(scene) {
    rendered = scene;
  }
  dispose() {}
};
const host = { clientWidth: 360, clientHeight: 340, appendChild() {} };
c.document.querySelector = (id) => (id === '#bench-canvas' ? host : node(id));
let tick;
c.requestAnimationFrame = (f) => {
  tick = f;
  return 1;
};
vm.runInContext(read('lab-models.js'), c);
vm.runInContext(read('lab3d.js'), c);
for (const mode of [
  'circuit',
  'pendulum',
  'density',
  'osmosis',
  'microscope',
  'filtration',
  'neutralization',
  'chromatography',
  'spring',
  'lever',
  'refraction',
  'expansion',
]) {
  node('#model-a').value = '1';
  c.mountLab3D(mode);
  tick(16);
  assert(rendered?.isScene);
  let meshes = 0;
  rendered.traverse((o) => {
    if (o.isMesh) {
      meshes++;
      const p = o.geometry.attributes.position;
      for (let i = 0; i < p.array.length; i++) assert(Number.isFinite(p.array[i]), mode + ' finite geometry');
    }
  });
  assert(meshes >= 4, mode + ' solid apparatus');
  c.disposeLab3D();
}
assert.equal(removed, 12);
node('#model-a').value = '6';
c.mountLab3D('chromatography');
tick(16);
let front,
  bands = [];
rendered.traverse((o) => {
  if (o.userData.label === 'Solvent front') front = o;
  if (o.userData.label === 'Separated pigment band') bands.push(o);
});
assert.equal(bands.length, 3);
assert(Math.abs((bands[1].position.y - 0.56) / (front.position.y - 0.56) - 0.65) < 1e-9);
const before = front.position.y;
node('#model-a').value = '8';
tick(32);
assert(front.position.y > before);
c.disposeLab3D();
const evaluate = (code) => vm.runInContext(code, ctx);
assert.equal(ctx.modelReading('reflection', 45, 1).value, 45);
assert.equal(ctx.modelReading('probability', 3, 1).value, 0.5);
assert.equal(ctx.modelReading('diffusion', 1, 1).value, 20);
assert.equal(ctx.modelReading('diffusion', 2, 1).value, 32);
assert.equal(ctx.modelReading('osmosis', 5, 4).value, -20);
assert.equal(ctx.modelReading('microscope', 10, 40).value, 400);
assert.match(ctx.modelReading('chromatography', 3, 1).detail, /1.95 cm/);
for (const args of [
  ['density', 0, 20],
  ['spring', 1, 0],
  ['unknown', 1, 1],
  ['circuit', NaN, 2],
])
  assert.throws(() => ctx.modelReading(...args));
for (const [mode, v] of [
  ['probability', [7]],
  ['microscope', [10, 8]],
  ['circuit', [1.1, 10]],
  ['refraction', [-5, 1.5]],
  ['osmosis', [4, NaN]],
])
  assert.equal(ctx.validSettings(mode, v), false);
evaluate("labSubject='Physics';labYear='4';labQuery='ohm'");
assert.equal(ctx.matchingPracticals().length, 1);
evaluate("labYear='2'");

assert.match(ctx.virtualLab(), /No matching activities/);
assert(!ctx.virtualLab().includes('lab-scenario'));
ctx.clearLabMemory();
evaluate("labSubject='ICT'");
assert.match(ctx.virtualLab(), /Interactive ICT workspace/);
assert.equal(evaluate('selectedPractical()').id, 'spreadsheet-results');
ctx.clearLabMemory();
const schemas = evaluate('labSchemas'),
  assets = evaluate('labAssets'),
  controls = evaluate('MODEL_CONTROLS');
assert.equal(Object.keys(assets).length, 30);
assert.equal(Object.keys(schemas).length, 30);
assert.equal(ps.filter((p) => p.mode === 'guided').length, 14);
assert.equal(ps.filter((p) => ctx.flatModel(p)).length, 3);
assert.equal(evaluate('Object.keys(labTopics).length'), 15);
assert.deepEqual(
  [...labImages].sort(),
  Object.values(assets)
    .flatMap((x) => [x.file, x.specimen?.file].filter(Boolean))
    .sort(),
);
for (const file of protectedFiles) {
  assert(fs.existsSync('dist/' + file));
  assert(!read('sw.js').includes('./' + file));
  assert(!read('index.html').includes('src="' + file));
}
assert(!read('platform.js').includes('three.min.js'));
let combinations = 0;
for (const p of ps) {
  const s = schemas[p.id],
    asset = assets[p.id],
    d = ctx.labDraft(p);
  ctx.queryValue = () => p.id;
  const setup = ctx.virtualLab();
  assert.equal(evaluate('selectedPractical()').id, p.id);
  assert.equal(setup.match(/data-lab-tab=/g).length, 3);
  assert.equal(setup.match(/Investigation guide/g).length, 1);
  assert(!setup.includes('practical-choice') && !setup.includes(p.expected));
  assert(setup.includes(p.safety) && setup.includes(p.source));
  assert(asset.alt && asset.review && asset.attribution && ctx.referenceArt(p).includes(asset.alt));
  assert(ctx.labPrinciple(p).length > 15);
  evaluate("labView='experiment'");
  const bench = ctx.labBenchHtml(p);
  if (p.mode === 'guided') {
    assert(bench.includes('data-observation') && !bench.includes('model-reading'));
    assert.throws(() => ctx.typedValues(p, []));
    d.rows.push({
      values: ctx.typedValues(
        p,
        s.extras.map((x) => (/^[#+!]/.test(x) ? '2' : 'unexpected')),
      ),
      source: 'Teacher-provided',
    });
  } else if (p.mode === 'spreadsheet') {
    assert(bench.includes('data-sheet-row'));
    assert.equal(ctx.evidence(p).length, 0);
    d.sheetRecorded = true;
  } else {
    const ranges = controls[p.mode].map(([, lo, hi, step], i) =>
      p.mode === 'microscope' && i === 1
        ? [4, 10, 40]
        : Array.from({ length: 1 + Math.round((hi - lo) / step) }, (_, k) =>
            Number((lo + k * step).toFixed(6)),
          ),
    );
    assert(bench.includes('model-reading'));
    for (const a of ranges[0])
      for (const b of ranges[1] || [null]) {
        const args = b === null ? [a] : [a, b],
          row = ctx.trialFrom(p, args);
        assert(!/NaN|undefined|Infinity/.test(ctx.liveArt(p, args)), p.id);
        assert(Object.isFrozen(row.settings) && Object.isFrozen(row.values));
        const n = ctx.labAnswer(p, row);
        if (n !== null) assert(ctx.checkNumber(p, row, n.toFixed(s.dp)), p.id);
        combinations++;
      }
    d.rows.push(
      ctx.trialFrom(
        p,
        ctx.settingsFor(p),
        s.extras.map(() => 'observation'),
      ),
    );
  }
  const assessment = ctx.assessmentHtml(p);
  assert(
    assessment.includes('value="0"') && assessment.includes('value="1"') && !assessment.includes('undefined'),
    p.id,
  );
  assert(!assessment.includes(p.expected));
  const trial = ctx.evidence(p)[0];
  if (p.mode !== 'spreadsheet') {
    d.rows.push({ ...trial, values: [1.4, ...trial.values.slice(1)] });
  }
  const feedback = ctx.feedbackHtml(p, trial, {
    concept: '0',
    number: ctx.labAnswer(p, trial),
    reason: 'review',
  });
  assert(feedback.includes(p.expected) && !feedback.includes('undefined'), p.id);
  if (p.mode !== 'spreadsheet') d.rows.pop();
  assert(ctx.labReportHtml(p).includes('<table'));
  assert.equal(!!ctx.graphData(p), !!s.plot);
  if (s.plot)
    assert(!/NaN|undefined|Infinity/.test(ctx.trialPlot(p)) && ctx.trialPlot(p).includes('<svg'), p.id);
}
assert.equal(combinations, 1965);
delete ctx.queryValue;
ctx.clearLabMemory();
const ohm = ps[0],
  draft = ctx.labDraft(ohm),
  settings = [6, 10];
draft.rows.push(ctx.trialFrom(ohm, [3, 10]), ctx.trialFrom(ohm, settings));
settings[0] = 1;
const last = ctx.checkContext(ohm);
assert.equal(last.row.values[2], 0.6);
assert(ctx.checkNumber(ohm, last.row, '.6004'));
assert(!ctx.checkNumber(ohm, last.row, '.601'));
assert.equal(ctx.checkNumber(ohm, last.row, ''), null);
last.state.number = '.6';
draft.selected = 0;
assert.equal(ctx.checkContext(ohm).state.number, undefined);
assert(!ctx.checkNumber(ohm, ctx.checkContext(ohm).row, '.600'));
draft.rows.push(ctx.trialFrom(ohm, [6, 20]));
assert.match(ctx.graphData(ohm).warning, /Mixed controls/);
draft.rows.pop();
draft.plotted = true;
draft.fields.conclusion = 'My reasoning';
ctx.labDraft(ps[1]).fields.aim = 'unsaved';
ctx.storeReport(ohm);
assert.equal(JSON.parse(saved.get('guardian-lab-reports')).pendulum, undefined);
ctx.resetExperiment(ohm);
assert.equal(ctx.currentReading(ohm).value, 0.3);
assert.equal(ctx.evidence(ohm).length, 0);
ctx.clearLabMemory();
ctx.restoreEvidence();
assert.match(ctx.reportText(), /0.600/);
assert.match(ctx.reportText(), /My reasoning/);
assert.match(ctx.reportText(), /Graph · scatter/);
saved.set(
  'guardian-lab-reports',
  JSON.stringify({
    'ohms-law': { entries: ['old result'], note: 'legacy note', trials: [[6, 10]], results: 'earlier' },
    density: 'old text',
    'spreadsheet-results': { sheet: [[-1, -2, -3]] },
  }),
);
ctx.clearLabMemory();
ctx.restoreEvidence();
assert.match(ctx.reportText(), /old result/);
assert.match(ctx.reportText(), /legacy note/);
assert.match(ctx.reportText(ps.find((p) => p.id === 'density')), /old text/);
assert.match(ctx.spreadsheetCSV(), /-1,-2,-3,-2/);
assert(!ctx.trialPlot(ps.find((p) => p.mode === 'spreadsheet')).includes('NaN'));
ctx.localStorage.setItem = () => {
  throw Error('denied');
};
ctx.storeReport(ohm);
assert.match(node('#report-status').textContent, /unavailable/);
assert.equal(ctx.modelReading('osmosis', 4, 5).value, 25);
for (const n of [4, 10, 40]) assert.equal(ctx.modelReading('microscope', 10, n).value, 10 * n);
for (let i = 0; i <= 12; i++)
  assert.equal(
    ctx
      .trialFrom(
        ps.find((p) => p.mode === 'diffusion'),
        [i],
      )
      .values.slice(1, 3)
      .reduce((a, b) => a + b),
    100,
  );
console.log(
  'PASS: 30 setups, workbenches, reports and checks, 1965 settings, filters, snapshots, plots, migration, ICT, speech, 12 retained geometry/disposal regressions.',
);
