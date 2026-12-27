// Observation evidence for docs/02-search.md (SEARCH-CX-01), captured with the get-evidence skill.
// Run: node evidence-scripts/2026-12-27-search.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
import { launchEvidenceBrowser, captureEvidence } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const DAY = '2026-12-27';
const PRODUCT = '/product/istqb-test-automation-engineer-ctal-tae-tieng-viet/';
const QUESTION = 'SEARCH-CX-01: searching the full name of a product with "–" finds nothing. Bug or acceptable?';

const { page, close } = await launchEvidenceBrowser();
try {
  // Step 1: the product name as shown on its page.
  await page.goto(`${BASE}${PRODUCT}`);
  const title = page.locator('h1.product_title');
  const name = (await title.innerText()).trim();
  console.log(
    await captureEvidence(page, {
      id: 'SEARCH-CX-01',
      status: 'OBSERVED',
      highlight: title,
      observed: `Product name shown: "${name}" (contains the en dash "–" U+2013: ${name.includes('\u2013')})`,
      question: QUESTION,
      out: `${DIR}/${DAY}-search-SEARCH-CX-01-1.png`,
    }),
  );

  // Step 2: type the exact name into the header search box.
  await page.goto(`${BASE}/`);
  await page.locator('a.header-search').filter({ visible: true }).first().click();
  const box = page.locator('input[type="search"]').filter({ visible: true }).first();
  await box.waitFor();
  await box.click();
  await page.keyboard.type(name);
  console.log(
    await captureEvidence(page, {
      id: 'SEARCH-CX-01',
      status: 'OBSERVED',
      highlight: box,
      scrollIntoView: false,
      observed: `Search box contains "${await box.inputValue()}"`,
      question: QUESTION,
      out: `${DIR}/${DAY}-search-SEARCH-CX-01-2.png`,
    }),
  );

  // Step 3: press Enter.
  await Promise.all([page.waitForNavigation(), page.keyboard.press('Enter')]);
  const info = page.locator('.woocommerce-info, .woocommerce-no-products-found').first();
  await info.waitFor();
  console.log(
    await captureEvidence(page, {
      id: 'SEARCH-CX-01',
      status: 'OBSERVED',
      highlight: info,
      observed: `Results page shows "${(await info.innerText()).trim()}"`,
      question: QUESTION,
      out: `${DIR}/${DAY}-search-SEARCH-CX-01-3.png`,
    }),
  );
} finally {
  await close();
}
