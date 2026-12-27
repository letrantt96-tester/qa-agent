---
name: get-evidence
description: Chụp mọi evidence (evd) trên shop WooCommerce trong repo qa-agent, gồm ảnh khi chạy test case, ảnh cho bug và ảnh quan sát khi viết spec hay câu hỏi qna. Ảnh chụp cả cửa sổ trình duyệt thật, thấy rõ URL trên thanh địa chỉ. PASS: khung đỏ quanh phần thể hiện kết quả mong đợi. FAIL: khung đỏ quanh điểm sai, ghi chú Actual/Expected. Quan sát (OBSERVED): khung đỏ quanh điểm quan sát, ghi chú Observed. Dùng khi người dùng nói "chạy test case", "lấy evd", "chụp evidence", "chụp màn hình", cập nhật PASS/FAIL, cần ảnh cho bug report, hoặc cần ảnh minh hoạ cho spec và qna/. Không chụp ảnh evidence bằng cách khác.
compatibility: Windows (chụp cửa sổ qua Windows API), Node 18+, gói playwright trong package.json ở gốc repo.
---

# Lấy evidence

Evidence là thứ duy nhất cho phép người khác tin một kết luận PASS/FAIL hay một quan sát ghi trong spec mà không phải chạy lại (AGENTS.md mục 2). Một ảnh evidence tốt trả lời được ba câu hỏi ngay khi nhìn vào: **ở đâu** (URL trên thanh địa chỉ thật), **điều gì chứng minh** (khung đỏ), và **cụ thể là gì** (ghi chú Actual/Expected khi FAIL, Observed khi quan sát).

**Mọi ảnh trong `evidence/` đều chụp bằng skill này**, kể cả ảnh minh hoạ khi khảo sát để viết spec hay câu hỏi trong `qna/`. Đừng dùng `page.screenshot()` hay trình duyệt chạy ẩn (headless): ảnh như vậy không có thanh địa chỉ.

Đọc [AGENTS.md](../../../AGENTS.md) trước nếu chưa đọc trong phiên: môi trường, quy tắc an toàn và quy ước đặt tên nằm ở đó.

## Cách công cụ hoạt động

[scripts/evidence.mjs](scripts/evidence.mjs) mở một cửa sổ Chromium thật (Chrome for Testing của Playwright, profile tạm: giỏ hàng trống, chưa đăng nhập). Khi chụp, script:
1. Cuộn phần tử cần khoanh vào giữa màn hình, dời con trỏ ra góc để hiệu ứng hover không lọt vào ảnh.
2. Vẽ khung đỏ quanh phần tử, kèm nhãn `<mã> · PASS|FAIL|OBSERVED · <thời điểm GMT+7>`. Với FAIL, thêm ô ghi chú Actual/Expected; với OBSERVED, thêm ô ghi chú Observed (và Question nếu có).
3. Chụp cả cửa sổ (thanh tab, thanh địa chỉ hiện đủ `https://`, trang) bằng [scripts/capture-window.ps1](scripts/capture-window.ps1).
4. Đọc chữ trên thanh địa chỉ ngay trước và sau khi chụp. Nếu khác URL của trang thì **xoá ảnh và báo lỗi**, vì ảnh không thấy đúng URL thì không dùng làm evidence được.
5. Gỡ khung đỏ khỏi trang, trả về thông tin lần chụp (URL, trình duyệt, kích thước cửa sổ, chữ bên trong khung). Nếu có tham số `log` thì ghi thêm một mục vào file log evidence.

## 1. Chuẩn bị

1. Lần đầu trên máy: chạy `npm install` ở gốc repo. Nếu báo thiếu trình duyệt thì chạy `npx playwright install chromium --no-shell`.
2. Đọc test case cần chạy (mã, các bước, dữ liệu, kết quả mong đợi, quy tắc liên quan), hoặc điều cần quan sát cho spec hay `qna/`. Lấy dữ liệu mới từ Store API của môi trường đang test.
3. Môi trường mặc định là Dev. Chỉ chạy trên Prod khi các bước chỉ xem, không tạo dữ liệu.
4. **Báo người dùng trước khi chạy**: sẽ có cửa sổ trình duyệt bật lên và chiếm bàn phím, đừng gõ phím cho tới khi chạy xong. Phím gõ lọt vào thanh địa chỉ làm hỏng ảnh. Script sẽ phát hiện và báo lỗi, nhưng khi đó phải chạy lại.

## 2. Quyết định PASS/FAIL trước, chụp sau

Ảnh là bằng chứng cho kết luận, không phải chỗ để đoán kết luận. Trong script, **đọc giá trị thật từ trang** (chữ, số thẻ, thứ tự, URL, mã HTTP), so với kết quả mong đợi của test case bằng code, rồi mới gọi `captureEvidence` với `status` tương ứng. Đừng gán PASS chỉ vì trang mở được.

