# QA Agent

Bộ khung dùng với Codex để soạn test case, bug report và báo cáo QA hằng ngày.

## Cấu trúc

- `AGENTS.md` chứa quy tắc chung và đường dẫn tài liệu.
- `.agents/skills/` chứa từng skill QA và mẫu riêng.
- `docs/` chứa yêu cầu và thông tin quản lý theo từng chức năng.
- `outputs/` lưu kết quả do Agent tạo.

## Cách sử dụng

1. Mở thư mục này trong Codex.
2. Thay yêu cầu và metadata mẫu bằng tài liệu đã được duyệt của dự án.
3. Giao tác vụ, ví dụ `Viết test case cho chức năng đăng nhập`.
4. Xem lại kết quả trong `outputs/test-cases/`.

Ví dụ yêu cầu khác

- `Soạn bug report cho lỗi đăng nhập dựa trên các bước và bằng chứng sau.`
- `Viết báo cáo QA hôm nay từ các cập nhật và số liệu này.`

## Lưu ý

Các yêu cầu chức năng trong bộ này là ví dụ. Hãy đối chiếu với yêu cầu dự án trước khi dùng để sign-off. Mẫu nằm trong thư mục `references/` của từng skill. Bộ khung chưa có kết quả kiểm thử thực tế.

## GitHub

Tạo repository, commit và push lên remote của chị. Theo yêu cầu bài tập, mời `minhphong306` làm collaborator trong phần cài đặt repository.
