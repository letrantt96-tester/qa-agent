#!/usr/bin/env node
/**
 * Evidence capture for test runs and spec/qna observations on the shop.
 *
 * Opens a real (headed) Chromium window, draws a red box around the element(s) that
 * prove the result, adds an "Actual / Expected" note for FAIL, then captures the whole
 * browser window, address bar included, through the Windows API (capture-window.ps1).
 *
 * Library use (inside a run script):
 *   import { launchEvidenceBrowser, captureEvidence } from '../.agents/skills/get-evidence/scripts/evidence.mjs';
 *   const { page, close } = await launchEvidenceBrowser();
 *   await page.goto('https://e-commerce-dev.hoctest.com/shop/');
 *   const info = await captureEvidence(page, {
 *     id: 'SHOP-TC-02', status: 'PASS',
 *     highlight: page.locator('.woocommerce-result-count'),
 *     out: 'evidence/2026-12-27-0915-shop-SHOP-TC-02.png',
 *     log: { file: 'evidence/2026-12-27-shop.md', data: '...', check: '...' },
 *   });
 *   await close();
 *
 * CLI use (one page, no interaction): run with --help.
 */
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CAPTURE_PS1 = path.join(HERE, 'capture-window.ps1');
const OVERLAY_ID = '__qa_evidence_overlay__';
const TIME_ZONE = 'Asia/Ho_Chi_Minh';
const executableByContext = new WeakMap();

/** Current time in GMT+7 as "YYYY-MM-DD HH:mm:ss". */
function nowGmt7() {
  return new Date().toLocaleString('sv-SE', { timeZone: TIME_ZONE });
}

/**
 * Date and time for evidence file names, in GMT+7: { day: "YYYY-MM-DD", time: "HHmm" }.
 * Call it once at the start of a run so every image of that run shares the same stamp.
 */
export function evidenceStamp() {
  const [day, time] = nowGmt7().split(' ');
  return { day, time: time.slice(0, 5).replace(':', '') };
}

/**
 * Launches a headed Chromium in a fresh temporary profile (empty cart, not logged in).
 * The page fills the window (viewport null) so the screenshot shows the page as a user sees it.
 * Pass `viewport: { width, height }` only to emulate a smaller screen inside the window.
 */
export async function launchEvidenceBrowser({ width = 1440, height = 900, viewport = null, ...contextOptions } = {}) {
  if (process.platform !== 'win32') {
    throw new Error('get-evidence captures the real browser window through the Windows API; run it on Windows.');
  }
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-evidence-'));
  // "Always show full URLs": keep the scheme (http/https) visible in the address bar.
  fs.mkdirSync(path.join(userDataDir, 'Default'), { recursive: true });
  fs.writeFileSync(
    path.join(userDataDir, 'Default', 'Preferences'),
    JSON.stringify({ omnibox: { prevent_url_elisions: true } }),
  );
  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    viewport,
    timezoneId: TIME_ZONE,
    args: [`--window-size=${width},${height}`, '--window-position=40,40'],
    ...contextOptions,
  });
  executableByContext.set(context, contextOptions.executablePath ?? chromium.executablePath());
  const page = context.pages()[0] ?? (await context.newPage());
  const close = async () => {
    await context.close();
    fs.rmSync(userDataDir, { recursive: true, force: true });
  };
  return { context, page, close };
}

async function browserVersion(page) {
  const session = await page.context().newCDPSession(page);
  try {
    const { product } = await session.send('Browser.getVersion');
    const version = product.split('/').pop();
    const exe = executableByContext.get(page.context()) ?? '';
    return exe.includes('ms-playwright') ? `Chrome for Testing ${version} (Playwright)` : product.replace('/', ' ');
  } finally {
    await session.detach();
  }
}

