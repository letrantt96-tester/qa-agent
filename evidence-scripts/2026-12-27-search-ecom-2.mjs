// Evidence for ECOM-2 (search), captured with the get-evidence skill.
// Automated test: ../playwright-ai/tests/ecom-2-search.spec.ts
// Run: node evidence-scripts/2026-12-27-search-ecom-2.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
import { launchEvidenceBrowser, captureEvidence, evidenceStamp } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const { day: DAY, time: TIME } = evidenceStamp();
const KEYWORD = 'ISTQB';
const LOG = { file: `${DIR}/${DAY}-search.md`, heading: 'Tìm kiếm sản phẩm', data: `Từ khoá "${KEYWORD}"` };

const { page, close } = await launchEvidenceBrowser();
try {
  await page.goto(`${BASE}/`);
  await page.getByTitle('Search for a product').filter({ visible: true }).click();
  const box = page.getByPlaceholder('Search products…').filter({ visible: true });
  await box.fill(KEYWORD);
  await box.press('Enter');
  await page.waitForURL(/[?&]s=ISTQB/);

  const names = page.locator('ul.products > li.product h2');
  const count = page.locator('.woocommerce-result-count');
  await count.waitFor();
  const titles = (await names.allInnerTexts()).map((text) => text.trim());
  const cards = await page.locator('ul.products > li.product').count();
  const text = (await count.innerText()).trim();

  // Image 1: the result count matches the number of product cards.
  const countOk = cards > 0 && text === `Showing all ${cards} results`;
  console.log(
    await captureEvidence(page, {
      id: 'ECOM-2',
      status: countOk ? 'PASS' : 'FAIL',
      highlight: count,
      actual: `"${text}" with ${cards} product cards on the page`,
      expected: `ECOM-2: "Showing all ${cards} results"`,
      out: `${DIR}/${DAY}-${TIME}-search-ECOM-2-1.png`,
      log: { ...LOG, check: `"${text}" so với ${cards} thẻ sản phẩm` },
    }),
  );

  // Image 2 onwards: every product name contains the keyword, one image per row of cards.
  const tops = await names.evaluateAll((els) => els.map((el) => Math.round(el.closest('li').getBoundingClientRect().top)));
  const rows = [...new Set(tops)];
  for (const [r, top] of rows.entries()) {
    const indexes = tops.flatMap((value, i) => (value === top ? [i] : []));
    const rowTitles = indexes.map((i) => titles[i]);
    const wrong = indexes.filter((i) => !titles[i].includes(KEYWORD));
    const shown = wrong.length ? wrong : indexes;
    console.log(
      await captureEvidence(page, {
        id: 'ECOM-2',
        status: wrong.length ? 'FAIL' : 'PASS',
        highlight: shown.map((i) => names.nth(i)),
        actual: wrong.map((i) => `"${titles[i]}"`).join('\n'),
        expected: `ECOM-2: every result contains "${KEYWORD}"`,
        out: `${DIR}/${DAY}-${TIME}-search-ECOM-2-${r + 2}.png`,
        log: { ...LOG, check: `Hàng ${r + 1}/${rows.length}, tên sản phẩm phải chứa "${KEYWORD}": ${rowTitles.join('; ')}` },
      }),
    );
  }
} finally {
  await close();
}
