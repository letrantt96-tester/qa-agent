# Q&A: Danh sách sản phẩm & danh mục

Spec: [docs/01-shop.md](../docs/01-shop.md). Khi có câu trả lời: ghi vào bảng này, sửa quy tắc trong spec và đổi nguồn của quy tắc sang XN.

| Mã | Câu hỏi | Lý do | Liên quan | Trạng thái | Trả lời (ai, ngày) |
|---|---|---|---|---|---|
| SHOP-CX-01 | "Default sorting" xếp theo tên A→Z là cấu hình cố ý, hay test nên chấp nhận mọi thứ tự? | Quyết định SHOP-08 có được assert hay không. | SHOP-08 | Mở | |
| SHOP-CX-02 | Mỗi trang hiển thị tối đa bao nhiêu sản phẩm? | Số sản phẩm hiện tại chưa vượt ngưỡng nên chưa thấy phân trang. Cần biết ngưỡng để test phân trang. | SHOP-03 | Mở | |
| SHOP-CX-03 | Sản phẩm không giảm giá hoặc hết hàng hiển thị thế nào (nhãn, giá, nút)? | Hiện không có sản phẩm nào như vậy để quan sát. | SHOP-04, SHOP-05 | Mở | |
| SHOP-CX-04 | `?orderby=abc` (giá trị sai) không báo lỗi, xếp theo sản phẩm tạo trước lên trước, khác "Default sorting". Đây là hành vi chấp nhận được hay bug? | Hành vi đã quan sát, chưa rõ mong đợi. | SHOP-07 | Mở | |
| SHOP-CX-05 | `http://…/` chuyển sang `https://` nhưng `http://…/shop/` vẫn mở bằng http, không chuyển. Có phải bug không? | Hành vi đã quan sát: domain cũ (2026-12-23), Prod và Dev (2026-12-27). | SHOP-01 | Mở | |
| SHOP-CX-06 | Giao diện trộn tiếng Việt (menu, tên sản phẩm) và tiếng Anh ("Sale!", "Add to cart", "Showing all…"). Đây là chủ ý hay cần dịch hết? | Ảnh hưởng tới việc chữ tiếng Anh có bị coi là bug không. | Chung | Mở | |
| SHOP-CX-07 | Nút "Add to cart" nằm lồng trong link của ảnh sản phẩm (thẻ `<a>` trong `<a>`, sai chuẩn HTML). Bấm nút trên trình duyệt có bị mở trang chi tiết thay vì thêm vào giỏ không? | Rủi ro thấy trong mã trang, chưa kiểm chứng trên trình duyệt. | SHOP-13 | Đã đóng (QS) | Không. QA agent quan sát trên Dev bằng Chrome desktop, 2026-12-27: trình duyệt tách thẻ `<a>` lồng nhau; bấm nút thì sản phẩm được thêm vào giỏ, không chuyển trang. Evidence: [evidence/2026-12-27-shop.md](../evidence/2026-12-27-shop.md). |