function drawOverlay({ overlayId, boxes, tag, note }) {
  document.getElementById(overlayId)?.remove();
  const pad = 4;
  const root = document.createElement('div');
  root.id = overlayId;
  root.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:2147483647;font:13px/1.4 Arial,Helvetica,sans-serif;';

  for (const b of boxes) {
    const frame = document.createElement('div');
    frame.style.cssText =
      `position:fixed;left:${b.x - pad}px;top:${b.y - pad}px;width:${b.width + pad * 2}px;height:${b.height + pad * 2}px;` +
      'border:3px solid #e00000;border-radius:4px;box-sizing:border-box;';
    root.appendChild(frame);
  }

  const first = boxes[0];
  const label = document.createElement('div');
  label.textContent = tag;
  label.style.cssText =
    `position:fixed;left:${Math.max(0, first.x - pad)}px;top:${Math.max(0, first.y - pad - 22)}px;` +
    'background:#e00000;color:#fff;padding:2px 8px;border-radius:3px;font-weight:bold;white-space:nowrap;';
  root.appendChild(label);
  document.documentElement.appendChild(root);
  label.style.left = `${Math.max(0, Math.min(first.x - pad, innerWidth - label.offsetWidth - 8))}px`;

  if (note) {
    const box = document.createElement('div');
    box.style.cssText =
      'position:fixed;left:0;top:0;max-width:520px;background:#fff;color:#111;border:2px solid #e00000;' +
      'border-radius:4px;padding:8px 10px;box-shadow:0 2px 8px rgba(0,0,0,.25);white-space:pre-wrap;';
    for (const [key, value] of note) {
      const line = document.createElement('div');
      const strong = document.createElement('b');
      strong.textContent = `${key}: `;
      line.append(strong, document.createTextNode(value));
      box.appendChild(line);
    }
    root.appendChild(box);
    // Try spots around the first box, then the viewport corners; take the first one that stays on
    // screen and covers neither a red box nor the label, so the note never hides the proof.
    const h = box.offsetHeight;
    const w = box.offsetWidth;
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
    const lr = label.getBoundingClientRect();
    const keepClear = boxes
      .map((b) => ({ l: b.x - pad, t: b.y - pad, r: b.x + b.width + pad, b: b.y + b.height + pad }))
      .concat([{ l: lr.left, t: lr.top, r: lr.right, b: lr.bottom }]);
    const alignedLeft = clamp(first.x - pad, 0, innerWidth - w - 8);
    const besideTop = clamp(first.y - pad, 0, innerHeight - h - 8);
    const candidates = [
      [alignedLeft, first.y + first.height + pad + 8],
      [alignedLeft, first.y - pad - 30 - h],
      [first.x + first.width + pad + 12, besideTop],
      [first.x - pad - 12 - w, besideTop],
      [innerWidth - w - 8, innerHeight - h - 8],
      [8, innerHeight - h - 8],
      [innerWidth - w - 8, 8],
      [8, 8],
    ];
    const onScreen = ([l, t]) => l >= 0 && t >= 0 && l + w <= innerWidth && t + h <= innerHeight;
    const clear = ([l, t]) => keepClear.every((k) => l + w <= k.l || l >= k.r || t + h <= k.t || t >= k.b);
    const [left, top] = candidates.find((c) => onScreen(c) && clear(c)) ?? candidates.find(onScreen) ?? [0, 0];
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;
  }
}

function appendLog(log, info, { actual, expected, observed, question }) {
  const file = path.resolve(log.file);
  const rel = path.relative(path.dirname(file), info.file).split(path.sep).join('/');
  const rows = [
    ['Thời điểm', `${info.time} GMT+7`],
    ['Trình duyệt', `${info.browser}, cửa sổ ${info.window} px`],
    ['URL', info.url],
    ['Dữ liệu đã dùng', log.data ?? '—'],
    ['Kiểm tra', log.check ?? '—'],
  ];
  if (info.status === 'FAIL') rows.push(['Actual', actual], ['Expected', expected]);
  if (info.status === 'OBSERVED') rows.push(['Observed', observed], ...(question ? [['Question', question]] : []));
  rows.push(['Ảnh', `![${info.id}](${encodeURI(rel)})`]);
  const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
  let md = fs.existsSync(file) ? '' : `# Evidence: ${log.heading ?? path.basename(file, '.md')}\n`;
  md += `\n## ${info.id}: ${info.status}\n\n| Mục | Nội dung |\n|---|---|\n`;
  md += rows.map(([k, v]) => `| ${k} | ${cell(v)} |`).join('\n') + '\n';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.appendFileSync(file, md, 'utf8');
}

