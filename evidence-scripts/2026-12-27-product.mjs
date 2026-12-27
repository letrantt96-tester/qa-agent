// Observation evidence for docs/03-product.md (PROD-12, PROD-CX-02), captured with the get-evidence skill.
// Run: node evidence-scripts/2026-12-27-product.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
// Creates ONE pending product review on Dev (qa- data): record it in evidence/2026-12-27-product.md.
import { launchEvidenceBrowser, captureEvidence } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const DAY = '2026-12-27';
if (!BASE.includes('-dev.')) throw new Error('This script creates a review: run it on Dev only (AGENTS.md).');

const { page, close } = await launchEvidenceBrowser();
try {
  // REVIEW_URL: reopen the moderation link of a review already submitted (no new data), e.g. to recapture.
  if (process.env.REVIEW_URL) {
    await page.goto(process.env.REVIEW_URL);
  } else {
    await page.goto(`${BASE}/product/istqb-test-manager/`);
    await page.locator('li.reviews_tab a').click();
    await page.locator('p.stars a.star-5').click();
    const stamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
    await page.locator('#comment').fill(`qa- Đánh giá thử của QA agent (chụp lại evidence) ${stamp}, vui lòng bỏ qua.`);
    await page.locator('#author').fill('qa-tester');
    await page.locator('#email').fill('qa-tester@example.com');
    await Promise.all([page.waitForNavigation(), page.locator('#respond #submit').click()]);
    console.log({ submittedAt: stamp });
  }

  const id = new URL(page.url()).searchParams.get('unapproved');
  const review = page.locator(`#comment-${id}`);
  if (!(await review.isVisible())) await page.locator('li.reviews_tab a').click();
  const awaiting = review.locator('.woocommerce-review__awaiting-approval');
  await awaiting.waitFor();
  const tab = (await page.locator('li.reviews_tab a').innerText()).trim();
  console.log({ reviewId: id, reviewUrl: page.url() });
  console.log(
    await captureEvidence(page, {
      id: 'PROD-12',
      status: 'OBSERVED',
      highlight: [awaiting, page.locator('li.reviews_tab a')],
      observed: `After submit (review id ${id}): own review shows "${(await awaiting.innerText()).trim()}"; tab still "${tab}"`,
      question: 'PROD-CX-02: who approves reviews, how long, and what shows after approval?',
      out: `${DIR}/${DAY}-product-PROD-12.png`,
    }),
  );
} finally {
  await close();
}
