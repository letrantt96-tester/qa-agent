---
name: bug-report
description: Ghi bug report vào bugs/ cho shop WooCommerce trong repo qa-agent. Dùng khi người dùng muốn log bug, báo lỗi, mô tả một hành vi sai, khi một test case FAIL, hoặc khi kết quả thực tế khác quy tắc trong spec, kể cả khi họ chỉ dán ảnh chụp và nói "cái này sai". Skill cũng quyết định khi nào chưa nên ghi bug mà nên chuyển thành câu hỏi trong qna/.
---

# Ghi bug report

Một bug report tốt cho phép người khác tái hiện được lỗi ngay lần đầu, và chỉ ra rõ vì sao đó là lỗi. "Vì sao" ở repo này nghĩa là: kết quả thực tế khác một quy tắc đã ghi trong spec. Nếu không có quy tắc nào nói kết quả đúng là gì, ta đang đoán, và AGENTS.md không cho phép đoán.

Đọc [AGENTS.md](../../../AGENTS.md) trước nếu chưa đọc trong phiên: môi trường, quy tắc an toàn và quy ước đặt tên nằm ở đó.

## 1. Có phải bug không?

Làm bước này trước, chỉ với điều đã quan sát và nơi xảy ra. Đừng hỏi người dùng thêm thông tin cho tới khi biết chắc sẽ ghi bug.

Tìm kết quả mong đợi trong spec `docs/NN-<feature>.md` và `qna/NN-<feature>.md`. Xét bảng dưới **từ trên xuống, dừng ở dòng khớp đầu tiên**:

| # | Tình huống | Làm gì |
|---|---|---|
| 1 | Lỗi hiển nhiên, chỉ gồm các loại sau: trang lỗi 5xx, lỗi PHP hoặc JavaScript hiện ra cho người dùng, trang trắng, link nội bộ dẫn tới 404, mất dữ liệu | **Ghi bug.** Mục Liên quan ghi "Không có quy tắc, lỗi hiển nhiên". Kết quả mong đợi: trang hoặc chức năng chạy không lỗi. |
| 2 | Hành vi này đã là một câu hỏi "Mở" trong `qna/`, hoặc quy tắc liên quan có nguồn "chờ <mã câu hỏi>" | **Chưa ghi bug.** Báo người dùng mã câu hỏi đang chờ. Nếu quan sát mới có thông tin bổ sung, đề xuất câu thêm vào cột Lý do của câu hỏi đó. Chỉ ghi vào `qna/` khi người dùng đồng ý. |
| 3 | Có quy tắc nói rõ kết quả đúng (nguồn QS, CH, XN hoặc TL), và thực tế khác quy tắc đó | **Ghi bug.** Kết quả mong đợi dẫn mã quy tắc. |
| 4 | Spec không nói gì về hành vi này | **Chưa ghi bug.** Đề xuất một câu hỏi mới cho `qna/` (mã `<MÃ>-CX-NN` lấy số tiếp theo), nói rõ hành vi đã quan sát và vì sao nghi là sai. Chỉ ghi vào `qna/` khi người dùng đồng ý. |

Lý do phải tách như vậy: bug ghi theo cảm nhận của người test dễ bị dev đóng là "đúng thiết kế". Câu hỏi trong `qna/` làm rõ yêu cầu trước, rồi mới thành quy tắc và thành bug có căn cứ.

Ở dòng 3, nếu dòng Nguồn của spec ghi quy tắc đó chưa được đối chiếu trên môi trường hiện tại, vẫn ghi bug nhưng nói rõ điều này với người dùng: có thể quy tắc đã cũ chứ không phải trang sai.

## 2. Thu thập đủ thông tin

