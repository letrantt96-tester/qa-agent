# Spec: Chi tiết sản phẩm

| Mục | Nội dung |
|---|---|
| Mã chức năng | PROD |
| Trạng thái | Nháp, chờ review (v0.1) |
| URL | `/product/<slug>/` trên Prod và Dev (domain xem [AGENTS.md](../AGENTS.md#1-dự-án)) |
| Nguồn | 2026-12-27 trên Dev: Chrome desktop 1440×900 (Playwright), mã HTML, Store API; đã gửi 1 đánh giá `qa-` để quan sát. Trên Prod chỉ đối chiếu bằng HTTP: tiêu đề tab, H1, link danh mục, nút "Submit" của form đánh giá khớp. Chưa xem trên mobile. Evidence: [evidence/2026-12-27-product.md](../evidence/2026-12-27-product.md). |
| Dữ liệu | Không ghi trong spec. Tên, giá, SKU, danh mục, số đánh giá lấy mới từ `/wp-json/wc/store/v1/products` của đúng môi trường. |
| Câu hỏi mở | [qna/03-product.md](../qna/03-product.md). Quy tắc có nguồn "chờ PROD-CX-xx" là chưa chốt. |

## Mục lục
1. [Mục đích](#1-mục-đích)
2. [Phạm vi](#2-phạm-vi)
3. [Thành phần giao diện](#3-thành-phần-giao-diện)
4. [Quy tắc nghiệp vụ](#4-quy-tắc-nghiệp-vụ)

## 1. Mục đích
Cho khách xem thông tin một khoá học, thêm khoá học vào giỏ với số lượng tuỳ chọn và gửi đánh giá.

## 2. Phạm vi
- **Trong phạm vi**: breadcrumb, ảnh và lightbox, tên, giá, nhãn giảm giá, mô tả ngắn, ô số lượng, nút Add to cart và thông báo sau khi thêm, SKU và danh mục, tab Description và Reviews, form đánh giá, mục Related products, sản phẩm không tồn tại.
- **Ngoài phạm vi** (có spec riêng): thẻ sản phẩm trong Related products (giống thẻ ở 01), nội dung giỏ hàng và mini cart (04), header và footer (08).

## 3. Thành phần giao diện
Một số chữ hiển thị in hoa nhờ CSS (`text-transform: uppercase`), còn chữ trong DOM giữ nguyên. Bảng ghi chữ hiển thị, chữ trong DOM ghi trong ngoặc. Playwright `toHaveText` mặc định so với chữ trong DOM.

| Thành phần | Mô tả | Locator gợi ý |
|---|---|---|
| Breadcrumb | "Home / <danh mục>" | `.woocommerce-breadcrumb` |
| Ảnh sản phẩm | Ảnh chính, biểu tượng kính lúp ở góc mở lightbox | `.woocommerce-product-gallery`, `.woocommerce-product-gallery__trigger` |
| Nhãn giảm giá | "SALE!" ("Sale!") trên góc ảnh | `span.onsale` |
| Tên sản phẩm | H1 | `h1.product_title` |
| Giá | Giá gốc gạch ngang, rồi giá đang bán | `.summary .price del`, `.summary .price ins` |
| Mô tả ngắn | Đoạn mô tả dưới giá | `.woocommerce-product-details__short-description` |
| Ô số lượng | Ô số ở giữa nút − và + | `form.cart input[name="quantity"]`, `.botiga-quantity-minus`, `.botiga-quantity-plus` |
| Nút Add to cart | "ADD TO CART" ("Add to cart"), gửi form | `form.cart button.single_add_to_cart_button` |
| Thông báo đã thêm | Kèm nút "VIEW CART" ("View cart") | `.woocommerce-message` |
| SKU, danh mục | "SKU: …", "CATEGORY: …" ("Category: …") | `.product_meta .sku`, `.product_meta .posted_in a` |
| Tab | "Description", "Reviews (N)" | `.wc-tabs a[href="#tab-description"]`, `.wc-tabs a[href="#tab-reviews"]` |
| Form đánh giá | Chọn sao, Your review, Name, Email, checkbox lưu thông tin, nút "Submit" | `#review_form`, `p.stars a.star-1` … `a.star-5`, `#comment`, `#author`, `#email`, `#submit` |
| Related products | Tiêu đề "Related products" và các thẻ sản phẩm | `section.related.products li.product` |

## 4. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn |
|---|---|---|
| PROD-01 | `/product/<slug>/` hiển thị đúng sản phẩm: H1 là tên sản phẩm, tiêu đề tab `<tên> – E-Commerce` (Dev: `– E-Commerce (DEV)`). Tên, giá, SKU, danh mục khớp Store API. | QS |
| PROD-02 | Breadcrumb là "Home / <tên danh mục>", không có tên sản phẩm ở cuối. "Home" dẫn về trang chủ, tên danh mục dẫn tới `/product-category/<slug>/`. Sản phẩm không có danh mục thì hiện "Uncategorized". | QS |
| PROD-03 | Sản phẩm đang giảm giá: nhãn "SALE!" trên ảnh, giá gốc gạch ngang rồi đến giá bán, định dạng giá như SHOP-05. | QS |
| PROD-04 | Phần thông tin dưới nút Add to cart có "SKU: <mã>" (chỉ khi sản phẩm có SKU) và "CATEGORY: <danh mục>" kèm link tới trang danh mục. | QS |
| PROD-05 | Bấm biểu tượng kính lúp hoặc bấm vào ảnh thì mở lightbox xem ảnh lớn; nhấn Esc thì đóng. | QS |
| PROD-06 | Ô số lượng mặc định là 1, nhỏ nhất 1, bước 1, không có giới hạn trên. Nút + tăng 1, nút − giảm 1 nhưng không xuống dưới 1. | QS, chờ PROD-CX-01 |
| PROD-07 | Số lượng không hợp lệ thì trình duyệt chặn gửi form, giỏ không đổi: 0 hoặc số âm (lỗi "nhỏ hơn 1"), số thập phân như 1.5 (lỗi "sai bước"). Để trống ô rồi bấm Add to cart thì thêm 1 sản phẩm. Câu báo lỗi là của trình duyệt, chữ thay đổi theo trình duyệt và ngôn ngữ; test nên kiểm trạng thái hợp lệ của ô (`validity`) thay vì so chữ. | QS |
| PROD-08 | Bấm Add to cart: trang tải lại ở cùng URL, hiện thông báo `“<tên>” has been added to your cart.` khi số lượng là 1, hoặc `N × “<tên>” have been added to your cart.` khi N > 1, kèm nút "VIEW CART" dẫn tới `/cart/`. Số trên icon giỏ hàng tăng đúng N. | QS |
| PROD-09 | Tab Description mở sẵn. Bấm "Reviews (N)" thì hiện phần đánh giá và ẩn phần mô tả, URL không đổi. N là số đánh giá đã được duyệt. | QS |
| PROD-10 | Khi chưa có đánh giá nào: hiện "There are no reviews yet." và tiêu đề form `Be the first to review “<tên>”`. Form gồm: Your rating * (5 sao), Your review *, Name *, Email *, checkbox "Save my name, email, and website in this browser for the next time I comment.", ghi chú "Your email address will not be published. Required fields are marked *", nút "Submit". | QS |
| PROD-11 | Bấm Submit khi chưa chọn sao: hiện hộp thoại "Please select a rating" và không gửi. Thiếu Your review, Name hoặc Email, hoặc Email sai định dạng: trình duyệt chặn gửi. | QS |
| PROD-12 | Khách chưa đăng nhập gửi được đánh giá hợp lệ. Sau khi gửi: URL thêm `?unapproved=<id>&moderation-hash=…#comment-<id>`; riêng người gửi thấy đánh giá của mình kèm dòng "Your review is awaiting approval"; người khác không thấy. Số trong "Reviews (N)" và `review_count` trên Store API không đổi cho tới khi đánh giá được duyệt. | QS, chờ PROD-CX-02 |
| PROD-13 | Related products: tối đa 3 sản phẩm cùng danh mục, không có sản phẩm đang xem. Thứ tự thay đổi mỗi lần tải trang, nên test không kiểm thứ tự. Nếu danh mục không còn sản phẩm nào khác thì không hiện mục này. | QS |
| PROD-14 | Sản phẩm không tồn tại (ví dụ `/product/khong-ton-tai/`) trả về 404, trang hiện "Oops! That page can’t be found." | QS |
