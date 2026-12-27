// Evidence for ECOM-1 (homepage), captured with the get-evidence skill.
// Automated test: ../playwright-ai/tests/ecom-1-homepage.spec.ts
// Run: node evidence-scripts/2026-12-27-homepage.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
import { launchEvidenceBrowser, captureEvidence, evidenceStamp } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const { day: DAY, time: TIME } = evidenceStamp(); // run date and time, so a rerun never overwrites older images
const LOG = { file: `${DIR}/${DAY}-homepage.md`, heading: 'Trang chủ', data: 'Không cần dữ liệu riêng' };
const TITLE = 'E-Commerce (DEV) – Khoá học QA & Testing';
const MENU = ['Shop', 'Blog', 'Chứng chỉ', 'Playwright', 'Công cụ', 'My Account'];
const PLACEHOLDER = 'Search products…';

const { page, close } = await launchEvidenceBrowser();
try {
  // ECOM-1, image 1: title and main menu.
  const response = await page.goto(`${BASE}/`);
  const http = response?.status();
  const title = await page.title();
  const links = page.getByRole('navigation').getByRole('link');
  const menu = (await links.allInnerTexts()).map((text) => text.trim());
  const pageOk = http === 200 && title === TITLE && JSON.stringify(menu) === JSON.stringify(MENU);
  console.log(
    await captureEvidence(page, {
      id: 'ECOM-1',
      status: pageOk ? 'PASS' : 'FAIL',
      highlight: links,
      actual: `HTTP ${http}, title "${title}", menu: ${menu.join(', ')}`,
      expected: `ECOM-1: HTTP 200, title "${TITLE}", menu: ${MENU.join(', ')}`,
      out: `${DIR}/${DAY}-${TIME}-homepage-ECOM-1-1.png`,
      log: { ...LOG, check: `HTTP ${http}; tiêu đề tab "${title}"; menu: ${menu.join(', ')}` },
    }),
  );

  // ECOM-1, image 2: clicking the search icon opens the search box.
  const box = page.locator('input[type="search"]').filter({ visible: true });
  const before = await box.count();
  await page.getByTitle('Search for a product').filter({ visible: true }).click();
  await box.waitFor();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.header-search-form')].some(
      (el) => el.checkVisibility({ visibilityProperty: true }) && getComputedStyle(el).opacity === '1',
    ),
  );
  const placeholder = await box.getAttribute('placeholder');
  const searchOk = before === 0 && placeholder === PLACEHOLDER;
  console.log(
    await captureEvidence(page, {
      id: 'ECOM-1',
      status: searchOk ? 'PASS' : 'FAIL',
      highlight: box,
      scrollIntoView: false,
      actual: `Search boxes visible before click: ${before}; placeholder after click: "${placeholder}"`,
      expected: `ECOM-1: search box opens on click, placeholder "${PLACEHOLDER}"`,
      out: `${DIR}/${DAY}-${TIME}-homepage-ECOM-1-2.png`,
      log: {
        ...LOG,
        check: `Trước khi bấm kính lúp: ${before} ô tìm kiếm hiển thị; sau khi bấm: ô mở, placeholder "${placeholder}"`,
      },
    }),
  );
} finally {
  await close();
}
