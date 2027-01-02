import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';

const processes = [];
const suites = ['welcome-browser', 'brand-theme-browser', 'local-bank-browser', 'browser', 'exam-chapters-browser', 'preparation-browser', 'preparation-mastery-browser', 'study-browser', 'learning-progress-browser', 'interaction-browser', 'interaction-safety-browser', 'knowledge-browser', 'materials-browser', 'reading-browser', 'sync-browser', 'study-improvements-browser', 'reliability-browser', 'daily-notes-browser', 'optimization-browser', 'recovery-browser', 'catalog-history-browser', 'practice-layout-browser', 'learning-experience-browser', 'product-improvements-browser'];
// Includes durable calendar, knowledge-aid and motion regressions.
suites.push('calendar-motion-browser', 'peer-browser');
suites.push('second-round-browser', 'offline-browser');
suites.push('keyboard-navigation-browser', 'cet-browser');
// Mobile navigation and scroll restoration both exercise WebKit.
const mobile = ['mobile-navigation-browser', 'list-position-browser'];
suites.unshift(...mobile);
suites.push('usability-review-browser');
suites.push('collection-navigation-browser');
suites.push('visual-polish-browser');
const glass = ['liquid-glass-browser', 'glass-renderer-browser', 'glass-controls-browser'];
suites.push(...glass);
suites.push('supplemental-analysis-browser');
suites.push('section-knowledge-browser');
suites.push('difficulty-favorite-browser');
const audit = 'question-audit-browser';
suites.push(audit);
suites.push('neu-clarity-browser');
suites.push('learning-followup-browser', 'final-exams-browser', 'linear-practice-browser');
suites.push('practice-round-browser', 'revision-focus-browser');
suites.push('gpa-browser', 'cet6-audio-browser', 'interface-motion-browser');
suites.push('tutor-browser', 'app-install-browser', 'xigai-browser');
const requested = process.argv.slice(2);
// Derive the CI matrix from the local suite list so new tests cannot be omitted.
if (requested.length === 1 && requested[0] === '--ci-matrix') {
  // The full-catalog audit takes about a minute. Assign it to the lightest
  // batch instead of pairing it with the welcome and reliability checks.
  const groups = [[], [], [], [audit]];
  suites.filter(name => name !== audit && !mobile.includes(name) && !glass.includes(name))
    .forEach((name, i) => groups[i % groups.length].push(name));
  // On CPU renderers the navigation tests alone can take several minutes.
  const [navigation, ...controls] = glass;
  const include = [
    {name:'mobile', suites:mobile.join(' ')},
    {name:'glass-navigation', graphics:'webgl', suites:navigation},
    {name:'glass-controls', graphics:'webgl', suites:controls.join(' ')},
    ...groups.map((group, index) => ({
      name:'batch-' + (index + 1), chromiumOnly:true, suites:group.join(' '),
    })),
  ];
  console.log(JSON.stringify({include}));
  process.exit(0);
}
if (requested.some(name => !suites.includes(name))) throw new Error('Unknown browser suite');
const python = process.env.PYTHON || 'python3';
const serviceDiagnostics = [];
async function start(command, args) {
  const child = spawn(command, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  processes.push(child);
  let diagnostic = '';
  child.stderr.on('data', chunk => { diagnostic = (diagnostic + chunk).slice(-10000); });
  serviceDiagnostics.push(() => diagnostic);
  const lines = createInterface({ input: child.stdout });
  const first = await Promise.race([
    once(lines, 'line').then(([line]) => line),
    once(child, 'exit').then(([code]) => { throw new Error(`Test service exited: ${code}\n${diagnostic}`); }),
    once(child, 'error').then(([error]) => { throw error; }),
  ]);
  lines.close();
  return first;
}
async function run(file, env) {
  const started = Date.now();
  console.log('[browser] starting', file);
  const child = spawn(process.execPath, [file], { stdio: ['inherit', 'inherit', 'pipe'], env: { ...process.env, ...env } });
  processes.push(child);
  let failure = '';
  child.stderr.on('data', chunk => {
    process.stderr.write(chunk);
    failure = (failure + chunk).slice(-12000);
  });
  const [code] = await once(child, 'close');
  console.log('[browser]', file, 'exit', code, Math.round((Date.now() - started)/1000) + 's');
  if (code !== 0) {
    for (const diagnostic of serviceDiagnostics) process.stderr.write(diagnostic());
    const detail = failure.replace(/\u001b\[[0-9;]*m/g, '').trim();
    if (process.env.GITHUB_ACTIONS === 'true') {
      const escaped = detail.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
      process.stdout.write(`::error title=${file} failed::${escaped || `Process exited with code ${code}`}\n`);
    }
    throw new Error(`${file} failed (${code})${detail ? '\n' + detail : ''}`);
  }
}
try {
  const rootLine = await start(python, ['server.py', '--port', '0']);
  const rootURL = rootLine.match(/http:\/\/\S+/)[0].replace(/\/$/, '');
  await run('tests/pages-smoke.mjs', { LOCAL_NEUMATHE_URL: rootURL,
    ...(process.env.ZHIXING_GRAPHICS ? { ZHIXING_GRAPHICS:'native' } : {}) });
  const prefixLine = await start(python, ['server.py', '--port', '0', '--prefix', 'test-repo']);
  const baseURL = prefixLine.match(/http:\/\/\S+/)[0].replace(/\/$/, '');
  const backend = JSON.parse(await start(python, ['tests/live_api.py', new URL(baseURL).origin]));
  const env = { LOCAL_NEUMATHE_URL: baseURL, ZHIXING_TEST_API: backend.url, ZHIXING_TEST_KEY: backend.key, ZHIXING_TEST_AI: backend.ai };
  for (const file of requested.length ? requested : suites)
    await run(`tests/${file}.mjs`, env);
  console.log('Browser regression passed at root and /test-repo/, including real backend sync.');
} finally {
  for (const child of processes) if (child.exitCode === null) child.kill('SIGTERM');
}
