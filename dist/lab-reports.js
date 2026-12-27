// The experiment and report share one set of records. Only explicit saves
// touch permanent storage. Older drafts retain all fields, including entries.
const labKey = 'guardian-lab-reports';
let labReports = {},
  labStorageError = false;
const blankSheet = () => [
  [2.1, 2.3, 2.2],
  [3.8, 4, 4.2],
  [5.9, 6.1, 6],
];
function labDraft(p) {
  return (labReports[p.id] ??= { rows: [], fields: {}, checks: {}, inputs: [] });
}
function restoreEvidence() {
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(labKey) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error();
  } catch {
    labStorageError = true;
    return;
  }
  for (const p of PRACTICALS) {
    const old = saved[p.id];
    if (!old) continue;
    const d = labDraft(p);
    if (old.version === 2) {
      for (const key of [
        'fields',
        'checks',
        'inputs',
        'source',
        'legacy',
        'selected',
        'plotted',
        'trend',
        'sheetRecorded',
      ]) {
        if (Object.hasOwn(old, key)) d[key] = old[key];
      }
      if (!Array.isArray(d.inputs)) d.inputs = [];
      for (const key of ['fields', 'checks']) if (!d[key] || typeof d[key] !== 'object') d[key] = {};
      if (!Number.isInteger(d.selected) || d.selected < 0) d.selected = null;
      d.rows = [];
      for (const row of Array.isArray(old.rows) ? old.rows.slice(0, 30) : []) {
        try {
          if (MODEL_CONTROLS[p.mode]) d.rows.push(trialFrom(p, row.settings, row.extra));
          else if (p.mode === 'guided')
            d.rows.push({ values: typedValues(p, row.values), source: String(row.source) });
        } catch {
          labStorageError = true;
        }
      }
    } else {
      d.legacy = old;
      if (typeof old === 'string') d.fields.results = old;
      for (const key of [
        'aim',
        'hypothesis',
        'variables',
        'equipment',
        'procedure',
        'results',
        'analysis',
        'conclusion',
        'evaluation',
        'note',
      ]) {
        if (typeof old[key] === 'string') d.fields[key] = old[key];
      }
      if (Array.isArray(old.trials))
        for (const settings of old.trials.slice(0, 30)) {
          if (Array.isArray(settings) && validSettings(p.mode, settings)) d.rows.push(trialFrom(p, settings));
        }
    }
    if (
      p.mode === 'spreadsheet' &&
      Array.isArray(old.sheet) &&
      old.sheet.length &&
      old.sheet.length <= 12 &&
      old.sheet.every((row) => Array.isArray(row) && row.length === 3 && spreadsheetMean(row) !== null)
    ) {
      labSpreadsheetRows = old.sheet.map((row) => row.slice());
      if (old.version !== 2) d.sheetRecorded = true;
    }
  }
}
function storeReport(p, clear = false) {
  const d = labDraft(p);
  if (!clear && p.mode === 'spreadsheet' && !spreadsheetCSV()) {
    document.querySelector('#report-status').textContent = 'Complete all spreadsheet cells before saving.';
    return;
  }
  let message;
  try {
    const saved = JSON.parse(localStorage.getItem(labKey) || '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error();
    if (clear) delete saved[p.id];
    else saved[p.id] = { ...d, version: 2, sheet: p.mode === 'spreadsheet' ? labSpreadsheetRows : undefined };
    localStorage.setItem(labKey, JSON.stringify(saved));
    message = clear ? 'Saved draft and readings cleared.' : 'Draft and readings saved on this browser.';
  } catch {
    message = clear
      ? 'Could not clear the saved copy. Clear site data before sharing.'
      : 'Storage unavailable. Download to keep your work.';
  }
  if (clear) {
    delete labReports[p.id];
    resetExperiment(p);
    refreshVirtualLab();
  }
  document.querySelector('#report-status').textContent = message;
}
function evidence(p) {
  if (p.mode !== 'spreadsheet') return labDraft(p).rows;
  if (!labDraft(p).sheetRecorded || !spreadsheetCSV()) return [];
  return labSpreadsheetRows.flatMap((row, i) => {
    const mean = spreadsheetMean(row);
    return mean === null
      ? []
      : [
          {
            values: [i + 1, ...row.map(Number), mean],
            source: 'Spreadsheet input · check any retained example values',
          },
        ];
  });
}
function labColumns(p) {
  const s = labSchemas[p.id];
  const unit = labDraft(p).fields.unit;
  return s.columns.map((x, i) => (p.mode === 'spreadsheet' && i && unit ? x + ' (' + unit + ')' : x));
}
function displayLabValue(p, v, i) {
  if (typeof v !== 'number') return v ?? '—';
  const s = labSchemas[p.id];
  if (i === s.output) return v.toFixed(s.dp);
  if (p.mode === 'pendulum' && i === 2) return v.toFixed(3);
  if ((p.mode === 'chromatography' && i === 1) || (p.mode === 'diffusion' && i === 1)) return v.toFixed(2);
  return String(v);
}
function evidenceTable(p, editable = false) {
  const rows = evidence(p),
    s = labSchemas[p.id];
  if (!rows.length) return '<p class="notice">No readings yet. Record evidence in Experiment.</p>';
  const extra = ['osmosis', 'microscope'].includes(p.mode);
  const columns = [...labColumns(p), ...(extra ? s.extras.map((t) => t.slice(1)) : [])];
  const mismatch = rows.some((row) => row.source !== rows[0].source);
  return `<div class="table-scroll" tabindex="0" role="region" aria-label="Recorded evidence"><table>
 <caption>${mismatch ? 'Sources shown per row' : esc(rows[0].source)} · ${rows.length} ${rows.length === 1 ? 'record' : 'records'}</caption>
 <thead><tr><th scope="col">#</th>${columns.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}${mismatch ? '<th>Source</th>' : ''}${editable ? '<th>Remove</th>' : ''}</tr></thead>
 <tbody>${rows
   .map(
     (
       row,
       i,
     ) => `<tr><th scope="row">${i + 1}</th>${columns.map((_, j) => `<td>${esc(displayLabValue(p, row.values[j] ?? row.extra?.[j - s.columns.length], j))}</td>`).join('')}
 ${mismatch ? `<td>${esc(row.source)}</td>` : ''}${editable ? `<td><button class="small-button" data-remove-row="${i}" aria-label="Remove row ${i + 1}">Remove</button></td>` : ''}</tr>`,
   )
   .join('')}</tbody></table></div>`;
}
function graphData(p) {
  const s = labSchemas[p.id],
    g = s.plot,
    rows = evidence(p),
    columns = labColumns(p);
  if (!g) return null;
  if (p.mode === 'spreadsheet' && !spreadsheetCSV())
    return { warning: 'Complete each group before plotting.' };
  if (!rows.length) return null;
  for (const index of g.fixed || []) {
    if (rows.some((row) => row.values[index] !== rows[0].values[index]))
      return { warning: 'Mixed controls. Keep ' + columns[index] + ' fixed before comparing readings.' };
  }
  if (new Set(rows.map((row) => row.source)).size > 1)
    return { warning: 'Compare one evidence source at a time.' };
  let pts = rows.map((r) => [
    r.values[g.x],
    g.count ? 1 : g.y === 'derived' ? labAnswer(p, r) : r.values[g.y],
    r.values[g.other],
  ]);
  let yName = g.count ? 'Point count' : g.y === 'derived' ? s.question : columns[g.y];
  if (g.count || g.mean) {
    const groups = new Map();
    for (const [x, y] of pts) groups.set(x, [...(groups.get(x) || []), y]);
    pts = Array.from(groups, ([x, list]) => [x, g.count ? list.length : spreadsheetMean(list)]);
    if (g.mean) yName = 'Mean ' + yName;
  }
  if (!pts.every(([x, y]) => Number.isFinite(y) && (g.type === 'bar' || Number.isFinite(x))))
    return { warning: 'Complete numeric values first.' };
  if (g.type !== 'bar') pts.sort((a, b) => a[0] - b[0]);
  if (p.id === 'germination') pts = pts.map(([x, y], i) => [x + ' · repeat ' + rows[i].values[4], y]);
  return { ...g, pts, xName: columns[g.x], yName, second: columns[g.other] };
}
function trialPlot(p, data = graphData(p)) {
  if (!data || data.warning) return '';
  const { pts, type, xName, yName, second } = data,
    bar = type === 'bar';
  const ys = pts.flatMap((row) => (second ? [row[1], row[2]] : [row[1]]));
  const lo = Math.min(0, ...ys),
    hi = Math.max(0, ...ys),
    max = Math.max(0, ...pts.map((r) => (bar ? 0 : r[0]))) || 1;
  const Y = (y) => 221 - (171 * (y - lo)) / (hi - lo || 1),
    X = (x, i) => (bar ? 86 + (322 * (i + 0.5)) / pts.length : 86 + (322 * x) / max);
  const tick = (x) => String(Number(x.toPrecision(3)));
  const join = type === 'curve' || type === 'line' || (data.connect && labDraft(p).trend);
  let chart = line(`M86 50V221M86 ${Y(0)}H408`, ink, 1);
  for (let i = 0; i <= 4; i++) {
    chart += label(42, 226 - i * 42.75, tick(lo + (i * (hi - lo || 1)) / 4));
    if (!bar) chart += label(86 + 80.5 * i, 240, tick((max * i) / 4));
  }
  for (const j of second ? [1, 2] : [1]) {
    const colour = j === 1 ? violet : gold;
    if (join)
      chart += line(
        pts.map(([x, ...vals], i) => `${i ? 'L' : 'M'}${X(x, i)} ${Y(vals[j - 1])}`).join(''),
        colour,
        2,
      );
    pts.forEach((row, i) => {
      const x = X(row[0], i),
        y = Y(row[j]),
        w = 200 / pts.length;
      chart += bar
        ? box(x - w / 2, Math.min(y, Y(0)), w, Math.abs(y - Y(0)), colour, 1) + label(x, pts.length > 15 && i % 2 ? 250 : 235, i + 1)
        : dot(x, y, 4, colour);
    });
  }
  const names = yName + (second ? ' / ' + second : '');
  return `<figure class="plot"><figcaption><strong>${esc(yName)}</strong>${second ? ` · <span>${esc(second)}</span>` : ''}</figcaption>
 <div class="table-scroll" tabindex="0" role="region" aria-label="Graph"><svg viewBox="0 30 440 245" role="img" aria-label="${esc(names + ' against ' + xName + '. Data in adjacent table.')}">${chart}${label(244, 266, bar ? xName + ' · category number' : xName)}</svg></div>
 ${bar ? `<ol>${pts.map(([x, y]) => `<li>${esc(x)} · ${esc(yName)} ${tick(y)}</li>`).join('')}</ol>` : ''}
 </figure>`;
}
function graphPanel(p) {
  const data = graphData(p);
  if (!data) return '';
  if (data.warning) return `<p class="lab-warning">${esc(data.warning)}</p>`;
  const d = labDraft(p);
  return `<div class="actions"><button id="lab-plot" class="secondary">${d.plotted ? 'Hide graph' : data.type === 'scatter' ? 'Plot points' : 'Generate graph'}</button>
 ${d.plotted && data.connect && data.pts.length > 1 ? `<button id="lab-connect" aria-pressed="${!!d.trend}">Connect points</button>` : ''}</div>
 ${d.plotted ? trialPlot(p, data) : ''}`;
}
function reportFields(p) {
  const d = labDraft(p),
    s = labSchemas[p.id];
  const labels = {
    aim: 'Question or goal',
    hypothesis: 'Prediction',
    variables: 'Variables and controls',
    equipment: 'Materials',
    procedure: 'Method and safety',
    results: 'Observations and interpretation',
    analysis: s.question && s.dp !== undefined ? 'Working · ' + s.question : 'Evidence and reasoning',
    conclusion: 'Conclusion',
    evaluation: 'Limitations and improvement',
    reflection: 'What would you check with your teacher?',
    structure:
      {
        microscope: 'Identify a visible boundary and give the source of your observation',
        reflection: 'Identify the normal and label the two angles',
        refraction: 'Label the incident and refracted sides',
        circuit: 'Identify the series and parallel meters',
      }[p.mode] ||
      {
        'map-scale': 'Label the route segments and scale',
        'observational-drawing': 'Identify the light source and shadow in your reference',
      }[p.id],
  };
  return Object.entries(labels)
    .filter(
      ([key, title]) =>
        title &&
        (d.fields[key] ||
          !['hypothesis', 'variables', 'equipment', 'procedure'].includes(key) ||
          MODEL_CONTROLS[p.mode]),
    )
    .map(([key, title]) => [
      key,
      key === 'analysis' && p.mode === 'spreadsheet' ? 'Show one mean calculation' : title,
    ]);
}
function legacyText(d) {
  if (!d.legacy) return '';
  return typeof d.legacy === 'string' ? d.legacy : JSON.stringify(d.legacy, null, 2);
}
function labReportHtml(p) {
  const d = labDraft(p);
  return `<section class="panel report-sheet"><h2>${p.mode === 'spreadsheet' ? 'Data summary' : 'My report'}</h2>
 ${evidenceTable(p)}${graphPanel(p)}
 ${d.fields.note ? `<p><b>Workbench note</b> · ${esc(d.fields.note)}</p>` : ''}
 ${d.legacy ? `<details><summary>Earlier draft · original copy</summary><pre>${esc(legacyText(d))}</pre></details>` : ''}
 <div class="report-fields">${reportFields(p)
   .map(
     ([key, title]) =>
       `<div><label for="report-${key}">${esc(title)}</label><textarea id="report-${key}" data-lab-field="${key}" rows="3" maxlength="4000">${esc(d.fields[key] || '')}</textarea></div>`,
   )
   .join('')}</div>
 <p class="notice">${labStorageError ? 'Some saved data could not be loaded. ' : ''}Choose Save draft to keep this work in this browser. Download and clear your draft before sharing this device.</p>
 <div class="actions"><button class="primary" id="lab-save-report">Save draft</button><button class="secondary" id="lab-download-report">Download TXT</button><button id="lab-clear-report">Clear saved draft</button></div>
 <div id="report-status" role="status"></div></section>`;
}
function reportText(p = selectedPractical()) {
  const d = labDraft(p),
    s = labSchemas[p.id],
    graph = graphData(p);
  const rows = evidence(p);
  const parts = [
    p.title,
    'Learner report · observations and written responses by the learner',
    'Source: ' + p.source,
    labTopic(p),
    p.review,
    'Safety: ' + p.safety,
    'Scope: ' + labScope(p),
    'Evidence',
    labColumns(p).join(' | '),
  ];
  rows.forEach((row, i) => {
    parts.push(
      i + 1 + '. ' + row.values.map((x, j) => displayLabValue(p, x, j)).join(' | ') + ' · ' + row.source,
    );
    if (['osmosis', 'microscope'].includes(p.mode))
      row.extra.forEach((v, k) => parts.push(s.extras[k].slice(1) + ': ' + v));
  });
  if (graph?.warning) parts.push(graph.warning);
  if (graph && d.plotted && !graph.warning)
    parts.push(
      'Graph · ' + graph.type,
      [graph.xName, graph.yName, graph.second].filter(Boolean).join(' | '),
      ...graph.pts.map((v) => v.filter((x) => x !== undefined).join(' | ')),
    );
  parts.push(
    'Workbench note: ' + (d.fields.note || ''),
    ...reportFields(p).map(([k, title]) => title + '\n' + (d.fields[k] || '')),
  );
  if (p.mode === 'spreadsheet' && !d.sheetRecorded)
    parts.push(
      'Unrecorded worksheet · may contain starting examples',
      ...labSpreadsheetRows.map((row) => row.join(' | ')),
    );
  if (d.legacy) parts.push('Earlier draft', legacyText(d));
  return parts.join('\n');
}
