function modelReading(mode, a, b) {
  if (
    !Number.isFinite(a) ||
    a < 0 ||
    !Number.isFinite(b) ||
    b <= 0 ||
    (['density', 'osmosis', 'pendulum'].includes(mode) && !a) ||
    (mode === 'refraction' && (b < 1 || a >= 90))
  )
    throw new RangeError('Invalid model input');
  if (mode === 'reflection')
    return {
      value: a,
      unit: '° reflected',
      detail: 'Incidence ' + a + '° to the normal. Ideal plane mirror, i = r.',
      x: a,
    };
  if (mode === 'probability')
    return {
      value: a / 6,
      unit: 'probability',
      detail: a + ' / 6 equally likely sectors. Theoretical chance per spin.',
      x: a,
    };
  if (mode === 'diffusion')
    return {
      value: 50 * (1 - 0.6 ** a),
      unit: '% of dye on right',
      detail:
        'Step ' +
        a +
        '. Each step transfers 20% of each side’s dye to the opposite side simultaneously. Ideal well-mixed compartments.',
      x: a,
    };
  if (mode === 'circuit') return { value: a / b, unit: 'A', detail: `${a.toFixed(1)} V / ${b} Ω`, x: a };
  if (mode === 'pendulum')
    return {
      value: 2 * Math.PI * Math.sqrt(a / 9.81),
      unit: 's per oscillation',
      detail: `Length ${a.toFixed(2)} m · small-angle model`,
      x: a,
    };
  if (mode === 'density')
    return { value: b / a, unit: 'g/cm³', detail: `Mass ${b} g / displaced volume ${a} cm³`, x: a };
  if (mode === 'osmosis')
    return {
      value: (100 * (b - a)) / a,
      unit: '% mass change',
      detail: `Initial ${a.toFixed(2)} g; final ${b.toFixed(2)} g. Entered example masses, not a prediction of tissue behaviour.`,
      x: a,
    };
  if (mode === 'microscope')
    return {
      value: Math.round(a * b),
      unit: '× magnification',
      detail: `Eyepiece ${a}× · objective ${b}×`,
      x: b,
    };
  if (mode === 'neutralization') {
    const excess = (0.1 * (a - 25)) / 1000,
      volume = (25 + a) / 1000;
    const ph =
      Math.abs(excess) < 1e-12
        ? 7
        : excess > 0
          ? 14 + Math.log10(excess / volume)
          : -Math.log10(-excess / volume);
    return {
      value: ph,
      unit: 'pH (ideal)',
      detail: `25 mL 0.10 mol/L strong acid + ${a} mL 0.10 mol/L strong alkali at 25°C, ideal 1:1 reaction. Illustrative universal indicator colours.`,
      x: a,
    };
  }
  if (mode === 'chromatography')
    return {
      value: 0.65,
      unit: 'Rf, purple component',
      detail: `Solvent front ${a} cm; component ${(a * 0.65).toFixed(2)} cm. Illustrative ink.`,
      x: a,
    };
  if (mode === 'spring')
    return {
      value: a / b,
      unit: 'm extension',
      detail: `Ideal proportional range: extension = ${a} N / ${b} N m⁻¹. Real spring limits must be established safely.`,
      x: a,
    };
  if (mode === 'lever')
    return {
      value: a * b,
      unit: 'N m moment',
      detail: `Moment = ${a} N × ${b} m perpendicular distance. One force only; this does not establish beam balance.`,
      x: b,
    };
  if (mode === 'refraction')
    return {
      value: (Math.asin(Math.sin((a * Math.PI) / 180) / b) * 180) / Math.PI,
      unit: '° refracted angle',
      detail: `Air (n≈1) to medium n=${b.toFixed(1)}. Both angles measured from the normal; incidence ${a}°.`,
      x: a,
    };
  if (mode === 'expansion')
    return {
      value: a,
      unit: '°C bath setting',
      detail:
        'Balloon size is a qualitative illustration, not a measured or predicted gas volume. No gas-law numerical treatment is implied.',
      x: a,
    };
  if (mode !== 'filtration') throw new RangeError('Unknown model');
  return {
    value: a,
    unit: '% of demonstration',
    detail: 'Insoluble sand remains as residue; water passes through. Filtrate is not drinking water.',
    x: a,
  };
}
const MODEL_CONTROLS = {
  reflection: [['Incidence to normal / °', 0, 80, 5, 35]],
  diffusion: [['Exchange step', 0, 12, 1, 0]],
  probability: [['Marked sectors', 0, 6, 1, 3]],
  circuit: [
    ['Potential difference / V', 0, 6, 0.5, 3],
    ['Resistance / Ω', 5, 20, 5, 10],
  ],
  pendulum: [['Length / m', 0.2, 1.4, 0.1, 1]],
  density: [
    ['Displaced volume / cm³', 5, 50, 5, 20],
    ['Mass / g', 10, 200, 10, 60],
  ],
  osmosis: [
    ['Initial strip mass / g (example)', 1, 8, 0.2, 4],
    ['Final strip mass / g (example)', 1, 8, 0.2, 4.4],
  ],
  microscope: [
    ['Eyepiece magnification', 10, 10, 1, 10],
    ['Objective magnification', 4, 40, 4, 4],
  ],
  filtration: [['Demonstration progress / %', 0, 100, 25, 0]],
  neutralization: [['Alkali delivered / mL', 0, 50, 1, 0]],
  chromatography: [['Solvent-front distance / cm', 2, 10, 1, 6]],
  spring: [
    ['Load / N', 0, 5, 0.5, 2],
    ['Spring constant / N m⁻¹', 10, 100, 10, 20],
  ],
  lever: [
    ['Force / N', 1, 10, 1, 4],
    ['Perpendicular distance / m', 0.1, 1, 0.1, 0.5],
  ],
  refraction: [
    ['Incidence angle to normal / °', 0, 75, 5, 40],
    ['Transparent medium refractive index', 1.3, 1.7, 0.1, 1.5],
  ],
  expansion: [['Warm-water bath temperature setting / °C', 20, 60, 5, 20]],
};
function labControlHtml(p) {
  if (p.mode === 'microscope')
    return '<div class="field"><label for="model-a">Eyepiece: 10×</label><input id="model-a" value="10" type="hidden"></div><div class="field"><label for="model-b">Objective magnification</label><select id="model-b"><option value="4">4×</option><option value="10">10×</option><option value="40">40×</option></select></div>';
  return (MODEL_CONTROLS[p.mode] || [])
    .map(
      ([name, min, max, step, value], i) =>
        `<div class="field"><label for="model-${i ? 'b' : 'a'}">${esc(name)}: <output id="model-value-${i}">${value}</output></label><input id="model-${i ? 'b' : 'a'}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" ${min === max ? 'disabled' : ''}></div>`,
    )
    .join('');
}
function settingsFor(p) {
  return labSettings[p.id] || MODEL_CONTROLS[p.mode].map((c) => c[4]);
}
function validSettings(mode, values) {
  const controls = MODEL_CONTROLS[mode];
  return (
    controls &&
    values.length === controls.length &&
    controls.every(([, min, max, step], i) => {
      const v = values[i],
        n = (v - min) / step;
      return (
        Number.isFinite(v) &&
        (mode === 'microscope' && i === 1
          ? [4, 10, 40].includes(v)
          : v >= min && v <= max && Math.abs(n - Math.round(n)) < 1e-7)
      );
    })
  );
}
function currentReading(p) {
  const [a, b = 1] = settingsFor(p);
  return modelReading(p.mode, a, b);
}

