---
name: write-test-case
description: Viết hoặc review test case cho shop WooCommerce trong repo qa-agent, từ spec đã duyệt trong docs/. Dùng khi người dùng nhắc tới test case, TC, kịch bản test, thiết kế test, ma trận truy vết, hoặc muốn biến quy tắc trong spec (SHOP-01, ...) thành bước test, kể cả khi họ không nói đúng chữ "test case". Không dùng để chạy test hay ghi bug (bug dùng skill bug-report).
---

# Viết test case

Test case là cầu nối giữa spec và việc chạy test: người khác (hoặc script Playwright sau này) phải đọc một dòng là làm theo được và tự kết luận PASS/FAIL mà không cần hỏi lại. Vì vậy mỗi bước phải cụ thể, mỗi kết quả mong đợi phải kiểm chứng được, và mỗi test case phải trỏ về quy tắc nó kiểm tra.

Đọc [AGENTS.md](../../../AGENTS.md) trước nếu chưa đọc trong phiên: môi trường, quy tắc an toàn và quy ước đặt tên nằm ở đó.

## 1. Kiểm tra spec trước khi viết

1. Tìm spec của chức năng: `docs/NN-<feature>.md`. Lấy **mã chức năng** (ví dụ `SHOP`) trong bảng đầu spec và `<feature>` từ tên file (`01-shop.md` → `shop`).
2. Xem dòng "Trạng thái" của spec. Chỉ viết khi spec ghi **"Đã duyệt"**.
3. Nếu chưa duyệt: dừng lại, không viết bản nháp. Báo người dùng:
   - Trạng thái hiện tại của spec.
   - Danh sách câu hỏi còn "Mở" trong `qna/NN-<feature>.md` (mã, nội dung ngắn, quy tắc liên quan). Lấy quy tắc liên quan từ cột "Liên quan" của `qna/`, đừng chỉ dựa vào chữ "chờ" trong spec.
   - Bước tiếp theo: trả lời các câu hỏi đó rồi chuyển spec sang "Đã duyệt". Câu hỏi nào trả lời được bằng quan sát trên Dev (ví dụ bấm thử một nút) thì đề xuất tự kiểm chứng. Câu hỏi về mong muốn nghiệp vụ thì cần người dùng quyết định.

   Lý do: AGENTS.md mục 5 quy định spec hết câu hỏi mở mới viết test case. Viết trên quy tắc chưa chốt thì kết quả mong đợi có thể sai, và test case phải viết lại.

   Nếu người dùng vẫn muốn viết, nhắc lại quy tắc này và hỏi đây là ngoại lệ một lần hay đổi quy tắc (đổi quy tắc thì làm theo AGENTS.md mục 6).

## 2. Chuẩn bị

1. Đọc toàn bộ spec: mục đích, phạm vi, thành phần giao diện (có locator gợi ý), bảng quy tắc nghiệp vụ.
2. Đọc `qna/NN-<feature>.md`: câu trả lời đã xác nhận (XN) có thể chứa chi tiết mà quy tắc chỉ tóm tắt.
3. Tìm file test case đã có của chức năng: `test-cases/*-<feature>.md`.
   - Chưa có: tạo `test-cases/YYYY-MM-DD-<feature>.md` (ngày hôm nay), mã bắt đầu từ `<MÃ>-TC-01`.
   - Đã có: hỏi người dùng muốn cập nhật file cũ hay tạo file mới theo ngày hôm nay. Dù chọn cách nào, mã mới lấy số tiếp theo sau số lớn nhất đã dùng trong mọi file test case của chức năng đó.
4. Mã test case cố định giống mã quy tắc: không đánh số lại, không dùng lại số đã bỏ. Test case không còn dùng thì giữ dòng, đổi Trạng thái thành `Đã bỏ` và ghi lý do trong cột Tình huống. Lý do: bug và báo cáo trỏ tới mã test case, đánh số lại sẽ làm chúng trỏ nhầm.

## 3. Thiết kế test case

Đi qua từng quy tắc trong bảng của spec, theo thứ tự mã:

