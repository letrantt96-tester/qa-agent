# Spec: Tìm kiếm sản phẩm

| Mục | Nội dung |
|---|---|
| Mã chức năng | SEARCH |
| Trạng thái | Nháp, chờ review (v0.1) |
| URL | `/?s=<từ khoá>&post_type=product` trên Prod và Dev (domain xem [AGENTS.md](../AGENTS.md#1-dự-án)) |
| Nguồn | 2026-12-27 trên Dev: Chrome desktop 1440×900 và mobile 390×844 (Playwright), mã HTML, Store API. Trên Prod chỉ đối chiếu bằng HTTP: SEARCH-03 (tiêu đề tab, H1), SEARCH-06 (nhiều từ), SEARCH-08, SEARCH-09 (không có dòng đếm, dropdown) khớp. Evidence: [evidence/2026-12-27-search.md](../evidence/2026-12-27-search.md). |
| Dữ liệu | Không ghi trong spec. Chọn từ khoá từ dữ liệu lấy mới qua `/wp-json/wc/store/v1/products` của đúng môi trường. Không dùng tham số `search` của Store API làm kết quả mong đợi: nó cho kết quả khác ô tìm kiếm trên giao diện (ví dụ không bỏ dấu tiếng Việt, không tìm trong mô tả). |
| Câu hỏi mở | [qna/02-search.md](../qna/02-search.md). Quy tắc có nguồn "chờ SEARCH-CX-xx" là chưa chốt. |

## Mục lục
1. [Mục đích](#1-mục-đích)
2. [Phạm vi](#2-phạm-vi)
3. [Thành phần giao diện](#3-thành-phần-giao-diện)
4. [Quy tắc nghiệp vụ](#4-quy-tắc-nghiệp-vụ)

## 1. Mục đích
Cho khách tìm khoá học theo từ khoá bằng ô tìm kiếm trong header, có ở mọi trang.

## 2. Phạm vi
- **Trong phạm vi**: biểu tượng kính lúp và thanh tìm kiếm trong header (desktop, mobile), trang kết quả, trường hợp có nhiều kết quả, đúng 1 kết quả, không có kết quả, từ khoá rỗng, sắp xếp kết quả.
- **Ngoài phạm vi** (có spec riêng): thẻ sản phẩm, dòng đếm, phân trang (01), trang chi tiết sản phẩm (03), tìm bài viết blog (07), bố cục header (08).

## 3. Thành phần giao diện
Mỗi trang có 3 form tìm kiếm giống nhau trong header (cho các kích thước màn hình khác nhau), mỗi lúc chỉ 1 form hiển thị. Locator phải lọc phần tử đang hiển thị, ví dụ `:visible` trong Playwright.

| Thành phần | Mô tả | Locator gợi ý |
|---|---|---|
| Biểu tượng tìm kiếm | Kính lúp trong header, title "Search for a product". Khi thanh tìm kiếm mở thì đổi thành dấu X | `header a.header-search` |
| Thanh tìm kiếm | Hiện ngay dưới header, phần còn lại của trang bị phủ tối | `.header-search-form` |
| Ô nhập | Placeholder "Search products…", kiểu `search` (có nút × xoá nội dung của trình duyệt) | `.header-search-form input[name="s"]` |
| Nút tìm | Biểu tượng kính lúp, title "Search for the product" | `.header-search-form button.search-submit` |
| Trường ẩn | Luôn gửi `post_type=product` | `input[name="post_type"]` |
| Tiêu đề kết quả | H1 `Search results: “<từ khoá>”` | `h1.page-title` |
| Thông báo không có kết quả | "No products were found matching your selection." | `.woocommerce-info` |
| Dropdown sắp xếp | 6 lựa chọn, xem SEARCH-11 | `select[name="orderby"]` |

## 4. Quy tắc nghiệp vụ

| Mã | Quy tắc | Nguồn |
|---|---|---|
| SEARCH-01 | Bấm biểu tượng kính lúp: thanh tìm kiếm mở dưới header, con trỏ nằm sẵn trong ô nhập, phần còn lại của trang bị phủ tối, biểu tượng đổi thành dấu X. Có trên cả desktop và mobile. | QS |
| SEARCH-02 | Bấm dấu X hoặc bấm vào vùng phủ tối thì thanh tìm kiếm đóng. Nhấn phím Esc không đóng. | QS, chờ SEARCH-CX-03 |
| SEARCH-03 | Nhấn Enter hoặc bấm nút tìm thì mở `/?s=<từ khoá>&post_type=product`. Tiêu đề tab: `Search Results for “<từ khoá>” – E-Commerce` (Dev: `– E-Commerce (DEV)`). H1: `Search results: “<từ khoá>”`. Ô tìm kiếm trên trang kết quả điền sẵn từ khoá. | QS |
| SEARCH-04 | Chỉ tìm sản phẩm, không trả về bài blog hay trang. Sản phẩm khớp khi từ khoá xuất hiện trong tên, mô tả ngắn hoặc mô tả, kể cả khi chỉ khớp một phần của từ (ví dụ "play" khớp "Playwright"). Không tìm theo tên danh mục. | QS |
| SEARCH-05 | Không tìm theo SKU: nhập đúng SKU của một sản phẩm thì không có kết quả. | QS, chờ SEARCH-CX-02 |
| SEARCH-06 | Không phân biệt chữ hoa, chữ thường và không phân biệt dấu tiếng Việt: "ISTQB" và "istqb", "chứng chỉ" và "chung chi", "tiếng việt" và "tieng viet" cho cùng kết quả. Khoảng trắng thừa ở đầu và cuối không làm đổi kết quả. | QS |
| SEARCH-07 | Từ khoá nhiều từ: sản phẩm phải chứa đủ mọi từ, không cần đúng thứ tự (ví dụ "Tester Regular" tìm được sản phẩm có tên "Regular Expression cho Tester…"). Thiếu một từ thì không khớp. | QS |
| SEARCH-08 | Có đúng 1 sản phẩm khớp: chuyển thẳng tới trang chi tiết của sản phẩm đó (HTTP 302), không hiện trang kết quả. | QS |
| SEARCH-09 | Có từ 2 sản phẩm khớp trở lên: hiện lưới thẻ sản phẩm và dòng đếm như Shop (SHOP-02, SHOP-04), số thẻ bằng số sản phẩm khớp. Không có sản phẩm nào khớp: chỉ hiện H1 như SEARCH-03 và thông báo "No products were found matching your selection.", không có dòng đếm và dropdown sắp xếp. | QS |
| SEARCH-10 | Để trống ô rồi nhấn Enter: mở `/?s=&post_type=product`, H1 `Search results: “”`, hiện mọi sản phẩm. | QS, chờ SEARCH-CX-04 |
| SEARCH-11 | Dropdown sắp xếp trên trang kết quả có 6 lựa chọn theo thứ tự: Relevance (mặc định), Sort by popularity, Sort by average rating, Sort by latest, Sort by price: low to high, Sort by price: high to low. Đổi lựa chọn thì URL thêm `orderby=<giá trị>` và vẫn giữ từ khoá. Các lựa chọn khác Relevance sắp xếp như SHOP-09, SHOP-10. Thứ tự theo Relevance chưa rõ quy tắc. | QS, chờ SEARCH-CX-05 |
| SEARCH-12 | Từ khoá có dấu gạch ngang dài "–" không có kết quả, kể cả khi gõ đúng tên đầy đủ của một sản phẩm có dấu này. Đã thử: chỉ "–", "ISTQB – Test", tên đầy đủ. Bỏ dấu "–" và phần đứng trước nó thì tìm được. | QS, chờ SEARCH-CX-01 |
