# Feedback log

| Ngày | Thay đổi | Lý do |
|---|---|---|
| 2026-12-23 | Tạo AGENTS.md | Thiết lập quy tắc chung cho repo qa-agent |
| 2026-12-23 | Spec không ghi dữ liệu dễ đổi (SKU, ID, giá, danh sách sản phẩm); quy tắc phải kiểm chứng được | Dữ liệu có thể thay đổi, AI đọc phải số liệu cũ; spec phải test được |
| 2026-12-23 | Mã quy tắc và mã CX cố định, không đánh số lại | Tránh test case và bug trỏ nhầm quy tắc |
| 2026-12-23 | README chỉ dành cho người đọc; quy ước cho AI ghi trong AGENTS.md | Theo hướng dẫn của thầy: AI không tự đọc README |
| 2026-12-23 | Thêm mục "Viết spec", thư mục `docs/` và `requirements/`, quy trình xử lý CX | Chuẩn hoá cách viết và chốt spec |
| 2026-12-23 | Sửa dòng chức năng: Chứng chỉ, Playwright, Công cụ là danh mục của Shop | Quan sát thực tế trang web |
| 2026-12-23 | Tách câu hỏi cần xác nhận khỏi spec sang `qna/`; mã đổi từ `CX-NN` sang `<MÃ>-CX-NN` | Spec chỉ chứa điều đã rõ; câu hỏi mơ hồ có vòng đời riêng |
| 2026-12-23 | Thay khung bài tập cũ trên GitHub (README, 3 skill, docs ví dụ, outputs/) bằng cấu trúc hiện tại; gộp `.gitignore` | Người dùng chọn thay toàn bộ; vẫn khôi phục được từ commit 1edc2ad |
| 2026-12-23 | Xoá CLAUDE.md | Claude Code từ bản 2.1.277 tự đọc AGENTS.md khi không có CLAUDE.md; tránh trùng lặp |
| 2026-12-27 | Đổi hệ thống cần test sang 2 môi trường: Prod `e-commerce.hoctest.com`, Dev `e-commerce-dev.hoctest.com` (thay `ecom.thuchanhtest.com`). Tạm thời chỉ tạo dữ liệu `qa-` trên Dev. Spec 01 bỏ domain cố định, ghi lại phần đã đối chiếu trên môi trường mới | Người dùng gửi link 2 môi trường. Chưa xác nhận có được tạo dữ liệu trên Prod hay không |
| 2026-12-27 | Môi trường mặc định để viết spec và chạy test là Dev; không tạo dữ liệu trên Prod (bỏ điều kiện tạm "cho tới khi xác nhận") | Người dùng trả lời câu hỏi về môi trường mặc định và dữ liệu trên Prod |
