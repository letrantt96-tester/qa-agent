# Q&A: Tìm kiếm sản phẩm

Spec: [docs/02-search.md](../docs/02-search.md). Khi có câu trả lời: ghi vào bảng này, sửa quy tắc trong spec và đổi nguồn của quy tắc sang XN.

| Mã | Câu hỏi | Lý do | Liên quan | Trạng thái | Trả lời (ai, ngày) |
|---|---|---|---|---|---|
| SEARCH-CX-01 | Gõ đúng tên đầy đủ của sản phẩm có dấu "–" (ví dụ tên bắt đầu bằng "ISTQB – …") thì không có kết quả. Đây là bug hay chấp nhận được? | Khách hay copy tên sản phẩm để tìm. Đã thấy trên Dev ngày 2026-12-27, evidence: [evidence/2026-12-27-search.md](../evidence/2026-12-27-search.md). Có thể cùng nguyên nhân với ghi chú `&#8211;` ở SHOP-08. | SEARCH-12 | Mở | |
| SEARCH-CX-02 | Có cần tìm được sản phẩm theo SKU không? | Hiện nhập đúng SKU thì không có kết quả. | SEARCH-05 | Mở | |
| SEARCH-CX-03 | Có yêu cầu đóng thanh tìm kiếm bằng phím Esc không? | Hiện Esc không đóng, chỉ đóng được bằng dấu X hoặc bấm vào vùng phủ tối. Ảnh hưởng người dùng bàn phím. | SEARCH-02 | Mở | |
| SEARCH-CX-04 | Tìm với ô trống thì hiện mọi sản phẩm, H1 là `Search results: “”`. Đây là hành vi mong muốn, hay nên chặn tìm hoặc nhắc nhập từ khoá? | Hành vi đã quan sát, chưa rõ mong đợi. | SEARCH-10 | Mở | |
| SEARCH-CX-05 | Khi chọn Relevance, kết quả được xếp theo quy tắc nào? Test có cần kiểm tra thứ tự này không? | Không suy ra được quy tắc từ giao diện. | SEARCH-11 | Mở | |