Khi đã quyết định ghi bug, cần đủ các thông tin sau. Thiếu cái nào thì hỏi người dùng, không tự điền:
- Môi trường (Dev hay Prod) và URL trang xảy ra lỗi.
- Các bước đã làm theo thứ tự, dữ liệu đã dùng (sản phẩm nào, danh mục nào, nhập gì), và nhịp thao tác nếu có thể liên quan (bấm liên tiếp thật nhanh hay chờ lần trước xử lý xong).
- Điều quan sát được: chữ hiển thị, số, URL, mã HTTP, lỗi trên console.
- Trình duyệt và phiên bản, thiết bị hoặc kích thước màn hình.
- Tài khoản: khách chưa đăng nhập, hoặc vai trò đã đăng nhập.
- Thời điểm quan sát lần đầu.

## 3. Tái hiện và tránh trùng

1. Tái hiện lại trên **Dev** từ trạng thái sạch (cửa sổ ẩn danh, giỏ hàng trống), theo đúng các bước sẽ ghi. Ghi số lần tái hiện được trên số lần thử, ví dụ `3/3`. Không tái hiện được thì báo người dùng, chưa ghi bug.
2. Trên **Prod**: chỉ xem, không tạo dữ liệu (không tạo tài khoản, đơn hàng, bình luận). Đã kiểm tra Prod thì ghi kết quả vào mục Môi trường. Chưa kiểm tra thì ghi "Chưa kiểm tra trên Prod".
3. Tìm trong `bugs/*-<feature>.md` xem đã có bug cùng quy tắc, cùng URL hoặc cùng hiện tượng chưa. Nếu có, báo người dùng và đề xuất bổ sung vào bug cũ, không tạo bug mới.

## 4. Đánh giá Mức độ

Mức độ đo tác động lên người mua, không đo độ khó sửa. Chọn một mức và ghi lý do trong một câu.

| Mức độ | Khi nào | Ví dụ trên shop này |
|---|---|---|
| Nghiêm trọng | Chặn luồng mua chính, hoặc mất hay lộ dữ liệu, không có cách vòng | Không thêm được sản phẩm nào vào giỏ; trang Checkout lỗi 500; trang Shop trắng |
| Cao | Kết quả sai gây thiệt hại cho người mua (sai số tiền, sai sản phẩm, thông tin sai dẫn tới quyết định sai), cách vòng khó hoặc không có | Subtotal tính sai; sắp xếp theo giá sai thứ tự; trang danh mục hiện sản phẩm của danh mục khác |
| Trung bình | Chức năng sai nhưng người mua vẫn làm xong việc, kết quả cuối (sản phẩm, số tiền) vẫn đúng; hoặc sai ở chức năng phụ | Cùng một sản phẩm bị tách thành 2 dòng trong giỏ nhưng Subtotal đúng; link "View cart" không xuất hiện nhưng vẫn vào giỏ được từ icon; dòng đếm kết quả sai số |
| Thấp | Giao diện, chính tả, căn lề, không ảnh hưởng chức năng | Ảnh lệch khung; chữ bị cắt; khoảng cách không đều |

Phân vân giữa hai mức thì chọn mức thấp hơn và nói lý do phân vân trong báo cáo cho người dùng.

## 5. Evidence

- Chụp bằng skill [get-evidence](../get-evidence/SKILL.md): ảnh có thanh địa chỉ thật, khung đỏ quanh điểm sai, ghi chú Actual/Expected.
  - Bug phát hiện khi chạy test case: dùng luôn ảnh FAIL của test case đó.
  - Bug ngoài test case: chụp ở chế độ FAIL với mã bug, ảnh tên `evidence/YYYY-MM-DD-HHmm-<feature>-<MÃ>-BUG-NN.png`.