- **Luồng đúng trước**: mỗi quy tắc có ít nhất một test case kiểm tra đúng điều quy tắc nói.
- **Rồi tới trường hợp sai và giá trị biên**, nếu bản thân quy tắc nói tới chúng hoặc suy ra trực tiếp được. Ví dụ: quy tắc nói danh mục không tồn tại trả về 404 → có test case mở slug không tồn tại; quy tắc về sắp xếp theo giá → có test case với hai sản phẩm cùng giá.
- **Một test case kiểm tra một ý**, để khi FAIL biết ngay sai ở đâu. Được gộp khi:
  - Nhiều quy tắc diễn ra trong cùng một thao tác (ví dụ bấm Add to cart rồi kiểm tra cả số trên icon giỏ và link "View cart"). Khi gộp, ghi đủ các mã quy tắc.
  - Cùng một thao tác lặp với một danh sách giá trị (ví dụ 6 giá trị `?orderby=`). Liệt kê các giá trị trong cột Dữ liệu.
- **Không viết ngoài spec.** Nếu thấy một tình huống đáng test mà spec không nói kết quả đúng là gì, đừng tự đặt kết quả mong đợi. Ghi nó vào phần "Đề xuất câu hỏi" ở cuối báo cáo cho người dùng, để họ quyết định có thêm vào `qna/` không.
- Quy tắc có nguồn CH (suy từ cấu hình trong mã trang, chưa quan sát trực tiếp) vẫn viết test case bình thường. Chính test case đó sẽ kiểm chứng quy tắc.
- Test case cần một giá trị cụ thể mà spec không cho (ví dụ kích thước màn hình "mobile" là bao nhiêu px): chọn giá trị hợp lý nhất, ghi "Cần xác nhận" ngay trong ô, liệt kê ở mục "Cần xác nhận" cuối file, và đưa vào "Đề xuất câu hỏi". Đừng để giá trị tự chọn trông như đã chốt.
- Spec nhắc tới một mã quy tắc không có trong bảng, hoặc quy tắc trỏ tới một quy tắc đã bỏ: báo người dùng, đừng đoán nội dung.

## 4. Viết từng cột

Dùng đúng [mẫu](references/template.md). Từng cột viết như sau:

| Cột | Cách viết |
|---|---|
| ID | `<MÃ>-TC-NN`, ví dụ `SHOP-TC-01`. |
| Quy tắc | Mã quy tắc trong spec, ví dụ `SHOP-04` hoặc `SHOP-13, SHOP-15`. |
| Tình huống | Một câu nói test case kiểm tra điều gì. Ví dụ: "Sản phẩm đang giảm giá hiển thị giá gốc gạch ngang trước giá bán". |
| Tiền điều kiện | Trạng thái cần có trước bước 1: giỏ hàng trống, chưa đăng nhập, kích thước màn hình... Không có thì ghi `—`. |
| Dữ liệu | **Cách lấy** dữ liệu, không ghi giá trị cụ thể. Xem mục 5. |
| Các bước | Đánh số, mỗi bước một thao tác, ngăn cách bằng `<br>`. Bước 1 luôn mở một đường dẫn tương đối trên Dev, ví dụ `/shop/`. |
| Kết quả mong đợi | Điều quan sát được: chữ hiển thị, URL, mã HTTP, số lượng, thứ tự. Chữ cố định của giao diện (nhãn, nút, thông báo, tiêu đề) chép **đúng như spec**, không dịch ("Showing all N results" giữ tiếng Anh). Giá trị dữ liệu (giá, tên sản phẩm, số lượng) thì mô tả theo định dạng hoặc quan hệ (xem mục 5), kể cả khi spec lấy một giá cụ thể làm ví dụ định dạng. Tránh các câu không kiểm chứng được như "hiển thị đúng", "hoạt động bình thường". |
| Trạng thái | Mặc định `Not Run`. |
| Evidence | Mặc định `—`. |

Các bước dùng đường dẫn tương đối vì domain Dev và Prod nằm trong AGENTS.md. Ghi cứng domain thì khi đổi môi trường phải sửa mọi test case.

## 5. Dữ liệu test