// A schema describes the table, learner task and plot together. A # is
// nonnegative, + is positive, ! is an integer count, ? marks optional text.
const labSchemas = {};
function model(id, columns, output, question, dp, formula, plot = null, extras = '') {
  labSchemas[id] = {
    columns: columns.split('|'),
    output,
    question,
    dp,
    formula,
    plot,
    extras: extras ? extras.split('|') : [],
  };
}
const scatter = (x, y, fixed = [], connect = false) => ({ type: 'scatter', x, y, fixed, connect });
const bars = (x, y, fixed = []) => ({ type: 'bar', x, y, fixed });
model(
  'ohms-law',
  'V (V)|R (Ω)|I (A)|V/I (Ω)',
  2,
  'Current (A)',
  3,
  'I = V/R. The gradient of I against V is 1/R in A/V.',
  scatter(0, 2, [1], true),
);
model(
  'pendulum',
  'L (m)|Cycles|Time for 10 (s)|T (s)',
  3,
  'Period (s)',
  3,
  'T = 2π√(L/9.81). Divide the unrounded ten-cycle time by ten.',
  scatter(0, 3),
);
model(
  'density',
  'Mass (g)|Displaced (cm³)|Density (g/cm³)',
  2,
  'Density (g/cm³)',
  3,
  'Divide mass by displaced volume.',
);
model(
  'reflection',
  'Incidence (°)|Reflection (°)|Difference (°)',
  1,
  'Reflection angle (°)',
  0,
  'i = r, both measured from the normal.',
  scatter(0, 1, [], true),
);
model(
  'osmosis',
  'Initial (g)|Final (g)|Change (%)',
  2,
  'Signed change (%)',
  2,
  '100 × (final − initial) / initial. Positive means a gain.',
  null,
  '?Sample and concentration with units|?Appearance',
);
model(
  'microscopy',
  'Eyepiece (×)|Objective (×)|Total (×)',
  2,
  'Magnification (×)',
  0,
  'Multiply the two lens powers. Magnification alone does not improve resolution.',
  null,
  '?Structures actually seen|?Evidence source',
);
model(
  'filtration',
  'Stage (%)|Residue|Filtrate|Limitation',
  null,
  'Which part of the setup retains coarse particles?',
  0,
  'The filter holds the insoluble solid. Clarity does not establish purity.',
  null,
  'Residue|Filtrate|Limitation',
);
model(
  'chromatography',
  'Front (cm)|Purple spot (cm)|Rf',
  2,
  'Purple Rf (no units)',
  2,
  'Divide spot distance by front distance from the same baseline.',
  scatter(0, 1, [], true),
);
model(
  'neutralization',
  'Alkali (mL)|Ideal pH|Illustrative indicator',
  1,
  'Ideal pH',
  2,
  'Use the excess moles and total volume at 25 °C. At equivalence pH = 7.',
  { type: 'curve', x: 0, y: 1 },
);
model(
  'spring-extension',
  'Force (N)|Extension (m)|k (N/m)',
  1,
  'Extension (m)',
  4,
  'x = F/k. Gradient of extension against force is 1/k.',
  scatter(0, 1, [2], true),
);
model(
  'turning-effect',
  'Force (N)|Distance (m)|Moment (N m)',
  2,
  'Moment (N m)',
  2,
  'Force × perpendicular distance. This is one moment, not a balance.',
  scatter(1, 2, [0], true),
);
model(
  'refraction',
  'Incidence (°)|Refraction (°)|Index n',
  1,
  'Refracted angle (°)',
  2,
  'r = asin(sin i / n), in degrees from the normal.',
  scatter(0, 1, [2]),
);
model(
  'thermal-expansion',
  'Bath (°C)|Balloon change',
  null,
  'What quantity did you set?',
  0,
  'Only bath temperature is set. Balloon size is qualitative.',
  null,
  'Balloon change',
);
model(
  'diffusion',
  'Step|Left (%)|Right (%)|Total (%)',
  2,
  'Dye on right (%)',
  2,
  'Right share = 50 × (1 − 0.6^step). Shares sum to 100% and approach 50% each.',
  { type: 'line', x: 0, y: 2, other: 1 },
);
model(
  'probability',
  'Marked|Sectors|Probability',
  2,
  'Probability as a fraction or decimal',
  3,
  'Divide marked sectors by six equally likely sectors.',
  bars(0, 2),
);
model(
  'spreadsheet-results',
  'Group|Trial 1|Trial 2|Trial 3|Mean',
  4,
  'Group mean',
  3,
  'Add the three readings and divide by three.',
  bars(0, 4),
);

