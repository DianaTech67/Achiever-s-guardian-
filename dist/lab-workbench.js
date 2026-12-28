let labYear = '',
  labSettings = {},
  chosenPractical = 'ohms-law',
  labSubject = '',
  labQuery = '',
  labTab = 'bench',
  labView = 'setup',
  labExpanded = false;
const selectedPractical = () => PRACTICALS.find((p) => p.id === chosenPractical) || null;
function labTopic(p) {
  const link = labTopics[p.id];
  return link
    ? 'S' + link[0] + ' · Term ' + link[1] + ' · ' + link[3] + ' · PDF p. ' + link[2]
    : 'Level awaiting review';
}
function flatModel(p) {
  return ['diffusion', 'probability', 'reflection'].includes(p.mode);
}
function matchingPracticals() {
  return PRACTICALS.filter(
    (p) =>
      (!labYear || String(labTopics[p.id]?.[0] || 'pending') === labYear) &&
      (!labSubject || p.subject === labSubject) &&
      (!labQuery ||
        (
          p.title +
          ' ' +
          p.id.replaceAll('-', ' ') +
          ' ' +
          (labTopics[p.id]?.[3] || '') +
          ' ' +
          p.aim +
          ' ' +
          p.subject +
          ' ' +
          (p.tags || '') +
          ' ' +
          p.equipment.join(' ')
        )
          .toLowerCase()
          .includes(labQuery.toLowerCase().trim())),
  );
}
function alignPracticalSelection() {
  const matches = matchingPracticals();
  if (!matches.some((p) => p.id === chosenPractical)) chosenPractical = matches[0]?.id || '';
  return matches;
}
function practicalModeLabel(p) {
  if (flatModel(p)) return 'Interactive diagram';
  if (['osmosis', 'microscope'].includes(p.mode)) return 'Calculation tool';
  if (['expansion', 'filtration'].includes(p.mode)) return 'Qualitative demonstration';
  return p.mode === 'guided'
    ? 'Guided practical'
    : p.mode === 'spreadsheet'
      ? 'Interactive ICT workspace'
      : 'Interactive simulation';
}
// Each card shows the type of activity separately from its curriculum placement.
const labGlyphs = {
  circuit: 'M14 2 4 14h7l-1 8 10-12h-7z',
  pendulum: 'M4 3h16M12 3l5 12M4 14q2 6 8 6M17 15a3 3 0 1 1-0.01 0',
  density: 'M8 3h9M9 3v17m7-17v17M6 21h13M10 8h2m-2 4h3m-3 4h2',
  reflection: 'M3 19h18M3 8l9 11 9-11M12 4v3m0 3v3',
  spring: 'M6 3h12M12 3v3l-4 2 8 3-8 3 4 2v2M9 18h6v3H9z',
  lever: 'M2 13l20-4M12 11l-4 9h8zM4 5v7m-2-4 2 3 2-3',
  refraction: 'M2 12h20M5 3l7 9 3 9M12 3v2m0 3v1m0 6v1m0 3v2',
  expansion: 'M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0M12 10v8M18 6h3m-3 4h2',
  probability: 'M12 2a10 10 0 1 1-0.01 0M12 2v20M3.4 7l17.2 10M3.4 17 20.6 7',
  spreadsheet: 'M3 4h18v16H3zM3 9h18M3 14h18M9 4v16M15 9v11',
  Biology: 'M5 18C1 7 10 4 21 3c-1 12-5 19-16 15Zm-2 3L16 8m-6 6V9m0 5h5',
  Chemistry: 'M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  Geography: 'M12 2a10 10 0 1 1-.01 0M16 8l-2.5 5.5L8 16l2.5-5.5z',
  guided: 'M8 5H5v16h14V5h-3M8 3h8v4H8zM8 12l2 2 5-4M8 17h8',
};
function labCard(p) {
  const svg = labGlyphs[p.mode] || labGlyphs[p.subject] || labGlyphs.guided;
  const level = labTopics[p.id]?.[0];
  return `<button type="button" class="experiment-card" data-investigation="${p.id}" aria-pressed="${p.id === chosenPractical}">
    <span class="experiment-symbol"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${svg}"/></svg></span>
    <span class="experiment-info"><small>${esc(p.subject)}${level ? ' · S' + level : ''}</small>
    <strong>${esc(p.title)}</strong><span>${practicalModeLabel(p)}</span></span>
  </button>`;
}
function practicalPickerHtml(filtered) {
  const subjects = [...new Set(PRACTICALS.map((p) => p.subject))];
  const count = filtered.length;
  return `${pageHero('lab')}<section class="lab-picker" aria-label="Investigation catalogue">
    <div class="lab-filters">
      <div class="field"><label for="lab-search">Find an investigation</label>
        <input id="lab-search" value="${esc(labQuery)}" placeholder="Topic or apparatus"></div>
      <div class="field"><label for="lab-subject">Subject</label>
        <select id="lab-subject"><option value="">All subjects</option>
        ${subjects.map((s) => `<option ${s === labSubject ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
      <div class="field"><label for="lab-year">Topic level</label>
        <select id="lab-year">${['', '1', '2', '3', '4', 'pending'].map((y) => `<option value="${y}" ${labYear === y ? 'selected' : ''}>${!y ? 'All levels' : y === 'pending' ? 'Awaiting review' : 'S' + y}</option>`).join('')}</select></div>
    </div>
    <div class="lab-browse">
      <h2 role="status">${count ? count + (count === 1 ? ' investigation' : ' investigations') : 'No matching activities'}</h2>
      ${labYear || labQuery || labSubject ? '<button id="lab-clear-search">Clear all filters</button>' : ''}
      ${count > 2 ? `<button id="lab-browse-all" aria-controls="lab-cards" aria-expanded="${labExpanded}">${labExpanded ? 'Show fewer' : 'Show all'}</button>` : ''}
    </div><div id="lab-cards" class="${labExpanded ? 'expanded' : ''}">${filtered.map(labCard).join('')}</div>
  </section>`;
}
function virtualLab() {
  const requested = typeof queryValue === 'function' && queryValue('activity');
  if (requested) {
    if (!PRACTICALS.some((p) => p.id === requested)) {
      return '<section class="panel"><h2>Investigation unavailable</h2><a href="#lab">Browse Practical Lab</a></section>';
    }
    chosenPractical = requested;
    labYear = labQuery = labSubject = '';
    labTab = 'bench';
    labView = 'setup';
    labExpanded = false;
  }
  return '<div id="lab-root">' + labPage() + '</div>';
}
function labMethod(p) {
  return `<ol class="lab-method">${p.procedure.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>`;
}
function apparatusPurpose(item) {
  const s = item.toLowerCase();
  if (/balance/.test(s) && !s.includes('balanced'))
    return 'Measure mass; record the unit and instrument precision.';
  if (/timer|stopwatch/.test(s))
    return 'Measure a stated time interval; repeat to reduce reaction-time effects.';
  if (/ruler|metre rule|tape measure/.test(s))
    return 'Measure length from the correct reference points and record units.';
  if (/ammeter/.test(s)) return 'Measure current in series with the component.';
  if (/voltmeter/.test(s)) return 'Measure potential difference across the component in parallel.';
  if (/spreadsheet/.test(s)) return 'Organise rows and columns, calculate with formulas and check a chart.';
  if (/filter paper/.test(s)) return 'Retain the insoluble residue while liquid passes through.';
  if (/goggle|eye protection/.test(s))
    return 'Protect eyes according to the teacher’s school-laboratory procedure.';
  if (/microscope/.test(s)) return 'Observe a prepared specimen; begin with the lowest-power objective.';
  return '';
}
let labSpreadsheetRows = blankSheet();
function spreadsheetMean(values) {
  if (
    !Array.isArray(values) ||
    !values.length ||
    values.some(
      (v) =>
        v === '' ||
        (typeof v === 'string' && !v.trim()) ||
        v === null ||
        !Number.isFinite(Number(v)) ||
        Math.abs(Number(v)) > 1e9,
    )
  )
    return null;
  return values.reduce((n, v) => n + Number(v), 0) / values.length;
}
function labSpreadsheetHtml() {
  return `<div class="computer-practical"><div class="computer-toolbar"><span aria-hidden="true">▤</span><b>ICT · Spreadsheet practice</b><span>Readings.csv</span></div><p>Enter repeated readings for each sample group. The mean uses the same reasoning as a spreadsheet AVERAGE formula. Example values are supplied; replace them with your own anonymous data.</p><div class="table-scroll" tabindex="0" role="region" aria-label="Spreadsheet readings"><table class="practice-sheet"><caption>Sample-group readings · use the same measurement and units throughout</caption><thead><tr><th>Group</th><th>Trial 1</th><th>Trial 2</th><th>Trial 3</th><th>Mean</th><th>Equivalent formula</th></tr></thead><tbody>${labSpreadsheetRows.map((r, i) => `<tr><th>${i + 1}</th>${r.map((v, j) => `<td><input type="number" step="any" data-sheet-row="${i}" data-sheet-col="${j}" aria-label="Group ${i + 1}, trial ${j + 1}" value="${esc(v)}"></td>`).join('')}<td id="sheet-mean-${i}">${spreadsheetMean(r) === null ? 'Check values' : spreadsheetMean(r).toFixed(3)}</td><td><code>=AVERAGE(B${i + 2}:D${i + 2})</code></td></tr>`).join('')}</tbody></table></div><div class="actions"><button class="secondary" id="sheet-add">Add sample group</button><button class="secondary" id="sheet-download">Download calculated CSV</button></div><p id="sheet-status" role="status">Check one mean manually: add the three readings and divide by three.</p><details><summary>Explain the result as a report</summary><p>State the purpose of the table, label the measured quantity and unit in your report, describe the pattern in group means and support it with values. Different groups are categories here, so a column chart is appropriate. A scatter plot is better when both axes are paired numerical measurements, such as voltage and current.</p></details></div>`;
}
function updateSpreadsheetResults() {
  labSpreadsheetRows.forEach((r, i) => {
    const el = document.querySelector('#sheet-mean-' + i);
    if (el) el.textContent = spreadsheetMean(r) === null ? 'Check values' : spreadsheetMean(r).toFixed(3);
  });
}
function spreadsheetCSV() {
  const unit = labReports['spreadsheet-results']?.fields.unit?.trim();
  const suffix = unit ? ' (' + unit.replaceAll('"', '""') + ')' : '';
  if (labSpreadsheetRows.some((r) => spreadsheetMean(r) === null)) return null;
  return [
    'Sample group,' +
      ['Trial 1', 'Trial 2', 'Trial 3', 'Mean']
        .map((title) => (suffix ? '"' + title + suffix + '"' : title))
        .join(','),
    ...labSpreadsheetRows.map((r, i) => [i + 1, ...r.map(Number), spreadsheetMean(r)].join(',')),
  ].join('\r\n');
}
function labPrinciple(p) {
  const ideas = {
    circuit:
      'At constant temperature, I = V/R for an ohmic resistor. The model switch is closed. Keep resistance fixed while varying voltage.',
    pendulum:
      'For small swings, T = 2π√(L/g). Measure pivot to bob centre. Here g = 9.81 m/s² and damping is ignored.',
    density:
      'Density = mass / (final volume − initial volume). Assume complete immersion without bubbles or absorption. A floating sample would need a corrected sinker measurement.',
    microscope:
      'Multiply eyepiece by objective power. The stand is a reference only. Higher power enlarges the image but does not guarantee extra detail.',
    osmosis:
      'Water crosses a partially permeable membrane from higher to lower water potential overall. Percentage change = 100 × (final − initial) / initial.',
    reflection: 'The normal meets the mirror at 90°. Compare rays on opposite sides of this line.',
    refraction:
      'From air, sin i = n sin r. Both angles use the normal. At normal incidence there is no change of direction.',
    spring:
      'Within the proportional range, F = kx. Extension x excludes the original length. Keep k fixed for each series.',
    lever:
      'Moment = force × perpendicular distance from pivot to line of action. The beam is held fixed to isolate one moment.',
    chromatography:
      'Dyes partition differently between paper and moving solvent. Rf = spot distance / front distance, measured from the same baseline. The purple dye is assigned a fixed ratio here.',
    neutralization:
      'Excess acid or alkali divided by total volume determines the ideal excess ion concentration in mol/L. At 25 °C use pH = −log₁₀[H⁺] or 14 + log₁₀[OH⁻]. At equivalence water gives pH 7 in this model.',
    filtration:
      'Pores let liquid through while retaining coarser insoluble particles. Progress marks a demonstration stage, not purity or flow rate.',
    expansion:
      'Warming increases molecular motion. A flexible boundary allows the enclosed gas to expand. The size change is illustrative.',
    probability: 'Each equal sector covers 60°. Divide favourable outcomes by all equally likely outcomes.',
    diffusion:
      'Random motion exchanges dye both ways. Compare the amounts crossing in opposite directions when concentrations differ.',
    spreadsheet:
      'An arithmetic mean gives each reading equal weight. Use comparable units and investigate unusual readings before interpreting the chart.',
  };
  return ideas[p.mode] || labSchemas[p.id].prompt;
}

function labScope(p) {
  return (
    {
      chromatography:
        'Vary the solvent front for one illustrative sample. The purple spot has a fixed ratio. Comparing inks requires separate physical evidence.',
      osmosis:
        'Use example masses to practise signed percentage change. The limits allow extreme examples. Concentration and tissue response are not modelled.',
      microscope:
        'Calculate magnification only. The reference micrograph is fixed at 300×. Record only structures you can identify.',
      diffusion:
        'Each step exchanges 20% of each equal, well-mixed compartment simultaneously. Steps are not seconds.',
      expansion: 'Set bath temperature and describe the illustration. No gas volume is measured.',
      filtration:
        'Progress is a stage of the demonstration. Record what you see without inferring purity or flow rate.',
      neutralization:
        'Simulation only. Ideal 1:1 strong acid and alkali at 25 °C, both 0.10 mol/L. Start with 25 mL acid. Colours are indicative.',
      probability:
        'Six equal sectors. Change the marked count to compare theoretical chances. No spins are sampled.',
      spreadsheet: 'Use anonymous groups with a common unit. The starting sheet contains example data.',
      guided:
        'Guided practical — enter observations from supervised work. Compare like conditions and identify the evidence source.',
    }[p.mode] || labPrinciple(p)
  );
}
function labPage() {
  const filtered = alignPracticalSelection(),
    p = selectedPractical();
  const picker = practicalPickerHtml(filtered);
  if (!p) return picker;
  const tabs = [
    ['bench', 'Workbench'],
    ['report', 'My report'],
    ['check', 'Self-check'],
  ];
  return (
    picker +
    `<section class="lab-scenario" id="lab-investigation" tabindex="-1">
 <p class="overline">${esc(p.subject)} · ${practicalModeLabel(p)}</p><h2>${esc(p.title)}</h2>
 <p>${esc(p.aim)}</p><p class="lab-safety"><b>Safety</b> · ${esc(p.safety)}</p></section>
 <div class="lab-tabs" role="group" aria-label="Practical views">
 ${tabs.map(([id, title]) => `<button data-lab-tab="${id}" aria-controls="lab-content" aria-pressed="${labTab === id}">${title}</button>`).join('')}</div>
 <div id="lab-content" tabindex="-1">${labTab === 'check' ? assessmentHtml(p) : labTab === 'report' ? labReportHtml(p) : labBenchHtml(p)}</div>`
  );
}
function labBenchHtml(p) {
  const setup = labView === 'setup',
    v = p.variables;
  return `<div class="bench-toolbar" role="group" aria-label="Workbench">
 <button data-view-lab="setup" aria-pressed="${setup}">Setup</button>
 <button data-view-lab="experiment" aria-pressed="${!setup}">Experiment</button></div>
 <section class="panel bench-panel"><p class="lab-context">${esc(labScope(p))}</p>
 ${
   setup
     ? `<div class="lab-workspace"><div>${referenceArt(p)}</div>
 <div><h3>What you need</h3><ul>${p.equipment
   .map((item) => {
     const purpose = apparatusPurpose(item);
     return `<li>${esc(item)}${purpose ? ' · ' + esc(purpose) : ''}</li>`;
   })
   .join('')}</ul></div></div>
 <h3>${MODEL_CONTROLS[p.mode] ? 'Supervised investigation method' : 'Method'}</h3>${labMethod(p)}`
     : experimentHtml(p)
 }
 </section>
 <details class="panel lab-guide"><summary>Investigation guide</summary><p>${esc(labTopic(p))}</p><p>${esc(p.scenario)}</p>
 <h3>Planning the full investigation</h3><p>Make a prediction or set a design goal before starting. The workspace covers only the task described above.</p>
 <dl><dt>Change</dt><dd>${esc(v.independent)}</dd><dt>Observe or measure</dt><dd>${esc(v.dependent)}</dd><dt>Keep the same</dt><dd>${esc(v.controls.join(', '))}</dd></dl>
 ${p.mode === 'spreadsheet' ? '' : `<p>For a sketch on paper, use a title, clean single lines, straight labels and units. ${p.mode === 'microscope' ? 'Draw only cells actually observed and state magnification.' : p.mode === 'density' ? 'Mark both menisci and show full immersion.' : 'Distinguish the reference from your own work.'}</p>`}
 <p><a href="${esc(p.source)}" target="_blank" rel="noopener">NCDC subject syllabus</a> · ${esc(p.review)}</p></details>`;
}
function observationFields(p) {
  const d = labDraft(p);
  return `<div class="lab-inputs">${
    p.mode === 'guided'
      ? `<label>Evidence source<select id="lab-source">
 ${['Collected in supervised work', 'Teacher-provided', 'Illustrative input'].map((t) => `<option ${t === d.source ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`
      : ''
  }
 ${labSchemas[p.id].extras
   .map(
     (field, i) => `<label>${esc(field.replace(/^[+!#?]+/, ''))}${field.startsWith('?') ? ' (optional)' : ''}
 <input data-observation="${i}" maxlength="240" ${/^[+!#]/.test(field) ? 'type="number" min="0" step="' + (field.includes('!') ? '1' : 'any') + '"' : ''} value="${esc(d.inputs[i] ?? '')}"></label>`,
   )
   .join('')}</div>`;
}
function experimentHtml(p) {
  const d = labDraft(p),
    sheet = p.mode === 'spreadsheet',
    interactive = MODEL_CONTROLS[p.mode];
  return `${
    sheet
      ? `<label>Measurement unit<input maxlength="24" data-lab-field="unit" value="${esc(d.fields.unit || '')}"></label>${labSpreadsheetHtml()}`
      : interactive
        ? `<div class="lab-simulator"><div><div id="flat-model"></div>
 ${p.mode === 'pendulum' ? '<button id="lab-motion" aria-pressed="false">Start swing</button>' : ''}</div>
 <div class="model-controls">${labControlHtml(p)}<div id="model-reading" class="model-reading" role="status"></div></div></div>`
        : ''
  }
 ${observationFields(p)}
 <div class="actions">${sheet ? '<button id="sheet-record" class="primary">Record worksheet</button>' : '<button id="lab-record" class="primary">Record evidence</button>'}
 <button id="lab-reset" class="secondary">Reset experiment</button></div>
 <p id="lab-status" role="status"></p>
 ${sheet ? '' : evidenceTable(p, true)}
 <label for="lab-note">Optional observation note</label><textarea data-lab-field="note" id="lab-note" rows="3" maxlength="4000">${esc(d.fields.note || '')}</textarea>`;
}
function checkContext(p) {
  const d = labDraft(p),
    rows = evidence(p),
    index = rows[d.selected] ? d.selected : rows.length - 1,
    row = rows[index];
  if (!row) return {};
  const key = JSON.stringify([index, row.source, row.values, row.extra, d.fields.unit]);
  return { rows, index, row, state: (d.checks[key] ??= {}) };
}
function assessmentHtml(p) {
  const { rows, index, row, state } = checkContext(p);
  if (!row)
    return '<section class="panel"><h2>Self-check</h2><p>Record evidence in Experiment first.</p><button data-view-lab="experiment">Go to Experiment</button></section>';
  const s = labSchemas[p.id],
    pair = labChecks[p.id],
    numeric = Number.isFinite(labAnswer(p, row));
  const order = p.title.length % 2 ? [1, 0] : [0, 1];
  const prompt = s.prompt || s.question;
  const context = row.values
    .map((v, i) =>
      i === s.output || (p.mode === 'circuit' && i === 3) || (p.mode === 'reflection' && i === 2)
        ? ''
        : labColumns(p)[i] + ' · ' + displayLabValue(p, v, i),
    )
    .filter(Boolean)
    .join(' / ');
  return `<section class="panel lab-assessment"><h2>Self-check</h2>
 ${rows.length > 1 ? `<label>Recorded trial<select id="lab-trial">${rows.map((r, i) => `<option value="${i}" ${i === index ? 'selected' : ''}>Trial ${i + 1}</option>`).join('')}</select></label>` : ''}
 <p>${esc(row.source)} · ${esc(context)}</p>
 ${numeric ? `<label>${esc(s.question)} · ${s.dp ? s.dp + ' decimal places' : 'whole number'}<input data-check="number" value="${esc(state.number || '')}" maxlength="60"></label>` : ''}
 ${p.mode === 'circuit' ? `<label>Gradient of I against V at this resistance (A/V, 3 decimal places)<input data-check="gradient" value="${esc(state.gradient || '')}"></label>` : ''}
 ${s.prompt || !numeric ? `<label>${esc(prompt)}<textarea data-check="reason" maxlength="1200">${esc(state.reason || '')}</textarea></label>` : ''}
 <fieldset><legend>Which statement is supported?</legend>${order.map((i) => `<label><input type="radio" name="concept" data-check="concept" value="${i}" ${state.concept === String(i) ? 'checked' : ''}> ${esc(pair[i])}</label>`).join('')}</fieldset>
 <button class="primary" id="lab-evaluate">Check my reasoning</button><div role="status" id="lab-feedback">${state.attempt ? feedbackHtml(p, row, state) : ''}</div></section>`;
}
function manualReview(p, row, comparison) {
  if (p.mode !== 'guided') return '';
  const v = row.values;
  if (['starch-test', 'reducing-sugar'].includes(p.id)) {
    const others = comparison.map((r) => r.values[0] + ' (“' + r.values[1] + '”)');
    const prompt = others.length
      ? 'Compare with ' + others.join(', ') + '. Which is the control?'
      : 'Record controls before drawing a conclusion.';
    return 'Does “' + v[1] + '” for ' + v[0] + ' justify “' + v[2] + '”? ' + prompt;
  }
  if (p.id === 'amylase-starch')
    return (
      'At ' +
      v[0] +
      ' min, compare “' +
      v[1] +
      '” with the control “' +
      v[2] +
      '”. ' +
      (v[1] === v[2]
        ? 'These entries match. Is there evidence for a difference?'
        : 'Could the two observations support your interpretation?')
    );
  if (p.id === 'map-scale')
    return (
      'Compare with the entered ground distance of ' +
      v[1] +
      ' m. Check the segment and units before explaining any difference.'
    );
  return labSchemas[p.id].prompt + ' Use your record for ' + v[0] + ' and identify a possible limitation.';
}
function feedbackHtml(p, row, state) {
  const s = labSchemas[p.id],
    answer = labAnswer(p, row);
  const result =
    answer === null
      ? ''
      : `<p>${checkNumber(p, row, state.number) ? 'Matches' : 'Recheck'} · ${esc(s.question)} = ${answer.toFixed(s.dp)} (±${s.dp ? Number((0.5 * 10 ** -s.dp).toPrecision(1)) : 0} for rounding).</p>`;
  const gradient = 1 / row.values[1];
  const [first] = row.values;
  const comparison = evidence(p).filter((r) => r !== row && r.source === row.source);
  const interpretation =
    {
      filtration: () =>
        first === 0
          ? 'At the starting stage there is no collected filtrate.'
          : 'At ' +
            first +
            '% compare the material remaining on the paper with your description of the liquid below.',
      expansion: () =>
        first === 20
          ? 'Use this starting condition as the reference.'
          : 'Compare your description at ' + first + ' °C with the starting condition at 20 °C.',
      osmosis: () =>
        answer < 0
          ? 'The final mass is lower. Report a loss.'
          : answer === 0
            ? 'The two masses agree.'
            : 'The final mass is higher. Report a gain.',
      pendulum: () =>
        comparison.some((r) => r.values[0] !== first)
          ? 'Compare ' +
            answer.toFixed(3) +
            ' s at ' +
            first +
            ' m with ' +
            comparison
              .filter((r) => r.values[0] !== first)
              .map((r) => r.values[3].toFixed(3) + ' s at ' + r.values[0] + ' m')
              .join(', ') +
            '. Which length gives the longer period?'
          : 'Compare this period with a second length, keeping the swing angle small.',
      neutralization: () =>
        first === 25
          ? 'This is the equivalence point.'
          : first < 25
            ? 'Acid remains in excess.'
            : 'Alkali remains in excess.',
      microscope: () => 'A lens setting is not evidence of any specific cell structure.',
      guided: () => manualReview(p, row, comparison),
    }[p.mode]?.() || '';
  return `${result}${p.mode === 'circuit' ? `<p>${Math.abs(Number(state.gradient) - gradient) <= 0.0005000001 ? 'Matches' : 'Recheck'} · 1/${row.values[1]} = ${gradient.toFixed(3)} A/V.</p>` : ''}
 <p>${esc(s.formula || '')} ${p.mode === 'guided' ? '' : esc(labPrinciple(p))}</p><p>${esc(interpretation)}</p>
 <p>${state.concept === '0' ? 'Supported' : 'Reconsider the statement'} · ${esc(labChecks[p.id][0])}</p>
 ${state.reason ? '<p>Discuss your reasoning with a teacher. Your observation is not graded. Explain any differences, including unusual controls.</p>' : ''}
 <details open><summary>Compare with the full investigation</summary><p>${esc(p.hypothesis)}</p><p>${esc(p.expected)}</p><p>${esc(p.conclusion)}</p></details>`;
}

function resetExperiment(p) {
  const d = labDraft(p);
  delete labSettings[p.id];
  Object.assign(d, {
    rows: [],
    inputs: [],
    checks: {},
    source: '',
    selected: null,
    plotted: false,
    trend: false,
  });
  delete d.fields.note;
  if (p.mode === 'spreadsheet') {
    labSpreadsheetRows = blankSheet();
    d.sheetRecorded = false;
    delete d.fields.unit;
  }
}
function clearLabMemory() {
  labReports = {};
  labSettings = {};
  labSpreadsheetRows = blankSheet();
  labQuery = labSubject = labYear = '';
  labTab = 'bench';
  labView = 'setup';
  labExpanded = false;
  chosenPractical = PRACTICALS[0].id;
}
function updateModelReading(p) {
  const values = MODEL_CONTROLS[p.mode].map((_, i) => {
    const raw = document.querySelector(i ? '#model-b' : '#model-a').value;
    return raw.trim() ? Number(raw) : NaN;
  });
  const target = document.querySelector('#model-reading');
  if (!validSettings(p.mode, values)) {
    target.textContent = 'Check controls.';
    return false;
  }
  labSettings[p.id] = values;
  values.forEach((v, i) => {
    const el = document.querySelector('#model-value-' + i);
    if (el) el.textContent = v;
  });
  const r = currentReading(p);
  target.innerHTML = `<strong>${r.value.toFixed(labSchemas[p.id].dp)} ${esc(r.unit)}</strong><p>${esc(r.detail)}</p>`;
  const art = document.querySelector('#flat-model');
  art.innerHTML = liveArt(p, values);
  return true;
}
function mountVirtualLab() {
  const p = selectedPractical();
  if (!document.querySelector('#lab-root') || !p || !document.querySelector('#model-reading')) return;
  settingsFor(p).forEach((v, i) => (document.querySelector(i ? '#model-b' : '#model-a').value = v));
  updateModelReading(p);
}
function refreshVirtualLab(selector) {
  const root = document.querySelector('#lab-root');
  if (!root) return;
  if (typeof stopInlineVoice === 'function') stopInlineVoice();
  root.innerHTML = labPage();
  mountVirtualLab();
  if (typeof mountInlineVoice === 'function') mountInlineVoice();
  if (selector) {
    const target = root.querySelector(selector);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'nearest' });
  }
}
function selectLab(id) {
  if (id !== undefined) chosenPractical = id;
  alignPracticalSelection();
  labTab = 'bench';
  labView = 'setup';
  labExpanded = false;
  history.replaceState(history.state, '', '#lab' + (chosenPractical ? '?activity=' + chosenPractical : ''));
}
function handleLabInput(e) {
  const t = e.target;
  if (!t.closest?.('#lab-root')) return;
  if (['lab-search', 'lab-year', 'lab-subject'].includes(t.id)) {
    if (t.id === 'lab-search') labQuery = t.value;
    if (t.id === 'lab-year') labYear = t.value;
    if (t.id === 'lab-subject') labSubject = t.value;
    const pos = t.selectionStart;
    selectLab();
    refreshVirtualLab('#' + t.id);
    if (pos != null) document.querySelector('#lab-search').setSelectionRange(pos, pos);
    return;
  }
  const p = selectedPractical();
  if (!p) return;
  const d = labDraft(p),
    data = t.dataset;
  if (t.id === 'model-a' || t.id === 'model-b') updateModelReading(p);
  if (data.labField) d.fields[data.labField] = t.value;
  if (data.labField === 'unit') d.sheetRecorded = false;
  if (data.observation !== undefined) d.inputs[data.observation] = t.value;
  if (t.id === 'lab-source') d.source = t.value;
  if (data.sheetRow !== undefined) {
    labSpreadsheetRows[data.sheetRow][data.sheetCol] = t.value;
    d.selected = null;
    d.plotted = false;
    d.sheetRecorded = false;
    updateSpreadsheetResults();
  }
  if (t.id === 'lab-trial') {
    d.selected = Number(t.value);
    refreshVirtualLab('#lab-trial');
  }
  if (data.check) {
    const { state } = checkContext(p);
    state[data.check] = t.value;
    state.attempt = false;
    document.querySelector('#lab-feedback').textContent = '';
  }
}
document.addEventListener('input', handleLabInput);
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('#lab-root button');
  if (!b) return;
  const { investigation, labTab: tab, viewLab, removeRow } = b.dataset;
  if (b.id === 'lab-clear-search') {
    labYear = labQuery = labSubject = '';
    selectLab();
    return refreshVirtualLab('#lab-search');
  }
  if (b.id === 'lab-browse-all') {
    labExpanded = !labExpanded;
    return refreshVirtualLab('#lab-browse-all');
  }
  if (investigation) {
    selectLab(investigation);
    return refreshVirtualLab('#lab-investigation');
  }
  const p = selectedPractical();
  if (!p) return;
  const d = labDraft(p);
  if (tab || viewLab) {
    labTab = tab || 'bench';
    if (viewLab) labView = viewLab;
    return refreshVirtualLab(tab ? '[data-lab-tab="' + tab + '"]' : '[data-view-lab="' + viewLab + '"]');
  }
  if (removeRow !== undefined) {
    d.rows.splice(Number(removeRow), 1);
    d.selected = null;
    d.plotted = false;
    return refreshVirtualLab('#lab-record');
  }
  switch (b.id) {
    case 'lab-motion': {
      const art = document.querySelector('#flat-model');
      const playing = art.classList.toggle('running');
      b.textContent = playing ? 'Pause swing' : 'Resume swing';
      b.setAttribute('aria-pressed', String(playing));
      break;
    }
    case 'lab-record':
      try {
        if (d.rows.length >= 30)
          throw Error('Limit of 30 records. Download your report before starting over.');
        const extra = typedValues(p, d.inputs);
        if (p.mode === 'guided')
          d.rows.push({ values: Object.freeze(extra), source: d.source || 'Collected in supervised work' });
        else {
          if (!updateModelReading(p)) return;
          d.rows.push(trialFrom(p, settingsFor(p), extra));
        }
        d.inputs = [];
        d.selected = null;
        d.plotted = false;
        refreshVirtualLab('#lab-record');
        document.querySelector('#lab-status').textContent = 'Recorded trial ' + d.rows.length + '.';
      } catch (error) {
        document.querySelector('#lab-status').textContent = error.message;
      }
      break;
    case 'lab-reset':
      if (
        confirm(
          'Reset current readings, controls, note and checks? Your saved draft will stay on this device.',
        )
      ) {
        resetExperiment(p);
        refreshVirtualLab('#lab-reset');
      }
      break;
    case 'sheet-add':
      if (labSpreadsheetRows.length >= 12)
        return toast('Export these twelve groups to continue in a full spreadsheet.');
      d.sheetRecorded = false;
      labSpreadsheetRows.push(['', '', '']);
      refreshVirtualLab('#sheet-add');
      break;
    case 'sheet-record':
      if (!spreadsheetCSV()) return toast('Complete each reading before recording.');
      if (!d.fields.unit?.trim()) return toast('Enter a unit, or use “unitless” for counts.');
      d.sheetRecorded = true;
      document.querySelector('#lab-status').textContent = 'Worksheet recorded. Record again after editing.';
      break;
    case 'sheet-download': {
      const csv = spreadsheetCSV();
      if (csv === null) return toast('Complete each trial with a valid numeric value before exporting.');
      downloadText('guardian-spreadsheet-results.csv', csv);
      break;
    }
    case 'lab-plot':
      d.plotted = !d.plotted;
      refreshVirtualLab('#lab-plot');
      break;
    case 'lab-connect':
      d.trend = !d.trend;
      refreshVirtualLab('#lab-connect');
      break;
    case 'lab-save-report':
      storeReport(p);
      break;
    case 'lab-clear-report':
      if (confirm('Clear this activity’s draft, earlier copy and readings from this device?'))
        storeReport(p, true);
      break;
    case 'lab-download-report':
      downloadText('guardian-' + p.id + '.txt', reportText(p));
      break;
    case 'lab-evaluate': {
      const { state, row } = checkContext(p),
        target = document.querySelector('#lab-feedback');
      const invalid =
        state.concept === undefined ||
        (labAnswer(p, row) !== null && checkNumber(p, row, state.number) === null) ||
        (p.mode === 'circuit' && (!state.gradient?.trim() || !Number.isFinite(Number(state.gradient)))) ||
        ((labSchemas[p.id].prompt || labAnswer(p, row) === null) && !state.reason?.trim());
      if (invalid) {
        target.textContent = 'Complete each prompt and choose a statement first.';
        return;
      }
      state.attempt = true;
      target.innerHTML = feedbackHtml(p, row, state);
      break;
    }
  }
});
restoreEvidence();
