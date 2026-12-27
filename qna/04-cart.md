# Q&A: Giỏ hàng

Spec: [docs/04-cart.md](../docs/04-cart.md). Khi có câu trả lời: ghi vào bảng này, sửa quy tắc trong spec và đổi nguồn của quy tắc sang XN.

| Mã | Câu hỏi | Lý do | Liên quan | Trạng thái | Trả lời (ai, ngày) |
|---|---|---|---|---|---|
| CART-CX-01 | Thêm từ trang chi tiết thì số lượng vượt được 9999. Khi đó mini cart và trang giỏ hàng hiện số lượng và tiền khác nhau, và giỏ tự giảm về 9999 mà không báo. Đây có phải bug không? Giới hạn số lượng mong đợi là bao nhiêu? | Đã thấy trên Dev ngày 2026-12-27, evidence: [evidence/2026-12-27-cart.md](../evidence/2026-12-27-cart.md). Khi số lớn, số trên icon giỏ hàng còn bị cắt (10004 chỉ hiện "10"). | CART-13, PROD-06, PROD-CX-01 | Mở | |
| CART-CX-02 | Có mã giảm giá hợp lệ nào để test không (loại giảm, giá trị, điều kiện áp dụng, có dùng chung nhiều mã không)? | Chưa có mã nào để quan sát hành vi khi áp mã thành công. | CART-11 | Mở | |
| CART-CX-03 | Nút "Pay with PayPal" trên Dev nối tới PayPal sandbox hay PayPal thật? Có được bấm thử không? | AGENTS.md cấm thanh toán thật. Chưa rõ nên chưa bấm. Câu trả lời cũng dùng cho spec 05 (thanh toán). | Mục 3 | Mở | |
| CART-CX-04 | Gõ "-3" vào ô số lượng thì giỏ thành 3, không báo lỗi và không về 1. Hành vi này chấp nhận được không? | Khách gõ nhầm dấu "-" sẽ bị đổi số lượng mà không biết. Evidence: [evidence/2026-12-27-cart.md](../evidence/2026-12-27-cart.md). | CART-14 | Mở | |
