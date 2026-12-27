import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('dist/focus.js', 'utf8');
let now = 1700000000000;
const storage = new Map(),
  contexts = [];
class TestAudio {
  constructor() {
    this.currentTime = 0;
    this.state = 'running';
    this.destination = {};
    contexts.push(this);
  }
  createBuffer(n, size) {
    const samples = new Float32Array(size);
    return { getChannelData: () => samples };
  }
  createGain() {
    this.gain = {
      value: 0,
      setTargetAtTime(v) {
        this.value = v;
      },
    };
    return { gain: this.gain, connect() {}, disconnect() {} };
  }
  createBufferSource() {
    return (this.source = {
      connect() {},
      disconnect() {},
      start() {
        this.playing = true;
      },
      stop(at) {
        if (at === undefined) this.playing = false;
        else this.stopAt = at;
      },
    });
  }
  async close() {
    this.state = 'closed';
  }
}
function launch() {
  const nodes = new Map(),
    timers = new Set(),
    handlers = {},
    notices = [];
  function node(id) {
    if (!nodes.has(id))
      nodes.set(id, {
        id: id.slice(1),
        value: '',
        dataset: {},
        style: { setProperty() {} },
        setAttribute() {},
        insertAdjacentHTML(_, html) {
          this.html = html;
        },
        remove() {
          this.removed = true;
        },
      });
    return nodes.get(id);
  }
  const on = (type, fn) => (handlers[type] ??= []).push(fn);
  const ctx = vm.createContext({
    localStorage: {
      getItem: (k) => storage.get(k),
      setItem: (k, v) => storage.set(k, v),
      removeItem: (k) => storage.delete(k),
    },
    document: {
      querySelector: node,
      querySelectorAll: (s) => (s === '[data-focus-time]' ? [node('#focus-clock')] : []),
      addEventListener: on,
    },
    window: { addEventListener: on, AudioContext: TestAudio },
    location: { hash: '#plan' },
    Date: { now: () => now },
    Math,
    toast: (s) => notices.push(s),
    setInterval(fn) {
      timers.add(fn);
      return fn;
    },
    clearInterval(fn) {
      timers.delete(fn);
    },
    render() {
      ctx.stopFocusDisplay();
      ctx.mountFocus();
    },
  });
  vm.runInContext(source, ctx);
  const read = (expr) => vm.runInContext(expr, ctx);
  const emit = async (type, target) => {
    for (const f of handlers[type] || []) await f({ target, preventDefault() {} });
  };
  const click = (id, dataset = {}) => emit('click', { closest: () => ({ id, dataset }) });
  return { ctx, node, timers, read, emit, click, notices };
}
const a = launch();
for (const [hours, minutes, valid] of [
  [0, 0, 0],
  [0, 1, 1],
  [4, 0, 240],
  [4, 1, 0],
  [2, 35, 155],
  [-1, 5, 0],
  [1, 60, 0],
  [1.5, 1, 0],
  ['', 30, 0],
  [1, '', 0],
  [0, 'NaN', 0],
]) {
  assert.equal(a.ctx.focusDuration(hours, minutes), valid * 60000);
}
for (const preset of [20, 30, 60, 120]) {
  await a.click('', { focusMinutes: preset });
  assert.equal(
    a.ctx.focusDuration(a.node('#focus-hours').value, a.node('#focus-minutes').value),
    preset * 60000,
  );
}
a.ctx.setDurationPreset(0);
await a.emit('submit', a.node('#focus-form'));
assert.match(a.node('#focus-validation').textContent, /4 hours/);
assert.equal(a.read('focusState.active'), null);
a.ctx.setDurationPreset(20);
await a.emit('submit', a.node('#focus-form'));
assert.equal(a.ctx.location.hash, '#focus');
a.ctx.render();
a.ctx.render();
assert.equal(a.node('#focus-clock').textContent, '20:00');
assert.equal(a.timers.size, 1);
assert.equal(contexts.length, 0);
now += 12500;
a.ctx.startFocusSession(240000, 'piano', false);
assert.equal(a.read('timeLeft(focusState.active)'), 1187500);
await a.click('focus-toggle');
assert.equal(a.node('#focus-toggle').textContent, 'Resume');
assert.equal(a.timers.size, 0);
now += 120000;
const b = launch();
assert.equal(b.read('timeLeft(focusState.active)'), 1187500);
b.ctx.location.hash = '#focus';
await b.click('focus-toggle');
assert.equal(b.node('#focus-toggle').textContent, 'Pause');
b.ctx.location.hash = '#library';
b.ctx.render();
assert.match(b.node('#main').html, /#focus/);
now += 240000;
b.ctx.stopFocusDisplay();
const c = launch();
c.ctx.mountFocus();
assert.equal(c.read('timeLeft(focusState.active)'), 947500);
for (const sound of ['rain', 'brown', 'nature', 'piano', 'lofi']) {
  await c.ctx.chooseSound('focus', sound);
  assert.equal(contexts.filter((x) => x.source.playing).length, 1);
  assert.equal(contexts.at(-1).source.stopAt, 947.5);
  const samples = contexts.at(-1).source.buffer.getChannelData(0);
  assert(samples.some((s) => Math.abs(s) > 0.001));
  assert(samples.every((s) => Number.isFinite(s) && Math.abs(s) < 1));
}
await c.emit('input', { dataset: { volumeOwner: 'focus' }, value: '12' });
assert.equal(contexts.at(-1).gain.value, 0.12);
await c.click('focus-mute', { muteOwner: 'focus' });
assert.equal(contexts.at(-1).gain.value, 0);
await c.ctx.chooseSound('room', 'nature');
assert.equal(contexts.filter((x) => x.source.playing).length, 1);
c.ctx.stopRoomSound();
assert(contexts.every((x) => x.state === 'closed'));
const d = launch();
d.ctx.location.hash = '#focus';
assert.equal(d.read('playing'), null, 'restoring a timer must not start audio');
assert.match(d.ctx.focusRoom(), /Play sound/);
await d.ctx.chooseSound('focus', 'rain');
await d.click('focus-end');
assert.equal(d.read('focusState.last.completed'), false);
assert.equal(d.read('focusState.last.elapsed'), 252500);
assert.equal(contexts.at(-1).state, 'closed');
assert.match(d.ctx.focusRoom(), /Ended early/);
d.ctx.startFocusSession(3600000, 'brown', true);
now += 1855000;
d.ctx.paintSession();
assert.match(d.notices.at(-1), /break/);
now += 3600000;
d.ctx.paintSession();
assert.equal(d.read('focusState.total'), 3852500);
assert.equal(d.read('focusState.last.completed'), true);
assert.equal(d.timers.size, 0);
assert.equal(contexts.at(-1).state, 'closed');
d.ctx.resetStudySession();
assert.equal(storage.size, 0);
delete d.ctx.window.AudioContext;
assert.match(d.ctx.focusSetup(), /Sound unavailable/);
assert(!d.ctx.roomSoundControls().includes('<button'));
console.log(
  'PASS: duration limits, presets, single timer, pause, navigation, refresh, suspended time, breaks, summaries, five generated sound buffers, level, mute and audio disposal.',
);
