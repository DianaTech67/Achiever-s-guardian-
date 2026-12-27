// Optional integration suite. Start the ordinary loopback server and build both previews first.
// Provide playwright-core via NODE_PATH or the local development environment.
const { chromium } = require('playwright-core');
const fs = require('node:fs'),
  assert = require('node:assert/strict');
const url = 'http://127.0.0.1:4173/';
const screens =
  process.env.LAB_SCREENS || fs.mkdtempSync(require('path').join(require('os').tmpdir(), 'lab-'));
fs.mkdirSync(screens, { recursive: true });
console.log('Browser evidence', screens);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-webgl'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 932 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 180));
  });
  const by = (s) => page.locator(s),
    click = (s) => by(s).click(),
    tab = (t) => click('.lab-tabs [data-lab-tab="' + t + '"]'),
    select = (s, v) => by(s).selectOption(v);
  const download = async (selector) => {
    const [file] = await Promise.all([page.waitForEvent('download'), click(selector)]);
    assert(!(await file.failure()));
    return fs.readFileSync(await file.path(), 'utf8');
  };
  const checkWidth = async () =>
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'overflow: ' + (await by('#lab-investigation h2').innerText()),
    );

  const open = async (id) => {
    await page.goto(url + '#lab?activity=' + id);
    await by('[data-investigation="' + id + '"][aria-pressed=true]').waitFor();
    await click('[data-view-lab=experiment]');
  };
  const fill = (s, value) => by(s).fill(String(value));
  const record = async (values = []) => {
    for (const [i, v] of values.entries()) await fill('[data-observation="' + i + '"]', v);
    await click('#lab-record');
    assert.match(await by('#lab-status').innerText(), /Recorded/);
  };
  const assess = async (n, reason) => {
    await tab('check');
    if (n != null) await fill('[data-check=number]', n);
    if (reason) await fill('[data-check=reason]', reason);
    if (await by('[data-check=gradient]').count()) await fill('[data-check=gradient]', 0.1);
    await by('[value="0"][data-check=concept]').check();
    await click('#lab-evaluate');
    const result = await by('#lab-feedback').innerText();
    assert.match(result, n != null ? /Matches/ : /not graded/);
    assert(!result.includes('Recheck'), result);
  };
  const plot = async () => {
    await tab('report');
    await click('#lab-plot');
    await by('.plot svg').waitFor();
    await checkWidth();
  };
  const shot = async (name, selector) => {
    await by(selector).evaluate((el) => el.scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(350);
    await page.screenshot({ path: screens + '/' + name + '.png' });
  };
  page.on('dialog', (dialog) => dialog.accept());
  try {
    await page.goto(url + '#lab?activity=probability');
    await by('#lab-root').waitFor();
    assert(await by('[data-investigation="probability"][aria-pressed=true]').isVisible());
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const theme of ['light', 'dark']) {
        const result = await page.evaluate(async (theme) => {
          applyStudentTheme(theme);
          let problems = [];
          for (const p of PRACTICALS) {
            document.querySelector('[data-investigation="' + p.id + '"]').click();
            for (const img of document.querySelectorAll('.reference-art img')) await img.decode();
            for (const view of ['setup', 'experiment', 'report', 'check']) {
              if (view === 'experiment') document.querySelector('[data-view-lab="experiment"]').click();
              if (['report', 'check'].includes(view))
                document.querySelector('[data-lab-tab="' + view + '"]').click();
              const root = document.querySelector('#lab-root');
              if (
                root.scrollWidth > root.clientWidth + 2 ||
                document.documentElement.scrollWidth > innerWidth ||
                root.innerText.includes('undefined')
              )
                problems.push([
                  p.id,
                  view,
                  root.scrollWidth,
                  root.clientWidth,
                  document.documentElement.scrollWidth,
                ]);
              if (
                view === 'experiment' &&
                MODEL_CONTROLS[p.mode] &&
                !document.querySelector('#flat-model svg')
              )
                throw Error(p.id);
            }
          }
          return problems;
        }, theme);
        console.log(width, theme, result.length, result.slice(0, 3));
        assert.deepEqual(result, []);
        for (const id of ['pendulum', 'microscopy', 'ohms-law', 'paper-bridge']) {
          await by('[data-investigation="' + id + '"]').evaluate((b) => b.click());
          await page.evaluate(() => Promise.all([...document.images].map((x) => x.decode().catch(() => {}))));
          if (id !== 'microscopy') await click('[data-view-lab=experiment]');
          await by('#lab-content').screenshot({
            path: screens + '/' + width + '-' + theme + '-' + id + '.png',
          });
        }
      }
    }
    assert.deepEqual(errors, []);

    await page.setViewportSize({ width: 1440, height: 932 });
    await page.evaluate(() => applyStudentTheme('light'));

    await page.goto(url + '#lab');
    await by('[data-lab-tab=bench][aria-pressed=true]').waitFor();
    await select('#lab-year', '4');
    assert.equal(await by('#lab-cards button').count(), 1);
    await fill('#lab-search', 'no-activity-zz');
    assert.equal(await by('#lab-investigation').count(), 0);
    await click('#lab-clear-search');
    await select('#lab-subject', 'ICT');
    assert.equal(
      await by('[aria-pressed=true][data-investigation]').getAttribute('data-investigation'),
      'spreadsheet-results',
    );
    await click('#lab-clear-search');
    await click('#lab-browse-all');
    await click('[data-investigation=probability]');
    assert(await by('[data-investigation=probability]').isVisible());
    await open('ohms-law');
    await record();
    await by('#model-a').press('End');
    await record();
    await by('#model-b').press('End');
    await record();
    await tab('report');
    assert.match(await by('.lab-warning').innerText(), /Mixed/);
    await tab('bench');
    await click('[data-remove-row="2"]');
    await plot();
    await click('#lab-connect');
    await shot('physics-report', '.plot');
    await assess('.600');
    await select('#lab-trial', '0');
    assert.equal(await by('[data-check=number]').inputValue(), '');
    await select('#lab-trial', '1');
    assert.match(await by('#lab-feedback').innerText(), /Matches/);
    await tab('report');
    await fill('#report-conclusion', 'My independent conclusion');
    await click('#lab-save-report');
    const txt = await download('#lab-download-report');
    assert.match(txt, /My independent conclusion/);
    assert.match(txt, /Graph · scatter/);
    await tab('bench');
    await click('#lab-reset');
    assert.equal(await by('tbody tr').count(), 0);
    await page.reload();
    await by('#lab-root').waitFor();
    await tab('report');
    assert.equal(await by('tbody tr').count(), 2);
    assert.equal(await by('#report-conclusion').inputValue(), 'My independent conclusion');
    await click('#lab-clear-report');
    assert.equal(await by('tbody tr').count(), 0);
    console.log('Physics, selection, mixed controls, graph, saved report and trial switching passed');
    await open('filtration');
    await record(['none', 'none', 'initial']);
    await by('#model-a').press('End');
    await record(['sand', 'cloudy', 'colour alone insufficient']);
    await assess(null, 'The filter paper');
    await tab('report');
    assert.equal(await by('#lab-plot').count(), 0);
    await open('osmosis');
    await record();
    await by('#model-b').press('Home');
    await record();
    await assess(-75);
    await tab('report');
    assert.equal(await by('#lab-plot').count(), 0);
    await open('starch-test');
    await click('#lab-record');
    assert.match(await by('#lab-status').innerText(), /Complete/);
    await record(['control', 'unexpected', 'repeat']);
    await record(['sample', 'unclear', 'inconclusive']);
    await assess(null, 'Compare both with a teacher.');
    await tab('report');
    assert.match(await by('table').innerText(), /unexpected/);
    await open('probability');
    await record();
    await by('#model-a').press('ArrowRight');
    await record();
    await assess('2/3');
    await plot();
    await open('paper-bridge');
    await record(['flat', 20, 10, '1 cm', 'small deflection']);
    await record(['folded', 20, 20, '1 cm', 'stable']);
    await plot();
    await assess(null, 'Equal spans');
    await open('spreadsheet-results');
    await fill('[data-lab-field=unit]', 'g');
    await fill('[data-sheet-row="0"][data-sheet-col="0"]', '-20');
    await click('#sheet-record');
    assert.match(await download('#sheet-download'), /-20/);
    await plot();
    await assess('6');
    await select('#lab-trial', '0');
    await assess('-5.167');
    console.log(
      'Qualitative chemistry, example masses, biology, probability, engineering and spreadsheet passed',
    );
    await open('pendulum');
    assert(!(await by('#lab-motion').isVisible()));
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await click('#lab-motion');
    assert.equal(await by('.bob').evaluate((el) => getComputedStyle(el).animationPlayState), 'running');
    await click('#lab-motion');
    assert.equal(await by('.bob').evaluate((el) => getComputedStyle(el).animationPlayState), 'paused');
    await click('#look-toggle');
    await shot('pendulum-desktop', '#flat-model');
    await page.goto(url + '#account');
    await by('#lab-root').waitFor({ state: 'detached' });
    assert.equal(await by('.bob').count(), 0);
    await page.goto(url + '#membership');
    await by('#trial-membership-status').waitFor();
    await page.goto(url + '#lab?activity=missing-id');
    await by('text=Investigation unavailable').waitFor();
    assert(!(await page.evaluate(() => window.THREE)));
    const founder = require('url').pathToFileURL(
      require('path').resolve('../Achievers-Guardian-Founder-Review.html'),
    ).href;
    await page.goto(founder + '#lab?activity=microscopy');
    await by('#lab-root').waitFor();
    await page.evaluate(() =>
      Promise.all([...document.querySelectorAll('.reference-art img')].map((x) => x.decode())),
    );
    await click('[data-view-lab=experiment]');
    await select('#model-b', '40');
    await record();
    await assess(400);
    console.log('Motion, navigation, account, trial view, unavailable route and private preview passed');
    assert.deepEqual(errors, []);

    await page.emulateMedia({ reducedMotion: 'reduce' });

    const phone = await browser.newPage({
      viewport: { width: 320, height: 780 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
      serviceWorkers: 'block',
    });
    phone.setDefaultTimeout(6000);
    phone.on('pageerror', (err) => errors.push(err.message));
    const tap = (s) => phone.locator(s).tap(),
      snap = async (name, selector) => {
        await phone.locator(selector).evaluate((el) => el.scrollIntoView({ block: 'center' }));
        await phone.waitForTimeout(250);
        await phone.screenshot({ path: screens + '/' + name + '.png' });
      };
    await phone.goto(url + '#lab?activity=ohms-law');
    await tap('[data-view-lab=experiment]');
    await snap('mobile-circuit', '.lab-simulator');
    await tap('#lab-record');
    await tap('[data-lab-tab=report]');
    await tap('#lab-plot');
    assert(await phone.evaluate(() => document.documentElement.scrollWidth === innerWidth));
    await tap('[data-lab-tab=check]');
    await phone.locator('[data-check=number]').fill('.300');
    await phone.locator('[data-check=gradient]').fill('.100');
    await tap('[data-check=concept][value="0"]');
    await tap('#lab-evaluate');
    assert.match(await phone.locator('#lab-feedback').innerText(), /Matches/);
    await phone.setViewportSize({ width: 390, height: 830 });
    await tap('#look-toggle');
    await phone.goto(url + '#lab?activity=microscopy');
    await phone.waitForSelector('[data-investigation=microscopy][aria-pressed=true]');
    await phone.evaluate(() =>
      Promise.all([...document.querySelectorAll('.reference-art img')].map((i) => i.decode())),
    );
    await snap('mobile-microscope', '.reference-art:first-child');
    await phone.route('**/premium/lab-art/density.webp', (route) => route.abort());
    await phone.goto(url + '#lab?activity=density');
    await phone.waitForSelector('.reference-art div:not([hidden]) svg');
    assert(await phone.locator('.reference-art img').isHidden());
    await phone.evaluate(() => {
      premiumWatchVisit = premiumVisit;
      premiumWatchFeature = 'lab';
      getGuardianSession = async () => ({
        entitlements: { lab: false },
        signedIn: true,
        trial: { endsAt: 1 },
      });
      return checkPremiumWatch();
    });
    assert.equal(await phone.locator('#lab-root').count(), 0);
    assert.match(await phone.locator('#premium-access-status').innerText(), /ended/);
    await phone.close();
    await page.goto(url + '#lab?activity=paper-bridge');
    await by('[data-view-lab=experiment]').waitFor();
    await page.setViewportSize({ width: 768, height: 1024 });
    await by('[data-view-lab=experiment]').press('Enter');
    await record(['folded', 20, 15, '1 cm', 'held']);
    await shot('tablet-design', '.lab-inputs');
    assert.deepEqual(errors, []);
    console.log('PASS touch, keyboard, failed image and forced expired watch response.');
    const p = page;
    await p.setViewportSize({ width: 1440, height: 980 });
    const delay = (n) => p.waitForTimeout(n),
      nav = (path) => click('#nav [href="#' + path + '"]');

    await p.goto(url + '#home');
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload();
    await nav('plan');
    await by('#focus-sound').selectOption('rain');
    await click('#focus-start');
    await by('#focus-clock').waitFor();
    const deadline = await p.evaluate(() => focusState.active.until);
    await click('#focus-minimise');
    for (const path of ['library', 'plan', 'home', 'lab', 'home', 'library', 'lab']) await nav(path);
    await by('#lab-root').waitFor();
    await click('#lab-browse-all');
    await click('[data-investigation=ohms-law]');
    await click('[data-view-lab=experiment]');
    await click('#lab-record');
    await click('#look-toggle');
    await delay(350);
    assert.equal(await by('#lab-content tbody tr').count(), 1);
    assert.equal(await p.evaluate(() => focusState.active.until), deadline);
    assert.equal(await p.evaluate(() => playing.context.state), 'running');
    await click('#focus-indicator');
    await click('#focus-end');
    console.log('Rapid navigation + reload + lab reading + theme + focus/audio passed');
    await p.goto(url + '#meetings');
    await click('#meeting-create button');
    const code = await by('#room-code').inputValue();
    assert.equal(code.length, 32);
    await click('#leave-meeting');
    console.log('Local room create + close passed');
    await p.goto(url + '#settings');
    await click('#reset-data');
    await by('#cancel-reset').waitFor();
    await click('#cancel-reset');
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
})();