/**
 * Highlights the proof on the page and captures the whole browser window.
 *
 * @param {import('playwright').Page} page
 * @param {object} o
 * @param {string} o.id        Test case, bug, rule or question id, e.g. "SHOP-TC-02", "CART-CX-04".
 * @param {'PASS'|'FAIL'|'OBSERVED'} o.status
 *        PASS/FAIL: decided beforehand from values read on the page.
 *        OBSERVED: an observation made while writing a spec or a qna question (no verdict).
 * @param {import('playwright').Locator|import('playwright').Locator[]} o.highlight
 *        Element(s) that show the expected result (PASS), the wrong point (FAIL) or the
 *        observed behaviour (OBSERVED). A locator that matches several elements boxes each of them.
 * @param {string} [o.actual]   Required for FAIL: what the page shows, verbatim.
 * @param {string} [o.expected] Required for FAIL: what the test case expects, with the rule id.
 * @param {string} [o.observed] Required for OBSERVED: what the page shows, verbatim where it quotes UI text.
 * @param {string} [o.question] Optional for OBSERVED: the qna question this observation supports.
 * @param {string} o.out        PNG path.
 * @param {{file:string, data?:string, check?:string, heading?:string}} [o.log]
 *        Appends an entry to the evidence markdown file.
 * @param {boolean} [o.moveMouseAway=true] Set false when the hover state is itself the proof.
 * @param {boolean} [o.scrollIntoView=true] Set false to keep the current scroll position (e.g. a hover
 *        state that scrolling would lose, or boxes far apart that are already on screen).
 * @returns {Promise<object>} Capture details, including the text of the boxed elements.
 */
export async function captureEvidence(
  page,
  { id, status, highlight, actual, expected, observed, question, out, log, moveMouseAway = true, scrollIntoView = true } = {},
) {
  if (!id) throw new Error('id is required, e.g. SHOP-TC-02');
  if (!['PASS', 'FAIL', 'OBSERVED'].includes(status)) throw new Error('status must be PASS, FAIL or OBSERVED');
  if (!out) throw new Error('out (PNG path) is required');
  if (status === 'FAIL' && (!actual || !expected)) throw new Error('FAIL evidence needs both actual and expected');
  if (status === 'OBSERVED' && !observed) throw new Error('OBSERVED evidence needs observed');
  const locators = [highlight].flat().filter(Boolean);
  if (locators.length === 0) throw new Error('highlight needs at least one locator: the element that proves the result');

  const handles = [];
  for (const locator of locators) {
    const matches = await locator.all();
    if (matches.length === 0) throw new Error(`highlight locator matched nothing: ${locator}`);
    handles.push(...matches);
  }
  // behavior 'instant' overrides CSS smooth scrolling, which would move the page after the boxes are measured.
  if (scrollIntoView) {
    await handles[0].evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }));
  }
  // Move the pointer off the content so hover effects (e.g. a card's button) do not leak into the shot.
  if (moveMouseAway) await page.mouse.move(0, 0);
  await page.waitForTimeout(300); // let lazy images and sticky headers settle after scrolling
  // Wait until the scroll position stops changing (anchor jumps or theme scripts may still be scrolling).
  await page.evaluate(async () => {
    let last = -1;
    for (let i = 0; i < 30 && scrollY !== last; i++) {
      last = scrollY;
      await new Promise((r) => setTimeout(r, 100));
    }
  });

  const boxes = [];
  const highlightedText = [];
  for (const handle of handles) {
    const box = await handle.boundingBox();
    if (box && box.width > 0 && box.height > 0) {
      boxes.push(box);
      // Inputs keep their text in .value, not in innerText.
      const text = await handle.evaluate((el) => (['INPUT', 'TEXTAREA'].includes(el.tagName) ? el.value : el.innerText));
      highlightedText.push(String(text).trim().slice(0, 300));
    }
  }
  if (boxes.length === 0) throw new Error('the highlighted elements are not visible on screen');

  const time = nowGmt7();
  let note = null;
  if (status === 'FAIL') note = [['Actual', actual], ['Expected', expected]];
  if (status === 'OBSERVED') note = question ? [['Observed', observed], ['Question', question]] : [['Observed', observed]];
  await page.evaluate(drawOverlay, { overlayId: OVERLAY_ID, boxes, tag: `${id} · ${status} · ${time}`, note });
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.bringToFront();

  const title = await page.title();
  const outFile = path.resolve(out);
  const exe = executableByContext.get(page.context()) ?? chromium.executablePath();
  const args = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', CAPTURE_PS1, '-ExePath', exe, '-Out', outFile];
  if (title) args.push('-TitleHint', title);
  const run = spawnSync('powershell.exe', args, { encoding: 'utf8' });
  await page.evaluate((overlayId) => document.getElementById(overlayId)?.remove(), OVERLAY_ID);
  if (run.status !== 0) throw new Error(`window capture failed: ${(run.stderr || run.stdout).trim()}`);
  const captured = JSON.parse(run.stdout.trim().split(/\r?\n/).pop());

  // The address bar is part of the proof: reject the shot unless it showed the page URL during capture.
  // Chrome shows percent-encoded characters decoded (e.g. %E2%80%93 as "–") and drops the slash of a
  // bare origin ("https://host/" shows as "https://host"), so compare normalized forms.
  const url = page.url();
  const decoded = (s) => {
    let v = String(s ?? '').trim();
    try {
      v = decodeURIComponent(v);
    } catch {
      /* keep as is */
    }
    return /^[a-z][a-z0-9+.-]*:\/\/[^/?#]+\/$/i.test(v) ? v.slice(0, -1) : v;
  };
  for (const shown of [captured.addressBefore, captured.addressAfter]) {
    if (decoded(shown) !== decoded(url)) {
      fs.rmSync(outFile, { force: true });
      throw new Error(
        `address bar showed "${shown ?? '(not found)'}" instead of the page URL ${url}. ` +
          'Keyboard input probably went into the browser window. Do not type while evidence is captured, then run again.',
      );
    }
  }

  const info = {
    id,
    status,
    file: outFile,
    url,
    addressBar: captured.addressAfter,
    title,
    time,
    browser: await browserVersion(page),
    window: `${captured.width}×${captured.height}`,
    captureMethod: captured.method,
    highlightedText,
  };
  if (log) appendLog(log, info, { actual, expected, observed, question });
  return info;
}

