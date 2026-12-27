# Spec: Danh sách sản phẩm & danh mục

| Mục | Nội dung |
|---|---|
| Mã chức năng | SHOP |
| Trạng thái | Nháp, chờ review (v0.3) |
| URL | `/` (trang chủ), `/shop/`, `/product-category/<slug>/` trên Prod và Dev (domain xem [AGENTS.md](../AGENTS.md#1-dự-án)) |
| Nguồn | 2026-12-23, trên domain cũ `ecom.thuchanhtest.com`: mã HTML của trang, Store API, gọi thử Add to cart. 2026-12-27, gọi HTTP trên Prod và Dev: SHOP-01 (tiêu đề, menu), SHOP-02, SHOP-03, SHOP-06, giá trị `orderby` của SHOP-07, SHOP-12 khớp; các quy tắc khác chưa đối chiếu lại. 2026-12-27, Chrome desktop trên Dev: chỉ mới xem SHOP-04, SHOP-13, SHOP-15, evidence: [evidence/2026-12-27-shop.md](../evidence/2026-12-27-shop.md). |
| Dữ liệu | Không ghi trong spec vì dễ thay đổi; Prod và Dev có dữ liệu khác nhau. Khi cần, lấy mới từ `/wp-json/wc/store/v1/products` (sản phẩm) và `/wp-json/wc/store/v1/products/categories` (danh mục) của đúng môi trường đang test. |
| Câu hỏi mở | [qna/01-shop.md](../qna/01-shop.md). Quy tắc có nguồn "chờ SHOP-CX-xx" là chưa chốt. |

## Mục lục
1. [Mục đích](#1-mục-đích)
2. [Phạm vi](#2-phạm-vi)
3. [Thành phần giao diện](#3-thành-phần-giao-diện)
4. [Quy tắc nghiệp vụ](#4-quy-tắc-nghiệp-vụ)

## 1. Mục đích
Cho khách xem toàn bộ khoá học đang bán, lọc theo danh mục, sắp xếp và thêm khoá học vào giỏ hàng ngay trên danh sách.

## 2. Phạm vi
- **Trong phạm vi**: trang Shop (trang chủ và `/shop/`), các trang danh mục, dropdown sắp xếp, thẻ sản phẩm, nút Add to cart trên danh sách.
- **Ngoài phạm vi** (có spec riêng): ô tìm kiếm (02), trang chi tiết sản phẩm (03), nội dung giỏ hàng và mini cart (04), header, menu, footer (08).

## 3. Thành phần giao diện
Một số chữ hiển thị in hoa nhờ CSS, còn chữ trong DOM giữ nguyên. Bảng ghi chữ hiển thị, chữ trong DOM ghi trong ngoặc.

| Thành phần | Mô tả | Locator gợi ý |
|---|---|---|
| Tiêu đề trang | H1 "Shop", hoặc tên danh mục khi ở trang danh mục | `h1.page-title` |
| Dòng đếm kết quả | "Showing all N results" | `.woocommerce-result-count` |
| Dropdown sắp xếp | 6 lựa chọn, xem SHOP-06 | `select[name="orderby"]` |
| Lưới sản phẩm | Danh sách thẻ sản phẩm | `ul.products > li.product` |
| Nhãn giảm giá | "SALE!" ("Sale!") trên góc ảnh | `li.product span.onsale` |
| Ảnh sản phẩm | Ảnh vuông 420×420 | `img.attachment-woocommerce_thumbnail` |
| Tên sản phẩm | Link tới trang chi tiết | `.woocommerce-loop-product__title a` |
| Giá | Giá gốc gạch ngang, rồi giá đang bán | `.price del`, `.price ins` |
| Nút Add to cart | "ADD TO CART" ("Add to cart"), nằm giữa ảnh, chỉ hiện khi rê chuột vào thẻ; thêm vào giỏ, không chuyển trang | `a.add_to_cart_button[data-product_id]` |
| Số trên icon giỏ hàng | Tổng số lượng trong giỏ | `.site-header-cart .cart-count` |

## 4. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn |
|---|---|---|
| SHOP-01 | Trang chủ và `/shop/` hiển thị cùng một danh sách gồm mọi sản phẩm đang bán, H1 "Shop". Tiêu đề tab: trang chủ "E-Commerce – Khoá học QA & Testing", `/shop/` "Shop – E-Commerce"; trên Dev, sau "E-Commerce" có thêm " (DEV)". Menu "Shop" dẫn về trang chủ. | QS |
| SHOP-02 | Khi mọi sản phẩm nằm trên một trang, dòng đếm hiển thị "Showing all N results", với N bằng đúng số thẻ sản phẩm đang hiển thị. | QS |
| SHOP-03 | Khi số sản phẩm không vượt số tối đa mỗi trang: không có thanh phân trang và `/shop/page/2/` trả về 404. | QS, chờ SHOP-CX-02 |
| SHOP-04 | Mỗi thẻ sản phẩm gồm ảnh, nhãn "SALE!" (khi đang giảm giá), tên, giá và nút "ADD TO CART". Trên desktop, nút chỉ hiện khi rê chuột vào thẻ. Bấm ảnh hoặc tên thì mở `/product/<slug>/`. | QS |
| SHOP-05 | Sản phẩm đang giảm giá hiển thị giá gốc gạch ngang rồi đến giá bán, giá bán nhỏ hơn giá gốc. Định dạng giá `$24.00`: ký hiệu `$` đứng trước, 2 chữ số thập phân, dấu chấm thập phân. | QS |
| SHOP-06 | Dropdown sắp xếp có 6 lựa chọn theo thứ tự: Default sorting (mặc định), Sort by popularity, Sort by average rating, Sort by latest, Sort by price: low to high, Sort by price: high to low. | QS |
| SHOP-07 | Lựa chọn sắp xếp nằm trên URL: `?orderby=` với giá trị `menu_order`, `popularity`, `rating`, `date`, `price`, `price-desc`. Mở URL có tham số này thì danh sách được sắp xếp theo đó. | QS |
| SHOP-08 | "Default sorting" xếp theo tên A→Z. Lưu ý: dấu "–" trong tên được lưu dạng `&#8211;`, nên tên có dấu này đứng trước các tên có cùng phần đầu nhưng theo sau là chữ cái. | QS, chờ SHOP-CX-01 |
| SHOP-09 | Price: low to high: giá bán của mỗi sản phẩm ≤ giá bán của sản phẩm đứng sau. Price: high to low: ≥. Luôn so theo **giá đang bán**, không theo giá gốc. Cùng giá: low→high xếp sản phẩm tạo trước lên trước, high→low thì ngược lại. Thứ tự tạo xem qua Store API `/wp-json/wc/store/v1/products?orderby=date`. | QS |
| SHOP-10 | Latest: sản phẩm tạo sau đứng trước. Khi chưa có lượt bán và đánh giá nào, Popularity và Average rating cho cùng thứ tự với Latest. | QS |
| SHOP-11 | Trang danh mục `/product-category/<slug>/` chỉ hiển thị sản phẩm thuộc danh mục đó, số thẻ bằng số sản phẩm của danh mục; H1 là tên danh mục; có dòng đếm và dropdown sắp xếp như Shop. | QS |
| SHOP-12 | Danh mục không tồn tại (ví dụ `/product-category/khong-ton-tai/`) trả về 404, trang hiển thị "Oops! That page can't be found." | QS |
| SHOP-13 | Bấm "Add to cart": sản phẩm được thêm mà không chuyển trang; số trên icon giỏ hàng tăng; mini cart cập nhật tên, "SL × giá", Subtotal, nút View cart và Checkout. | QS |
| SHOP-14 | Bấm "Add to cart" lần nữa với cùng sản phẩm: số lượng của dòng đó tăng 1, Subtotal tăng đúng bằng giá bán của sản phẩm, không tạo dòng mới. | QS |
| SHOP-15 | Sau khi thêm, nút có thêm dấu ✓ và bên dưới nút xuất hiện link "View cart" dẫn tới `/cart/`. | QS, CH (đích của link) |
| SHOP-16 | Lưới sản phẩm: 4 cột trên desktop, 3 cột trên tablet, 1 cột trên mobile. | CH |