Ảnh quan sát cho spec hay `qna/` không có kết luận đúng/sai: dùng `status: 'OBSERVED'`, và ghi vào `observed` đúng điều đọc được từ trang, không ghi điều bạn đoán.

## 3. Khoanh gì

| Trường hợp | Khoanh đỏ | Ghi chú trên ảnh |
|---|---|---|
| PASS | Phần tử thể hiện kết quả mong đợi: dòng chữ, con số, khối giá, dropdown, thông báo... | Không có. Nhãn tự ghi mã và PASS. |
| FAIL | Đúng điểm sai | `actual`: chữ đang hiển thị, chép nguyên văn trong ngoặc kép, không dịch. `expected`: mã quy tắc và điều mong đợi. Viết tiếng Anh, ngắn, mỗi dòng một ý. |
| OBSERVED (khảo sát spec, `qna/`) | Điểm quan sát được | `observed`: điều thấy trên trang, chữ hiển thị chép nguyên văn. `question` (nếu có): mã câu hỏi và nội dung ngắn, ví dụ `CART-CX-04: is this acceptable?`. Viết tiếng Anh, ngắn. `id` là mã câu hỏi hoặc mã quy tắc. |

- Khoanh **đúng và vừa đủ**. Kết quả là cả một danh sách (ví dụ thứ tự sắp xếp) thì khoanh cả danh sách, hoặc từng thẻ liên quan nếu chỉ vài thẻ. Khoanh quá nhiều thì người xem không biết nhìn vào đâu.
- Kết quả không nằm trong nội dung trang:
  - Tiêu đề tab và URL đã hiện trên thanh tab và thanh địa chỉ, chỉ cần khoanh phần tử chính của trang (ví dụ H1).
  - Mã HTTP: khoanh phần tử thể hiện trạng thái trang (ví dụ "Oops! That page can't be found."), ghi mã HTTP vào `check` của log.
- Kiểm tra chỉ qua Store API (không có giao diện): không chụp ảnh. Ghi URL gọi API và đoạn phản hồi liên quan vào file log evidence.
- Sau mỗi lần chụp, đối chiếu `highlightedText` trả về với điều bạn kết luận. Nếu khung không chứa đúng phần tử chứng minh (sai locator, khoanh nhầm phần tử) thì sửa locator và chụp lại. Ở lần chạy đầu của mỗi script, mở ít nhất một ảnh ra xem để chắc khung và ghi chú đọc được.

## 4. Chụp

**Có thao tác (bấm, nhập, chọn)**: viết script chạy cho cả lượt test của một chức năng, lưu ở `evidence-scripts/YYYY-MM-DD-<feature>.mjs`. Đây là script lấy evidence cho lượt test trong repo này, không phải bộ test automation: code automation (Playwright Test) để ở folder Playwright riêng (AGENTS.md mục 4). Mỗi test case làm các bước, đọc giá trị, quyết định PASS/FAIL, rồi chụp:

```js
import { launchEvidenceBrowser, captureEvidence, evidenceStamp } from '../.agents/skills/get-evidence/scripts/evidence.mjs';

const BASE = process.env.BASE_URL ?? 'https://e-commerce-dev.hoctest.com'; // Dev mặc định, xem AGENTS.md
const { day: DAY, time: TIME } = evidenceStamp(); // ngày, giờ chạy (GMT+7), không ghi cứng
const LOG = { file: `evidence/${DAY}-shop.md`, heading: 'Danh sách sản phẩm & danh mục' };
const { page, close } = await launchEvidenceBrowser();
try {
  // SHOP-TC-02 (SHOP-02): dòng đếm khớp số thẻ sản phẩm
  await page.goto(`${BASE}/shop/`);
  const text = (await page.locator('.woocommerce-result-count').innerText()).trim();
  const cards = await page.locator('ul.products > li.product').count();
  const ok = text === `Showing all ${cards} results`;
  await captureEvidence(page, {
    id: 'SHOP-TC-02',
    status: ok ? 'PASS' : 'FAIL',
    highlight: page.locator('.woocommerce-result-count'),
    actual: `"${text}" with ${cards} product cards on the page`,
    expected: `SHOP-02: "Showing all ${cards} results"`,
    out: `evidence/${DAY}-${TIME}-shop-SHOP-TC-02.png`,
    log: { ...LOG, data: 'Không cần dữ liệu riêng', check: `"${text}" so với ${cards} thẻ sản phẩm` },
  });
} finally {
  await close();
}
```

`highlight` nhận một locator hoặc một mảng locator. Locator khớp nhiều phần tử thì khoanh từng phần tử. Màn hình nhỏ (tablet, mobile): `launchEvidenceBrowser({ viewport: { width, height } })`.