const USAGE = `Capture evidence for one page (no clicks or typing; write a run script for those).

  node .agents/skills/get-evidence/scripts/evidence.mjs --url <full URL> --highlight <selector> [--highlight <selector> ...]
       --id <SHOP-TC-NN> --status PASS|FAIL|OBSERVED --out <png>
       [--actual <text> --expected <text>]   (FAIL)
       [--observed <text> --question <text>] (OBSERVED)
       [--log <evidence md> --data <data used> --check <what was compared> --heading <title for a new md>]
       [--width 1440 --height 900]

Prints JSON with the URL, HTTP status, capture details and the text inside the boxes.`;

async function cli() {
  const { values: v } = parseArgs({
    options: {
      url: { type: 'string' },
      highlight: { type: 'string', multiple: true },
      id: { type: 'string' },
      status: { type: 'string' },
      actual: { type: 'string' },
      expected: { type: 'string' },
      observed: { type: 'string' },
      question: { type: 'string' },
      out: { type: 'string' },
      log: { type: 'string' },
      data: { type: 'string' },
      check: { type: 'string' },
      heading: { type: 'string' },
      width: { type: 'string' },
      height: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (v.help || !v.url || !v.highlight) {
    console.log(USAGE);
    return;
  }
  const { page, close } = await launchEvidenceBrowser({ width: Number(v.width ?? 1440), height: Number(v.height ?? 900) });
  try {
    const response = await page.goto(v.url, { waitUntil: 'load' });
    const info = await captureEvidence(page, {
      id: v.id,
      status: v.status,
      highlight: v.highlight.map((s) => page.locator(s)),
      actual: v.actual,
      expected: v.expected,
      observed: v.observed,
      question: v.question,
      out: v.out,
      log: v.log ? { file: v.log, data: v.data, check: v.check, heading: v.heading } : undefined,
    });
    console.log(JSON.stringify({ ...info, httpStatus: response?.status() ?? null }, null, 2));
  } finally {
    await close();
  }
}

const invokedDirectly =
  process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === fileURLToPath(import.meta.url).toLowerCase();
if (invokedDirectly) {
  cli().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
