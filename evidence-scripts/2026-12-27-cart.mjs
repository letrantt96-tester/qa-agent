// Observation evidence for docs/04-cart.md (CART-CX-01, CART-CX-04), captured with the get-evidence skill.
// Run: node evidence-scripts/2026-12-27-cart.mjs   (EVIDENCE_DIR overrides the output folder, BASE_URL the site)
// Uses only the guest cart of a fresh browser session: no lasting data is created.
import { launchEvidenceBrowser, captureEvidence } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev by default, see AGENTS.md
const DIR = process.env.EVIDENCE_DIR ?? 'evidence';
const DAY = '2026-12-27';
const PRODUCT = '/product/regular-expression-cho-tester-tieng-viet/';
const Q01 = 'CART-CX-01: quantity above 9999 from the product page; mini cart and cart page disagree. Bug? Expected limit?';
const Q04 = 'CART-CX-04: typing "-3" sets the quantity to 3 with no error. Acceptable?';

async function addFromProductPage(page, qty) {
  await page.goto(`${BASE}${PRODUCT}`);
  await page.locator('form.cart input.qty').fill(String(qty));
  await Promise.all([page.waitForNavigation(), page.locator('form.cart button.single_add_to_cart_button').click()]);
}

// E1: above 9999 from the product page. Do not call the Store API between steps: it clamps the cart to 9999.
{
  const { page, close } = await launchEvidenceBrowser();
  try {
    await addFromProductPage(page, 9999);
    await addFromProductPage(page, 5);
    const notice = (await page.locator('.woocommerce-message').first().innerText()).trim();
    const headerCart = page.locator('.site-header-cart').filter({ visible: true }).first();
    await headerCart.hover();
    const item = headerCart.locator('.woocommerce-mini-cart-item .quantity').first();
    await item.waitFor({ state: 'visible' });
    const subtotal = headerCart.locator('.woocommerce-mini-cart__total').first();
    const itemText = (await item.innerText()).trim();
    const subtotalText = (await subtotal.innerText()).replace(/\s+/g, ' ').trim();
    console.log({ notice });
    console.log(
      await captureEvidence(page, {
        id: 'CART-CX-01',
        status: 'OBSERVED',
        highlight: [item, subtotal],
        moveMouseAway: false,
        scrollIntoView: false,
        observed: `Added 9999, then 5. Mini cart shows "${itemText}", "${subtotalText}"`,
        question: Q01,
        out: `${DIR}/${DAY}-cart-CART-CX-01-1.png`,
      }),
    );

    await page.goto(`${BASE}/cart/`);
    const qty = page.locator('.wc-block-components-quantity-selector__input').first();
    await qty.waitFor();
    const total = page.locator('.wc-block-components-totals-footer-item .wc-block-components-totals-item__value').first();
    await total.waitFor();
    await page.waitForTimeout(1500); // let the cart block finish syncing with the server
    const count = page.locator('.site-header-cart .cart-count').filter({ visible: true }).first();
    const notices = await page.locator('.wc-block-components-notice-banner, .woocommerce-message, .woocommerce-error').count();
    console.log(
      await captureEvidence(page, {
        id: 'CART-CX-01',
        status: 'OBSERVED',
        highlight: [qty, total],
        observed:
          `On /cart/: quantity field "${await qty.inputValue()}", Estimated total "${(await total.innerText()).trim()}", ` +
          `cart icon count "${(await count.innerText()).trim()}", notices on page: ${notices}`,
        question: Q01,
        out: `${DIR}/${DAY}-cart-CART-CX-01-2.png`,
      }),
    );
  } finally {
    await close();
  }
}

// E2: typing "-3" into the quantity field on /cart/.
{
  const { page, close } = await launchEvidenceBrowser();
  try {
    await addFromProductPage(page, 1);
    await page.goto(`${BASE}/cart/`);
    const qty = page.locator('.wc-block-components-quantity-selector__input').first();
    await qty.waitFor();
    await qty.click({ clickCount: 3 });
    await page.keyboard.type('-3');
    const whileTyping = await qty.inputValue();
    await page.keyboard.press('Tab');
    await page.waitForTimeout(2500); // the cart block sends the new quantity to the server
    const after = await qty.inputValue();
    const itemsCount = await page.evaluate(async () => (await (await fetch('/wp-json/wc/store/v1/cart')).json()).items_count);
    const total = page.locator('.wc-block-components-totals-footer-item .wc-block-components-totals-item__value').first();
    console.log(
      await captureEvidence(page, {
        id: 'CART-CX-04',
        status: 'OBSERVED',
        highlight: [qty, total],
        observed: `Typed "-3": field showed "${whileTyping}" while typing, "${after}" after Tab; Store API items_count ${itemsCount}`,
        question: Q04,
        out: `${DIR}/${DAY}-cart-CART-CX-04.png`,
      }),
    );
  } finally {
    await close();
  }
}
