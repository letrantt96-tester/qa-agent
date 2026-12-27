# AGENTS.md — Quy tắc chung repo qa-agent

## Mục lục
1. [Dự án](#1-dự-án)
2. [Nguyên tắc làm việc](#2-nguyên-tắc-làm-việc)
3. [An toàn khi test](#3-an-toàn-khi-test)
4. [Quy ước đầu ra](#4-quy-ước-đầu-ra)
5. [Viết spec](#5-viết-spec)
6. [Feedback loop](#6-feedback-loop)

## 1. Dự án
- Hệ thống cần test (shop WordPress/WooCommerce bán khoá học QA), 2 môi trường: Prod https://e-commerce.hoctest.com/, Dev https://e-commerce-dev.hoctest.com/ (tiêu đề có "(DEV)", dữ liệu khác Prod).
- Môi trường mặc định để viết spec và chạy test: Dev.
- Chức năng, theo thứ tự viết spec: Shop & danh mục, tìm kiếm, chi tiết sản phẩm, giỏ hàng, thanh toán, tài khoản, blog, điều hướng chung.
- Giao diện trộn tiếng Việt và tiếng Anh: kiểm tra đúng chữ đang hiển thị, không tự dịch.

## 2. Nguyên tắc làm việc
- Trả lời bằng tiếng Việt; code, tên file và commit viết bằng tiếng Anh.
- Chỉ dựa trên hành vi quan sát được. Yêu cầu chưa rõ thì ghi "Cần xác nhận" và hỏi lại, không đoán.
- Chỉ kết luận PASS/FAIL khi có evidence (ảnh, log, dữ liệu đã dùng). Mọi ảnh trong `evidence/`, kể cả ảnh khảo sát cho spec và `qna/`, chụp bằng skill [get-evidence](.agents/skills/get-evidence/SKILL.md): thấy URL trên thanh địa chỉ thật, khoanh đỏ phần chứng minh (FAIL kèm Actual/Expected, quan sát kèm Observed). Sau mỗi lần chạy test, kể cả automation ở `../playwright-ai`, luôn chụp evidence cho từng test case đã chạy. Được nhờ tạo test auto thì chỉ viết, không tự chạy test hay chụp evidence; chỉ chạy khi người dùng bảo.
- Việc lớn (nhiều file, nhiều chức năng): trình bày kế hoạch ngắn, chờ duyệt rồi mới làm.

## 3. An toàn khi test
- Không thanh toán thật, không nhập thẻ thật. Không chạy test tải hay test bảo mật khi chưa được cho phép.
- Tài khoản, mật khẩu để trong `.env` (không commit, không ghi vào file này). Dữ liệu tự tạo (tài khoản, đơn hàng, bình luận) đặt tiền tố `qa-`, chỉ tạo trên Dev, không tạo trên Prod.

## 4. Quy ước đầu ra
- `docs/`: spec, tên `NN-<feature>.md`. `qna/`: câu hỏi cần xác nhận, cùng tên file với spec. `requirements/`: tài liệu gốc, giữ nguyên. `test-cases/`, `bugs/`, `reports/`, `evidence/`: tên `YYYY-MM-DD-<feature>.md`. Repo này chỉ dùng Playwright để chụp evidence (skill get-evidence); code automation (Playwright Test, `tests/`, `playwright.config`) để ở folder riêng `../playwright-ai`.
- Viết hoặc review test case: đọc và làm theo [write-test-case](.agents/skills/write-test-case/SKILL.md). Ghi bug: đọc và làm theo [bug-report](.agents/skills/bug-report/SKILL.md); bug gồm Tiêu đề, Môi trường, Bước tái hiện, Kết quả mong đợi, Kết quả thực tế, Mức độ (4 mức, định nghĩa trong skill), Evidence.

## 5. Viết spec
- Mỗi quy tắc phải kiểm chứng được. Không ghi dữ liệu dễ đổi (SKU, ID, giá, danh sách sản phẩm); cần thì lấy mới từ Store API.
- Spec chỉ ghi điều đã rõ. Điều chưa rõ ghi vào `qna/`, quy tắc liên quan ghi nguồn "chờ <mã câu hỏi>". Có câu trả lời thì ghi vào `qna/`, sửa quy tắc, đổi nguồn sang XN.
- Mã quy tắc (`SHOP-01`), câu hỏi (`SHOP-CX-01`), test case (`SHOP-TC-01`), bug (`SHOP-BUG-01`) cố định: mã mới luôn lấy số tiếp theo kể cả khi chèn giữa bảng; không đánh số lại, không dùng lại số đã bỏ.
- Nguồn: QS quan sát trực tiếp, CH suy từ cấu hình trong mã trang, XN đã xác nhận (kèm mã câu hỏi), TL theo tài liệu trong `requirements/`. Spec hết câu hỏi mở mới chuyển "Đã duyệt" và mới viết test case.

## 6. Feedback loop
- Người dùng sửa, góp ý hoặc đổi yêu cầu: áp dụng ngay trong phiên; rà và cập nhật spec, test case, script liên quan.
- Quy tắc lâu dài ("từ nay", "luôn", "không được"): cập nhật file này, báo lại dòng đã đổi, ghi `feedback-log.md` (ngày | thay đổi | lý do). Chưa rõ là góp ý một lần hay quy tắc thì hỏi lại.
- Quy tắc mới mâu thuẫn quy tắc cũ thì sửa quy tắc cũ. Giữ file này tối đa 40 dòng; nội dung dài tách ra file riêng trong `docs/` và để link ở đây.
