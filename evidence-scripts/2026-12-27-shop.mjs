// Observation evidence for docs/01-shop.md (SHOP-CX-07), captured with the get-evidence skill.
// Run: node evidence-scripts/2026-12-27-shop.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
import { launchEvidenceBrowser, captureEvidence } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const DAY = '2026-12-27';
const QUESTION = 'SHOP-CX-07: does clicking the button open the product page instead of adding to cart?';

const { page, close } = await launchEvidenceBrowser();
try {
  // E1: the card button is hidden until hover; clicking it adds to cart without leaving the page.
  await page.goto(`${BASE}/`);
  const card = page.locator('ul.products > li.product').first();
  const button = card.locator('a.add_to_cart_button');
  const before = await button.evaluate((el) => getComputedStyle(el).visibility);
  // Hover by coordinates at the top of the page: locator.hover() would scroll and hide the header cart icon.
  await page.evaluate(() => window.scrollTo(0, 0));
  const image = await card.locator('.loop-image-wrap').boundingBox();
  await page.mouse.move(image.x + image.width / 2, image.y + image.height / 2, { steps: 5 });
  await page.waitForTimeout(500);
  const onHover = await button.evaluate((el) => getComputedStyle(el).visibility);
  const label = (await button.innerText()).trim();
  console.log(
    await captureEvidence(page, {
      id: 'SHOP-CX-07',
      status: 'OBSERVED',
      highlight: button,
      moveMouseAway: false,
      scrollIntoView: false,
      observed: `First card: button is "${before}" before hover, "${onHover}" on hover, label "${label}"`,
      question: QUESTION,
      out: `${DIR}/${DAY}-shop-SHOP-CX-07-1.png`,
    }),
  );

  const urlBefore = page.url();
  // Hover again right before clicking: a real mouse movement over the window can drop the hover state.
  await page.mouse.move(image.x + image.width / 2, image.y + image.height / 2, { steps: 5 });
  await button.click();
  const viewCart = card.locator('a.added_to_cart');
  await viewCart.waitFor();
  const count = page.locator('.site-header-cart .cart-count').filter({ visible: true }).first();
  const countText = (await count.innerText()).trim();
  const added = (await button.getAttribute('class')).split(/\s+/).includes('added');
  const stayed = page.url() === urlBefore;
  console.log(
    await captureEvidence(page, {
      id: 'SHOP-CX-07',
      status: 'OBSERVED',
      highlight: [button, viewCart, count],
      moveMouseAway: false,
      scrollIntoView: false,
      observed:
        `After click: ${stayed ? 'still on the home page' : `navigated to ${page.url()}`}; ` +
        `button class "added": ${added}; "${(await viewCart.innerText()).trim()}" link shown; cart icon count "${countText}"`,
      question: QUESTION,
      out: `${DIR}/${DAY}-shop-SHOP-CX-07-2.png`,
    }),
  );
} finally {
  await close();
}
