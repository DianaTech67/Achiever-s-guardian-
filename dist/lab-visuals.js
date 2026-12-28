// Original teaching diagrams. No specimen or measured result is inferred from a drawing.
function labArt(name) {
  const path = 'lab-art/' + name + '.webp';
  return (typeof PORTABLE_ASSETS !== 'undefined' && PORTABLE_ASSETS[path]) || '/premium/' + path;
}
const ink = 'var(--ink)',
  violet = 'var(--accent-strong)',
  water = '#55c9e4',
  gold = '#e79534';
const line = (d, c = ink, w = 3, other = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${other}/>`;
const shape = (d, c) => `<path d="${d}" fill="${c}"/>`;
const dot = (x, y, r, c = violet) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const box = (x, y, w, h, c = water, r = 5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const label = (x, y, t, c = ink) =>
  `<text x="${x}" y="${y}" fill="${c}" text-anchor="middle">${esc(t)}</text>`;
const repeatArt = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const artFrame = (alt, body) =>
  `<svg class="lab-art" viewBox="0 0 440 264" role="img" aria-label="${esc(alt)}">${body}</svg>`;
const cup = (x, h, w = 90) => box(x, 208 - h, w, h, water) + line(`M${x} 68v142h${w}V68`);
const stand = line('M49 232H169M85 232V30H217', ink, 7);
function liveArt(p, settings) {
  const [a, b = 1] = settings;
  const r = modelReading(p.mode, a, b),
    v = r.value;
  let body = '';
  switch (p.mode) {
    case 'circuit':
      body =
        line('M115 168V145H38V98H168M272 98H350V150M350 202V226H115V181M145 98V41H195M245 41H295V98') +
        box(168, 86, 104, 24, violet) +
        dot(145, 98, 5, ink) +
        dot(295, 98, 5, ink) +
        line('M98 181H132M87 168H143', ink, 4) +
        label(220, 139, b + ' Ω') +
        label(221, 211, a + ' V') +
        dot(220, 41, 25, water) +
        label(220, 48, 'V', '#14253d') +
        dot(350, 176, 26, water) +
        label(350, 183, 'A', '#14253d') +
        label(284, 168, v.toFixed(3) + ' A');
      break;
    case 'pendulum': {
      const len = 135 * a;
      body =
        stand +
        `<g class="bob" style="animation-duration:${v}s">` +
        line('M217 30v' + len) +
        dot(217, 30 + len, 12, violet) +
        '</g>' +
        dot(217, 30, 5, gold) +
        line(`M260 30h15m-8 0v${len}m-7 0h15`, violet, 2) +
        label(342, 40 + len / 2, a.toFixed(1) + ' m') +
        label(335, 244, 'Pivot → centre');
      break;
    }
    case 'density':
      body =
        [90, 250]
          .map((x, i) => {
            const y = 170 - (i ? a * 1.65 : 0);
            return (
              shape(`M${x} ${y}q38 9 76 0V213h-76Z`, water) +
              line(`M${x} 42V213h76V42`) +
              repeatArt(9, (j) => line(`M${x} ${55 + j * 17}h12`, ink, 1)) +
              (i ? dot(x + 39, 194, 15, '#594770') : '') +
              label(x + 38, 242, i ? 'Immersed' : 'Before')
            );
          })
          .join('') + label(220, 26, `${b} g · displacement ${a} cm³`);
      break;
    case 'reflection':
    case 'refraction': {
      const mirror = p.mode === 'reflection',
        k = Math.PI / 180,
        y = mirror ? 188 : 132;
      const ray = (angle, direction) =>
        `${220 + 112 * Math.sin(angle * k)} ${y + direction * 112 * Math.cos(angle * k)}`;
      body =
        (mirror ? '' : box(23, y, 394, 123, '#59cbe640')) +
        line(`M23 ${y}H417`, ink, 4) +
        line(`M220 12V${mirror ? y : 250}`, ink, 2, 'stroke-dasharray="6 5"') +
        line(`M${ray(-a, -1)}L220 ${y}`, gold, 4) +
        line(`M220 ${y}L${ray(v, mirror ? -1 : 1)}`, violet, 4) +
        label(60, 43, `i = ${a}°`) +
        label(365, mirror ? 43 : 232, `r = ${v.toFixed(mirror ? 0 : 2)}°`) +
        label(304, 23, 'Normal') +
        label(95, mirror ? 223 : 238, mirror ? 'Plane mirror' : 'n = ' + b.toFixed(1));
      break;
    }
    case 'osmosis':
      body =
        [a, b]
          .map((m, i) => {
            const x = 115 + 210 * i;
            return (
              label(x, 48, i ? 'Final' : 'Initial') +
              box(x - 68, 138, 136, 63, '#90a5ba') +
              box(x - 53, 151, 106, 37, '#18263a') +
              label(x, 176, m.toFixed(2) + ' g', '#fff') +
              box(x - 49, 111, 98, 25, '#dfb465')
            );
          })
          .join('') + label(220, 243, 'Example inputs · no tissue prediction');
      break;
    case 'microscope':
      body =
        line('M122 222H300M164 218Q68 96 204 78M122 163H293', ink, 13) +
        box(197, 35, 30, 73, violet) +
        box(189, 24, 46, 20, ink) +
        box(201, 108, 22, 18 + b * 0.28, water) +
        box(179, 153, 80, 7, water) +
        label(324, 37, 'Eyepiece 10×') +
        label(329, 123, 'Objective ' + b + '×') +
        label(220, 254, 'Prepared slide');
      break;
    case 'filtration':
      body =
        stand +
        line('M85 92H310M145 49L211 120V151H229V120L295 49M160 148V225H280V148') +
        shape('M162 58H278L220 112Z', '#c7bced') +
        box(164, 221 - 0.49 * a, 112, 0.49 * a, water) +
        (a ? shape('M192 87H248L220 109Z', '#ae794c') : '') +
        label(356, 76, 'Paper') +
        label(345, 198, 'Beaker') +
        label(221, 250, 'Stage ' + a + '%');
      break;
    case 'chromatography': {
      const front = 180 - 14 * a;
      body =
        cup(117, 12, 206) +
        box(185, 25, 70, 176, '#fff8de') +
        line('M123 25H320', ink, 6) +
        line('M185 180H255', '#444', 2) +
        line(`M185 ${front}H263`, '#1581a2', 3) +
        dot(220, 180 - 14 * a * v, 8, '#773bb0') +
        label(61, 177, 'Baseline') +
        label(376, front - 6, 'Front') +
        label(376, front + 16, a + ' cm') +
        label(220, 244, 'Fixed purple component');
      break;
    }
    case 'neutralization':
      body =
        stand +
        box(204, 13, 32, 121, '#8edbe855') +
        box(206, 18 + 2 * a, 28, 100 - 2 * a, water) +
        line('M204 13V117L220 136V153M236 13V117L220 136M199 132H241') +
        line('M201 156V179L159 240H281L239 179V156') +
        shape(
          `M${183 + a * 0.29} ${210 - a * 0.4}H${257 - a * 0.29}L275 237H165Z`,
          labColour(v).toLowerCase(),
        ) +
        label(326, 72, a + ' mL added') +
        label(353, 202, labColour(v));
      break;
    case 'spring': {
      const length = 65 + 180 * v;
      body =
        stand +
        line(
          'M213 30v10' +
            repeatArt(16, (i) => `l${i === 0 ? -14 : i % 2 ? 28 : -28} ${length / 16}`) +
            'h-14v13',
          violet,
          3,
        ) +
        line(`M213 ${53 + length}H298`, gold) +
        line('M300 32V222') +
        repeatArt(18, (i) => line(`M300 ${42 + 10 * i}h12`, ink, 1)) +
        (a ? box(195, 53 + length, 36, 24, ink) : '') +
        label(363, 57 + length, a + ' N') +
        label(220, 250, `k = ${b} N/m`);
      break;
    }
    case 'lever': {
      const x = 102 + 265 * b;
      body =
        box(50, 112, 347, 15, ink) +
        shape('M102 128L70 210H134Z', water) +
        dot(102, 120, 7, gold) +
        line(`M102 80V67H${x}V80`) +
        label((102 + x) / 2, 49, b + ' m') +
        line(`M${x} 127v${22 + 6 * a}l-8 -9m8 9l8 -9`, violet, 4) +
        label(Math.max(x, 166), 175 + 6 * a, a + ' N') +
        label(86, 239, 'Pivot');
      break;
    }
    case 'expansion':
      body =
        cup(115, 55, 210) +
        line('M203 114V144L160 199H280L237 144V114') +
        dot(220, 112 - (18 + a * 0.55), 18 + a * 0.55, '#a985e8') +
        line('M299 58V185', gold, 6) +
        label(361, 55, a + ' °C') +
        label(220, 245, 'Illustrative size only');
      break;
    case 'diffusion':
      body =
        [100 - v, v]
          .map(
            (n, i) =>
              box(36 + i * 184, 59, 182, 132, '#9982f322') +
              repeatArt(Math.round(n * 0.6), (j) =>
                dot(48 + i * 184 + (j % 10) * 17, 74 + Math.floor(j / 10) * 20, 4, violet),
              ) +
              label(126 + i * 184, 222, n.toFixed(2) + '%'),
          )
          .join('') + label(220, 33, 'Step ' + a + ' · share of dye');
      break;
    case 'probability':
      body =
        repeatArt(
          6,
          (i) =>
            `<g transform="rotate(${60 * i} 220 118)">` +
            shape('M220 118V20A98 98 0 0 1 304.87 69Z', i < a ? violet : '#a9bac655') +
            line('M220 118V20', ink, 1) +
            '</g>',
        ) +
        dot(220, 118, 6, gold) +
        label(220, 249, a + ' of 6 sectors marked');
      break;
  }
  return artFrame(labAssets[p.id].alt + ' · ' + r.detail, body);
}

const labReferences = {
  'ohms-law':
    'Unconnected meters, cell holder, switch, resistor and leads. Use the circuit diagram for connections.',
  pendulum: 'A pivot on a clamp stand, a suspended bob, ruler and stopwatch.',
  density:
    'Balance and cylinders before and after immersion. Read the bottom of the meniscus at eye level. Volumes are schematic.',
  reflection: 'Ray box, plane mirror and protractor on paper.',
  osmosis: 'Comparable potato strips in separate marked cups and a balance.',
  microscopy: 'Compound microscope with slide on stage and spare glass slide.',
  filtration: 'Funnel and filter paper held over a receiving beaker, beside a sand mixture.',
  chromatography: 'Hanging paper with the starting spot above the solvent.',
  neutralization: 'Clamped burette above a conical flask. Simulation only.',
  'spring-extension': 'Spring, load, pointer and ruler on a stable stand.',
  'turning-effect': 'A beam held fixed at the pivot with a single force to one side.',
  refraction: 'Ray box, transparent block and protractor.',
  'thermal-expansion': 'Balloon on a flask in a water bath with thermometer.',
};
const onionCredit =
  'Berkshire Community College Bioscience Image Library · Living cells of onion epidermis · 300× · CC0 1.0';
const onionSource =
  'https://commons.wikimedia.org/wiki/File:Living_cells_of_onion_epidermis_(34062338020).jpg';
const labAssets = Object.fromEntries(
  PRACTICALS.map((p) => [
    p.id,
    {
      file: labReferences[p.id] ? 'lab-art/' + p.id + '.webp' : null,
      alt: labReferences[p.id] || p.title + ' · ' + p.equipment.join(', '),
      attribution: labReferences[p.id] ? 'AI-generated equipment reference' : 'Original SVG reference',
      source: p.source,
      review: 'Independent teacher review pending',
      specimen:
        p.id === 'microscopy'
          ? { file: 'lab-art/onion.webp', attribution: onionCredit, source: onionSource }
          : null,
    },
  ]),
);
function guidedArt(p) {
  let d = '';
  const pair = (fn) => [75, 265].map((x, i) => fn(x, i)).join('');
  const route =
    line('M65 185H226V78H374', violet, 6) +
    dot(65, 185, 9, gold) +
    dot(374, 78, 9, gold) +
    label(65, 157, 'Start') +
    label(370, 49, 'End');
  switch (p.id) {
    case 'starch-test':
    case 'amylase-starch':
      d =
        box(42, 54, 356, 149, '#d8dce7') +
        repeatArt(8, (i) => dot(90 + 89 * (i % 4), 94 + 69 * Math.floor(i / 4), 24, 'white')) +
        label(
          220,
          32,
          p.id === 'starch-test' ? 'Iodine • separate sample wells' : 'Timed samples • active / control',
        ) +
        label(
          220,
          237,
          p.id === 'starch-test' ? 'Sample · positive and negative controls' : 'Mark time above each pair',
        );
      break;
    case 'reducing-sugar':
      d =
        box(75, 145, 290, 78, '#6cbfde80') +
        line('M75 118V223H365V118') +
        repeatArt(3, (i) => line(`M${120 + i * 84} 51v114a16 16 0 0 0 32 0V51`)) +
        line('M88 83H352', violet, 9) +
        label(220, 30, 'Sample and controls · rack') +
        label(220, 248, 'Water bath');
      break;
    case 'crystallization':
      d =
        shape('M40 109H237Q142 243 40 109', '#bfc7da') +
        box(43, 177, 200, 14, ink) +
        label(143, 80, 'Basin') +
        label(140, 219, 'Heatproof mat') +
        repeatArt(3, (i) => shape(`M${297 + 32 * i} 140l14 -23 13 23 -13 19Z`, water)) +
        label(345, 192, 'Crystal forms');
      break;
    case 'germination':
      d =
        pair(
          (x, i) =>
            line(`M${x} 84v87h110V84`) +
            box(x, 151, 110, 20, i ? '#c6ad84' : water) +
            repeatArt(3, (j) => dot(x + 20 + j * 34, 142, 9, '#94643f')) +
            label(x + 55, 205, i ? 'Dry' : 'Moist'),
        ) + label(220, 51, 'Equal seed counts');
      break;
    case 'soil-drainage':
      d =
        pair(
          (x, i) =>
            line(`M${x} 50h100l-43 64v30h-14v-30Z M${x + 22} 132v82h56v-82`) +
            shape(`M${x + 13} 63h74l-30 44h-14Z`, i ? '#966744' : '#ceb082') +
            label(x + 50, 239, 'Soil ' + (i ? 'B' : 'A')),
        ) + label(220, 30, 'Same input · same interval');
      break;
    case 'fieldwork-transect':
      d =
        line('M46 140H396', violet, 5) +
        repeatArt(6, (i) => dot(46 + 70 * i, 140, 10, gold) + label(46 + 70 * i, 186, 'P' + (i + 1))) +
        label(220, 65, 'Equal sampling intervals');
      break;
    case 'map-scale':
      d =
        route +
        label(146, 209, 'Segment A') +
        label(292, 143, 'Segment B') +
        label(220, 244, 'Example 1 : 1,000 · 1 cm = 10 m');
      break;
    case 'school-lunch':
      d =
        dot(120, 131, 88, '#becadb') +
        dot(120, 131, 68, '#eef1f5') +
        line('M52 131H187M120 131V64', '#636b83') +
        label(313, 90, 'Item × quantity') +
        label(313, 135, 'Unit price') +
        label(313, 180, 'Serving count');
      break;
    case 'paper-bridge':
      d =
        box(56, 137, 62, 71, ink) +
        box(322, 137, 62, 71, ink) +
        line('M66 134H376', violet, 8) +
        box(199, 90, 42, 39, gold) +
        line('M118 208v12H322v-12') +
        label(220, 247, 'Fixed span') +
        label(220, 62, 'Agreed safe load');
      break;
    case 'observational-drawing':
      d =
        dot(58, 41, 19, gold) +
        line('M81 54L124 84M116 69L124 84H107', gold) +
        shape('M170 187Q390 142 382 198Q340 231 170 211Z', '#9294ad') +
        dot(170, 150, 66, '#69519d') +
        dot(158, 136, 50, '#9485d8') +
        dot(142, 117, 15, '#e3dfff') +
        label(299, 65, 'Light direction');
      break;
    case 'passing-skill':
      d =
        dot(73, 134, 25, gold) +
        line('M118 134H316L295 116M316 134L295 152', violet, 6) +
        box(328, 71, 54, 130, water) +
        label(354, 53, 'Target') +
        label(220, 224, 'Equal passing distance');
      break;
    case 'ensemble-rhythm':
      d =
        repeatArt(
          8,
          (i) =>
            dot(45 + i * 50, 130, i % 4 ? 10 : 19, i % 4 ? water : violet) +
            label(45 + i * 50, 179, (i % 4) + 1),
        ) + label(219, 66, 'Cue • two groups of four');
      break;
    case 'transpiration':
      d =
        pair(
          (x, i) =>
            cup(x, 51) +
            box(x - 5, 104, 100, 12, ink) +
            line(`M${x + 45} 190V48`, '#32936c', 5) +
            shape(`M${x + 45} 77q-43 0 -41 -26 37 0 41 26q40 0 41 -26 -30 0 -41 26`, '#32936c') +
            label(x + 45, 238, 'Shoot ' + (i ? 'B' : 'A')),
        ) + label(220, 28, 'Seal both containers');
      break;
    case 'spreadsheet-results':
      d =
        repeatArt(
          5,
          (i) =>
            box(13 + i * 83, 63, 79, 46, '#aba5ef') +
            label(53 + i * 83, 94, ['Group', 'B', 'C', 'D', 'Mean'][i], '#191536') +
            box(13 + i * 83, 113, 79, 46, '#99bdd84d'),
        ) + label(220, 206, 'E2 = AVERAGE(B2:D2)');
      break;
  }
  return artFrame(labAssets[p.id].alt, d);
}
function referenceArt(p) {
  const asset = labAssets[p.id],
    model = MODEL_CONTROLS[p.mode];
  const diagram = model
    ? liveArt(
        p,
        model.map((c) => c[4]),
      )
    : guidedArt(p);
  return `<figure class="reference-art">
   ${asset.file ? `<img src="${labArt(p.id)}" alt="${esc(asset.alt)}"><div hidden>${diagram}</div>` : diagram}
   <figcaption>${asset.file ? esc(asset.alt) + ' · Generated reference, not evidence.' : 'Illustrative layout · not collected evidence'}</figcaption></figure>
   ${p.mode === 'circuit' ? `<details open><summary>Connections · ammeter in series, voltmeter in parallel</summary>${diagram}</details>` : ''}
   ${
     asset.specimen
       ? `<figure class="reference-art"><img src="${labArt('onion')}" alt="Real onion epidermis showing adjoining cells and their boundaries"><div hidden>Specimen image unavailable. Use a teacher-provided slide.</div>
   <figcaption><a href="${onionSource}" target="_blank" rel="noopener">${onionCredit}</a>. Fixed reference, independent of the lens controls.</figcaption></figure>`
       : ''
   }`;
}
document.addEventListener(
  'error',
  (e) => {
    const img = e.target;
    if (img.matches?.('.reference-art img')) {
      img.hidden = true;
      img.nextElementSibling.hidden = false;
      img.parentElement.querySelector('figcaption').prepend('Image unavailable. ');
    }
  },
  true,
);
