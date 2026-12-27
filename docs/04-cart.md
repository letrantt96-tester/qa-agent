# Spec: Giỏ hàng

| Mục | Nội dung |
|---|---|
| Mã chức năng | CART |
| Trạng thái | Nháp, chờ review (v0.1) |
| URL | `/cart/`, mini cart trong header ở mọi trang, trên Prod và Dev (domain xem [AGENTS.md](../AGENTS.md#1-dự-án)) |
| Nguồn | 2026-12-27 trên Dev: Chrome desktop 1440×900 (Playwright), Store API. Chưa đối chiếu trên Prod, chưa xem trên mobile. Trang `/cart/` dùng Cart block của WooCommerce, nội dung do JavaScript vẽ, nên chỉ đọc HTML thì không thấy giỏ. Evidence: [evidence/2026-12-27-cart.md](../evidence/2026-12-27-cart.md). |
| Dữ liệu | Không ghi trong spec. Giỏ hàng gắn với phiên của trình duyệt (cookie), xem được qua `/wp-json/wc/store/v1/cart` khi gọi trong cùng phiên. Lưu ý: gọi API này có thể làm giỏ tự sửa số lượng (xem CART-13). |
| Câu hỏi mở | [qna/04-cart.md](../qna/04-cart.md). Quy tắc có nguồn "chờ CART-CX-xx" là chưa chốt. |

## Mục lục
1. [Mục đích](#1-mục-đích)
2. [Phạm vi](#2-phạm-vi)
3. [Thành phần giao diện](#3-thành-phần-giao-diện)
4. [Quy tắc nghiệp vụ](#4-quy-tắc-nghiệp-vụ)

## 1. Mục đích
Cho khách xem các khoá học đã chọn, sửa số lượng, xoá, nhập mã giảm giá và chuyển sang thanh toán.

## 2. Phạm vi
- **Trong phạm vi**: số trên icon giỏ hàng, mini cart, trang `/cart/` khi trống và khi có hàng, đổi số lượng, xoá sản phẩm, mã giảm giá, tổng tiền, nút chuyển sang thanh toán.
- **Ngoài phạm vi** (có spec riêng): thêm vào giỏ từ danh sách (01) và từ trang chi tiết (03); trang thanh toán và thanh toán PayPal (05).

## 3. Thành phần giao diện
Một số chữ hiển thị in hoa nhờ CSS, còn chữ trong DOM giữ nguyên. Bảng ghi chữ hiển thị, chữ trong DOM ghi trong ngoặc. Header có 2 bản (desktop, mobile), nên locator trong header phải lọc phần tử đang hiển thị.

| Thành phần | Mô tả | Locator gợi ý |
|---|---|---|
| Icon giỏ hàng | Link tới `/cart/`, có số ở góc | `.site-header-cart a.cart-contents`, `.site-header-cart .cart-count` |
| Mini cart | Hiện khi rê chuột vào icon giỏ hàng, tiêu đề "Your Cart" | `.site-header-cart .widget_shopping_cart` |
| Dòng mini cart | Nút × (aria-label `Remove <tên> from cart`), ảnh, tên, `<SL> × <giá>` | `.woocommerce-mini-cart-item`, `.remove_from_cart_button` |
| Tổng mini cart | "Subtotal:" và số tiền | `.woocommerce-mini-cart__total` |
| Nút mini cart | "CHECKOUT" ("Checkout"), "VIEW CART" ("View cart") | `.woocommerce-mini-cart__buttons a` |
| Tiêu đề trang | H1 "Cart" | `h1.page-title` |
| Giỏ trống | "Your cart is currently empty!", link "Browse store", mục "New in store" | `.wp-block-woocommerce-empty-cart-block` |
| Dòng sản phẩm | Ảnh, tên, giá, mô tả ngắn, ô số lượng, nút xoá, thành tiền, nhãn tiết kiệm | `.wc-block-cart-items__row` |
| Ô số lượng | Nút −, ô số, nút + | `.wc-block-components-quantity-selector__input`, `.wc-block-components-quantity-selector__button--minus`, `--plus` |
| Nút xoá | Icon thùng rác, aria-label `Remove <tên> from cart` | `.wc-block-cart-item__remove-link` |
| Thành tiền và nhãn tiết kiệm | Cột TOTAL: thành tiền và nhãn "Save $X" | `.wc-block-cart-item__total` |
| Khối tổng | "CART TOTALS", "Add coupons", "Estimated total" | `.wc-block-cart__totals-title`, `.wc-block-components-totals-coupon`, `.wc-block-components-totals-footer-item` |
| Mã giảm giá | Ô "Enter code", nút "APPLY" | `.wc-block-components-totals-coupon input`, `.wc-block-components-totals-coupon button` |
| Nút PayPal | "Pay with PayPal". Không bấm khi test, chờ CART-CX-03 | `.wc-block-components-express-payment` |
| Nút thanh toán | "PROCEED TO CHECKOUT" ("Proceed to Checkout") | `.wc-block-cart__submit-button` |

## 4. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn |
|---|---|---|
| CART-01 | Số trên icon giỏ hàng bằng tổng số lượng của mọi dòng trong giỏ. Số này cập nhật ngay, không cần tải lại trang, khi đổi số lượng hoặc xoá trên trang giỏ hàng và khi xoá trong mini cart. Ngoại lệ khi vượt 9999: xem CART-13. | QS |
| CART-02 | Rê chuột vào icon giỏ hàng thì mini cart hiện ra. Giỏ trống: "No products in the cart.". Có hàng: mỗi dòng gồm nút ×, ảnh, tên, `<SL> × <giá bán>`; "Subtotal:" bằng tổng SL × giá bán; nút "CHECKOUT" dẫn tới `/checkout/` và "VIEW CART" dẫn tới `/cart/`. | QS |
| CART-03 | Bấm × trong mini cart: dòng đó bị xoá; số trên icon và Subtotal cập nhật; xoá dòng cuối cùng thì hiện "No products in the cart.". | QS |
| CART-04 | `/cart/` khi giỏ trống: H1 "Cart", dòng "Your cart is currently empty!", link "Browse store" dẫn về trang chủ, mục "New in store" hiện 4 sản phẩm mới nhất. Rê chuột lên thẻ trong mục này thì hiện nút Add to cart; bấm nút thì sản phẩm được thêm và trang chuyển sang giao diện có hàng, không tải lại trang. | QS |
| CART-05 | Mỗi dòng sản phẩm gồm: ảnh, tên (link tới trang chi tiết), giá gốc gạch ngang và giá bán, mô tả ngắn bị cắt bớt (kết thúc bằng "…"), ô số lượng, nút xoá. Cột TOTAL: thành tiền bằng SL × giá bán, và nhãn `Save $<(giá gốc − giá bán) × SL>`. | QS |
| CART-06 | Khối CART TOTALS chỉ có "Add coupons" và "Estimated total"; không có dòng Subtotal, phí vận chuyển hay thuế. Khi chưa áp mã giảm giá, Estimated total bằng tổng thành tiền các dòng. | QS |
| CART-07 | Nút + tăng 1, nút − giảm 1; nút − bị vô hiệu khi số lượng là 1. Thành tiền, Estimated total và số trên icon cập nhật ngay, không tải lại trang. | QS |
| CART-08 | Gõ số lượng rồi rời khỏi ô: 0 hoặc để trống thì thành 1; lớn hơn 9999 thì thành 9999; số thập phân được làm tròn (2.4 thành 2, 2.5 thành 3); số 0 ở đầu bị bỏ (007 thành 7). | QS |
| CART-09 | Giỏ hàng vẫn còn sau khi tải lại trang trong cùng trình duyệt. | QS |
| CART-10 | Bấm nút xoá (thùng rác): dòng biến mất; Estimated total và số trên icon cập nhật. Xoá dòng cuối cùng thì trang chuyển sang giao diện giỏ trống (CART-04). | QS |
| CART-11 | Bấm "Add coupons" thì hiện ô "Enter code" và nút "APPLY"; nút bị vô hiệu khi ô trống. Nhập mã không tồn tại thì báo `Coupon "<mã>" cannot be applied because it does not exist.` và tổng tiền không đổi. Hành vi khi nhập mã hợp lệ chưa rõ. | QS, chờ CART-CX-02 |
| CART-12 | Bấm "PROCEED TO CHECKOUT" thì mở `/checkout/` (trên Dev, tiêu đề tab là `Checkout – E-Commerce (DEV)`). Mở `/checkout/` khi giỏ trống thì bị chuyển về `/cart/`. | QS |
| CART-13 | Trên trang giỏ hàng, mỗi dòng có tối đa 9999. Thêm từ trang chi tiết thì vượt được 9999 (ví dụ 10004): icon giỏ hàng và mini cart hiện số vượt, Subtotal tính theo số đó. Mở `/cart/` thì dòng tự giảm về 9999, tổng tiền giảm theo, không có thông báo nào. | QS, chờ CART-CX-01 |
| CART-14 | Ô số lượng không nhận dấu "-" khi gõ phím: gõ "-3" thì ô thành 3 và giỏ cập nhật số lượng 3. | QS, chờ CART-CX-04 |