Khi kết quả chỉ thấy lúc rê chuột (nút trên thẻ sản phẩm, mini cart):
- Rê chuột bằng `page.mouse.move(x, y, { steps: 5 })` tới toạ độ lấy từ `boundingBox()`. `locator.hover()` tự cuộn trang và có thể đẩy header ra khỏi màn hình.
- Truyền `moveMouseAway: false` và `scrollIntoView: false` cho `captureEvidence`, nếu không trạng thái hover sẽ mất.
- Rê chuột lại ngay trước khi bấm: con trỏ chuột thật đi qua cửa sổ cũng làm mất hover.
- Cần tái hiện một trạng thái đã tạo dữ liệu (ví dụ đánh giá chờ duyệt): mở lại đúng link của lần trước nếu được, đừng tạo thêm dữ liệu.

**Một trang, không thao tác**: dùng dòng lệnh, chạy `--help` để xem đủ tham số:

```
node .agents/skills/get-evidence/scripts/evidence.mjs --url https://e-commerce-dev.hoctest.com/shop/ \
  --highlight 'select[name="orderby"]' --id SHOP-TC-14 --status PASS \
  --out evidence/2026-12-27-0915-shop-SHOP-TC-14.png --log evidence/2026-12-27-shop.md --check "6 lựa chọn đúng thứ tự"
```

Dòng lệnh không tự đọc giá trị trước khi chụp. Chỉ dùng khi đã biết kết quả, và vẫn phải đối chiếu `highlightedText` trong JSON trả về.

## 5. Lưu và cập nhật

- Tên ảnh có ngày và giờ chạy (`YYYY-MM-DD-HHmm`, GMT+7) để lần chạy sau không ghi đè ảnh lần trước. Trong script lấy từ `evidenceStamp()`, gọi một lần ở đầu; không ghi cứng ngày giờ. Ảnh chụp trước quy ước này giữ nguyên tên.
- Ảnh: `evidence/YYYY-MM-DD-HHmm-<feature>-<MÃ>-TC-NN.png`, thêm `-2`, `-3` nếu một test case có nhiều ảnh. Ảnh cho bug không thuộc test case nào: `evidence/YYYY-MM-DD-HHmm-<feature>-<MÃ>-BUG-NN.png`, chụp ở chế độ FAIL. Ảnh quan sát: `evidence/YYYY-MM-DD-HHmm-<feature>-<mã câu hỏi hoặc quy tắc>.png`, ví dụ `2026-12-27-0915-cart-CART-CX-04.png`, chụp ở chế độ OBSERVED.
- Log: `evidence/YYYY-MM-DD-<feature>.md`. Truyền `log` để script tự ghi mục gồm thời điểm, trình duyệt, URL, dữ liệu đã dùng, điều đã so, Actual/Expected (khi FAIL) và ảnh. `data` ghi giá trị thật đã dùng: evidence là ảnh chụp tại một thời điểm, nên khác spec và test case, ở đây cần giá trị cụ thể.
- Cập nhật test case: cột Trạng thái là `PASS` hoặc `FAIL`, cột Evidence link tới ảnh. Không chạy được (thiếu dữ liệu, trang lỗi không liên quan) thì ghi `BLOCKED` kèm lý do.
- Có FAIL thì ghi bug bằng skill [bug-report](../bug-report/SKILL.md), dùng luôn ảnh của test case làm evidence.

## 6. An toàn

- Không đi tới bước trả tiền thật, không nhập thẻ thật.
- Ô mật khẩu chỉ hiện dấu chấm, đừng bấm nút hiện mật khẩu. Đăng nhập bằng tài khoản `qa-` lấy từ `.env`. Đừng để email hay thông tin thật của người khác lọt vào khung hình.
- Dữ liệu tự tạo chỉ tạo trên Dev, đặt tiền tố `qa-`.

## Khi gặp lỗi

| Thông báo | Xử lý |
|---|---|
| `address bar showed "..." instead of the page URL` | Có phím gõ lọt vào cửa sổ trình duyệt. Nhắc người dùng không gõ phím, rồi chạy lại. |
| `More than one browser window matches` | Còn cửa sổ Chromium của lần chạy trước. Đóng nó rồi chạy lại. |
| `No visible browser window found` | Cửa sổ bị thu nhỏ hoặc đã đóng. Đừng thu nhỏ cửa sổ khi đang chạy. |
| `highlight locator matched nothing` / `not visible on screen` | Locator sai hoặc phần tử chưa hiện. Kiểm tra lại locator (spec có cột locator gợi ý) và bước trước đó. |
| `captureMethod` là `CopyFromScreen` | PrintWindow trả ảnh trống nên script đã chụp vùng màn hình. Ảnh chỉ đúng khi cửa sổ không bị che: mở ảnh ra kiểm tra. |