- **Không ghi dữ liệu dễ đổi** (SKU, ID, giá, tên hay danh sách sản phẩm) vào test case, cùng lý do như spec: dữ liệu đổi thì test case sai theo. Thay vào đó, viết cách lấy dữ liệu ngay lúc chạy, từ Store API của Dev:
  - Sản phẩm: `/wp-json/wc/store/v1/products`. Các trường hay dùng: `name`, `permalink`, `on_sale`, `prices.price`, `prices.regular_price`, `prices.sale_price`, `prices.currency_minor_unit`, `categories`, `review_count`.
  - Danh mục: `/wp-json/wc/store/v1/products/categories` (`slug`, `name`, `count`).
  - Store API mặc định chỉ trả 10 kết quả mỗi trang. Khi cần "mọi sản phẩm" hoặc so với `count`, thêm `per_page=100`.
  - Thứ tự tạo: `orderby=date` kèm `order=asc` hoặc `order=desc`, để không phụ thuộc thứ tự mặc định.
  - Giá tính theo đơn vị nhỏ nhất: `prices.price = "2400"` với `currency_minor_unit = 2` nghĩa là `$24.00`.
  - `name` có thể chứa ký tự HTML mã hoá (ví dụ `&#8211;` là "–"). Giải mã trước khi so với chữ trên trang.
  - Ví dụ cột Dữ liệu: "1 sản phẩm có `on_sale = true`, lấy từ Store API sản phẩm".
- Test case cần dữ liệu mà Dev có thể không có (sản phẩm giảm giá, hai sản phẩm cùng giá...): ghi điều kiện vào Tiền điều kiện, kèm "không có thì BLOCKED".
- Kết quả mong đợi viết theo quan hệ, không theo con số. Ví dụ: "Subtotal tăng đúng bằng giá bán của sản phẩm", không phải "Subtotal = $48.00".
- Dữ liệu tự tạo (tài khoản, đơn hàng, bình luận) đặt tiền tố `qa-` và chỉ tạo trên Dev. Không có test case nào tạo dữ liệu trên Prod.
- Tài khoản đăng nhập ghi bằng vai trò và tên biến trong `.env`, không ghi email hay mật khẩu.

## 6. Giới hạn an toàn

- Không viết test case trả tiền thật hay nhập thẻ thật. Test case về thanh toán dừng trước bước trả tiền, trừ khi Dev có cổng thanh toán test và người dùng đã xác nhận được dùng. Chưa rõ thì đưa vào "Đề xuất câu hỏi".
- Không viết test tải hay test bảo mật nếu người dùng chưa cho phép.

## 7. Tự kiểm tra trước khi giao

- [ ] Mọi quy tắc trong spec đều có ít nhất một test case. Bảng đối chiếu cuối file không có quy tắc nào trống.
- [ ] Không có giá, SKU, ID hay tên sản phẩm cụ thể.
- [ ] Mã test case liên tục từ số tiếp theo, không trùng mã đã dùng.
- [ ] Mọi kết quả mong đợi đều kiểm chứng được, và chữ hiển thị được chép đúng như spec.
- [ ] Mọi Trạng thái là `Not Run` (hoặc `Đã bỏ` có lý do).
- [ ] Mọi giá trị tự chọn đều có "Cần xác nhận" và nằm trong mục "Cần xác nhận" cuối file.

## 8. Báo lại người dùng

Trả lời bằng tiếng Việt, ngắn gọn:
- Đường dẫn file đã tạo hoặc sửa, số test case, khoảng mã (ví dụ `SHOP-TC-01` → `SHOP-TC-22`).
- Quy tắc nào được nhiều test case nhất và vì sao (nếu đáng chú ý).
- **Đề xuất câu hỏi**: tình huống đáng test nhưng spec chưa nói kết quả đúng. Đây chỉ là đề xuất, chưa ghi vào `qna/` khi người dùng chưa đồng ý.

## Review test case có sẵn

Khi được nhờ review chứ không phải viết mới: dùng danh sách ở mục 7, đối chiếu thêm với spec hiện tại (quy tắc nào đã đổi hoặc mới thêm sau khi test case được viết). Báo các điểm cần sửa kèm mã test case và lý do. Không tự sửa file khi người dùng chưa đồng ý.

## Chạy test

Skill này chỉ viết test case. Chạy test và lấy evidence dùng skill [get-evidence](../get-evidence/SKILL.md): chỉ ghi `PASS` hoặc `FAIL` khi có evidence, cột Evidence trỏ tới ảnh trong `evidence/`. Test case FAIL thì ghi bug bằng skill [bug-report](../bug-report/SKILL.md), rồi thêm mã bug vào cột Evidence. Không chạy được (thiếu dữ liệu, môi trường lỗi) thì ghi `BLOCKED` kèm lý do.