function guided(id, fields, prompt, calculation, plot) {
  const extras = fields.split('|');
  labSchemas[id] = { extras, columns: extras.map((f) => f.replace(/^[+#!?]+/, '')), prompt, plot };
  if (calculation) {
    const [question, dp, formula, derive] = calculation;
    Object.assign(labSchemas[id], { question, dp, formula, derive });
  }
}
guided(
  'starch-test',
  'Sample or control|Observed colour|Inference',
  'Compare the reported colour with your controls. Would an unusual control affect your inference?',
);
guided(
  'reducing-sugar',
  'Sample or control|Observed colour or precipitate|Inference',
  'Evaluate the observation against controls. Can it identify a particular sugar?',
);
guided(
  'crystallization',
  'Stage|Solution or crystal appearance|Interpretation|?Measured quantity with unit',
  'Which observation supports your interpretation of the stage?',
);
guided(
  'germination',
  'Treatment|!Day|+!Total seeds|!Germinated|Repeat',
  'Compare at the same day and identify what was held constant.',
  ['Germinated (%)', 2, '100 × germinated / total seeds', (v) => (100 * v[3]) / v[2]],
  bars(0, 'derived', [1]),
);
guided(
  'soil-drainage',
  'Soil|+Added (mL)|#Collected (mL)|+Time (min)|Repeat',
  'Compare the mean collected volume at fixed time and input.',
  [
    'Approximate retention (mL)',
    2,
    'Added − collected, assuming no other losses. Investigate unexpected values.',
    (v) => v[1] - v[2],
  ],
  { ...bars(0, 2, [1, 3]), mean: true },
);
guided(
  'fieldwork-transect',
  'Location|#Distance (m)|Cover category|Runoff signs',
  'How representative are your points? Explain a possible local influence.',
  null,
  { ...bars(2, 'count'), count: true },
);
guided(
  'map-scale',
  'Segment|+Ground (m)|+Map (cm)|+Scale denominator',
  'Compare calculated and entered distances. Explain any discrepancy.',
  ['Scaled ground distance (m)', 2, 'Map cm × denominator / 100', (v) => (v[2] * v[3]) / 100],
);
guided(
  'school-lunch',
  'Item|+Quantity|Unit|#Unit price (UGX)|+!Servings|?Actual cost or time',
  'Evaluate the plan against cost, time and available ingredients.',
  ['Planned cost (UGX)', 2, 'Quantity × unit cost', (v) => v[1] * v[3]],
  bars(0, 'derived', [4]),
);
guided(
  'paper-bridge',
  'Design|+Span (cm)|#Load (g)|Deflection criterion|Observation',
  'Evaluate the fold under the agreed safe limit. Keep span and criterion fixed.',
  null,
  bars(0, 2, [1, 3]),
);
guided(
  'observational-drawing',
  'Light and shadow positions|Proportion and composition|Tone choice|Improvement',
  'Identify the lightest area and explain a change to the shading on your paper drawing.',
);
guided(
  'passing-skill',
  'Stage (before or after)|+!Attempts|!Successes|+Distance (m)',
  'Evaluate accuracy at the same distance.',
  ['Success (%)', 2, '100 × successes / attempts', (v) => (100 * v[2]) / v[1]],
  bars(0, 'derived', [3]),
);
guided(
  'ensemble-rhythm',
  'Rehearsal cue|Observed synchrony|Feedback|Improvement',
  'Relate the cue to a specific entry or missed beat.',
);
guided(
  'transpiration',
  'Treatment|+Start (g)|+End (g)|+Time (min)|Controls and limitations',
  'Compare equal intervals and comparable leaf areas. Explain possible water loss elsewhere.',
  ['Mass loss (g)', 2, 'Start − end. Report an unexpected gain with its sign.', (v) => v[1] - v[2]],
  bars(0, 'derived', [3, 4]),
);
guided(
  'amylase-starch',
  '#Time (min)|Test colour|Control colour|?Observed endpoint|Conclusion',
  'Compare both recorded colours. Describe uncertainty about any endpoint.',
);
function labColour(ph) {
  return ph < 3
    ? 'Red'
    : ph < 6
      ? 'Orange'
      : ph < 7
        ? 'Yellow'
        : ph === 7
          ? 'Green'
          : ph < 11
            ? 'Blue'
            : 'Violet';
}
function trialFrom(p, settings, extra = []) {
  if (!Array.isArray(settings) || !validSettings(p.mode, settings))
    throw new RangeError('Check the control range.');
  const [a, b = 1] = settings,
    r = modelReading(p.mode, a, b),
    v = r.value;
  const values = {
    circuit: [a, b, v, v === 0 ? 'Undefined' : b],
    pendulum: [a, 10, 10 * v, v],
    density: [b, a, v],
    reflection: [a, v, a - v],
    osmosis: [a, b, v],
    microscope: [a, b, v],
    filtration: [a, ...extra],
    chromatography: [a, a * v, v],
    neutralization: [a, v, labColour(v)],
    spring: [a, v, b],
    lever: [a, b, v],
    refraction: [a, v, b],
    expansion: [a, ...extra],
    diffusion: [a, 100 - v, v, 100],
    probability: [a, 6, v],
  }[p.mode];
  return {
    settings: Object.freeze([...settings]),
    values: Object.freeze(values),
    extra: Object.freeze([...extra]),
    source:
      {
        osmosis: 'Entered example masses',
        microscope: 'Lens calculation',
        probability: 'Theoretical',
        filtration: 'Demonstration',
        expansion: 'Illustration',
      }[p.mode] || 'Ideal model',
  };
}
function typedValues(p, raw) {
  const schema = labSchemas[p.id];
  const values = schema.extras.map((field, i) => {
    const text = String(raw[i] ?? '').trim();
    if (!text && !field.startsWith('?')) throw Error('Complete the required observations.');
    if (!/^[+!#]/.test(field)) return text.slice(0, 240);
    const n = Number(text);
    if (
      !/^([0-9]+\.?[0-9]*|\.[0-9]+)$/.test(text) ||
      !Number.isFinite(n) ||
      n > 1e9 ||
      n < 0 ||
      (field.startsWith('+') && !n) ||
      (field.includes('!') && !Number.isInteger(n))
    )
      throw Error('Check units, counts and positive values.');
    return n;
  });
  if (
    (p.id === 'passing-skill' && values[2] > values[1]) ||
    (p.id === 'germination' && values[3] > values[2])
  )
    throw Error('The count exceeds the total.');
  return values;
}
function labAnswer(p, row) {
  const s = labSchemas[p.id];
  if (s.derive) return s.derive(row.values);
  return Number.isInteger(s.output) ? row.values[s.output] : null;
}
function checkNumber(p, row, raw) {
  const parts = String(raw).trim().split('/');
  if (
    parts.some((x) => !x.trim() || !Number.isFinite(Number(x))) ||
    (parts.length > 1 && (p.mode !== 'probability' || parts.length !== 2 || !Number(parts[1])))
  )
    return null;
  const answer = labAnswer(p, row);
  if (!Number.isFinite(answer)) return null;
  const dp = labSchemas[p.id].dp;
  if (parts.some((x) => !/^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?$/i.test(x.trim()))) return null;
  if (parts.length === 2) {
    const [top, bottom] = parts.map(Number);
    if (!Number.isSafeInteger(top) || !Number.isSafeInteger(bottom) || bottom <= 0) return null;
    return top * 6 === row.values[0] * bottom;
  }
  const n = Number(parts[0]);
  return Math.abs(n - answer) <= (dp === 0 ? 0 : 0.5 * 10 ** -dp) + 1e-10;
}