- Thêm phần không chụp được: phản hồi HTTP (URL, mã trạng thái), log console, dữ liệu đã dùng. Dữ liệu ghi giá trị thật tại thời điểm test (slug sản phẩm, giá đang hiển thị). Khác với spec và test case: evidence là ảnh chụp tại một thời điểm, nên cần giá trị cụ thể để người khác đối chiếu.
- **Không đưa mật khẩu, cookie, token hay email thật vào evidence.** Log mạng và ảnh chụp dễ dính mấy thứ này, nên che hoặc xoá trước khi lưu.
- Người dùng có ảnh nhưng chưa lưu, hoặc chưa chụp được: vẫn ghi bug, nhưng mục Evidence ghi "Cần bổ sung: <thiếu gì>". Đường dẫn ảnh dự kiến ghi dạng code (`evidence/...png`), không ghi dạng link để tránh link hỏng. Nhắc người dùng trong báo cáo.

## 6. Viết bug

1. Chức năng của bug là chức năng của **spec chứa quy tắc bị vi phạm**, không phải trang đang mở. Nhờ vậy tiền tố mã bug luôn khớp mã quy tắc. Với lỗi hiển nhiên, lấy spec có trang đó trong phạm vi.
2. File: `bugs/YYYY-MM-DD-<feature>.md` theo ngày hôm nay (`01-shop.md` → `shop`). Một file chứa mọi bug của chức năng đó trong ngày. File đã có thì thêm bug vào cuối, chưa có thì tạo theo [mẫu](references/template.md).
3. Mã: `<MÃ>-BUG-NN`, ví dụ `SHOP-BUG-01`. Lấy số tiếp theo sau số lớn nhất trong mọi file `bugs/*-<feature>.md`. Mã cố định: không đánh số lại, không dùng lại. Bug bị bác hoặc trùng thì giữ nguyên mục, thêm một dòng ghi chú ở đầu mục, không xoá.
4. Viết từng mục:
   - **Tiêu đề**: `<Nơi xảy ra>: <hành vi sai> khi <điều kiện>`. Ví dụ: "Trang danh mục: dòng đếm hiển thị sai số sản phẩm khi sắp xếp theo giá". Tránh tiêu đề chung chung như "Lỗi giỏ hàng".
   - **Môi trường**: Dev hoặc Prod, URL, trình duyệt và phiên bản, thiết bị hoặc kích thước màn hình, tài khoản (vai trò, không ghi email hay mật khẩu), thời điểm quan sát lần đầu (GMT+7), kết quả trên Prod.
   - **Liên quan**: mã quy tắc; mã test case nếu bug được phát hiện khi chạy test case.
   - **Mức độ**: một mức ở mục 4, kèm lý do một câu.
   - **Bước tái hiện**: đánh số, mỗi bước một thao tác, bước 1 mở một URL đầy đủ. Ghi dữ liệu đã dùng ngay trong bước. Dòng cuối ghi số lần tái hiện được, ví dụ "Tái hiện được 3/3 lần".
   - **Kết quả mong đợi**: theo quy tắc nào, kèm nội dung. Ví dụ: "Theo SHOP-02: dòng đếm hiển thị 'Showing all N results' với N bằng số thẻ sản phẩm đang hiển thị."
   - **Kết quả thực tế**: đúng điều quan sát được, chữ hiển thị đặt trong ngoặc kép và chép nguyên văn, không dịch, không suy đoán nguyên nhân. Chưa biết chữ hiển thị chính xác (ví dụ tên sản phẩm) thì xác định bằng slug, đừng tự viết lại tên.
   - **Evidence**: link tới file trong `evidence/`.
5. Nếu bug được phát hiện khi chạy test case: đổi Trạng thái test case thành `FAIL` và thêm mã bug vào cột Evidence của test case đó.

## 7. Báo lại người dùng

Trả lời bằng tiếng Việt, ngắn gọn:
- Mã bug, tiêu đề, mức độ, đường dẫn file.
- Hoặc, nếu chưa ghi bug: lý do (đang chờ câu hỏi nào, hay spec chưa nói), kèm đề xuất cho `qna/`.
- Những gì còn thiếu (evidence, chưa kiểm tra Prod, thông tin môi trường) và điểm "Cần xác nhận".
