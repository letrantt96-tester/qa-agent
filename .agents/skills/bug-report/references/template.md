# Bug: <Tên chức năng, lấy từ tiêu đề spec> — YYYY-MM-DD

Spec: [docs/NN-<feature>.md](../docs/NN-<feature>.md). Câu hỏi mở: [qna/NN-<feature>.md](../qna/NN-<feature>.md).

## <MÃ>-BUG-NN: <Nơi xảy ra>: <hành vi sai> khi <điều kiện>

| Mục | Nội dung |
|---|---|
| Môi trường | Dev, `<URL>`, <trình duyệt + phiên bản>, <thiết bị hoặc kích thước màn hình>, <khách chưa đăng nhập / vai trò>, <YYYY-MM-DD HH:mm GMT+7>. Prod: <cũng bị / không bị / chưa kiểm tra> |
| Liên quan | Quy tắc <MÃ>-NN; test case <MÃ>-TC-NN (nếu có) |
| Mức độ | <Nghiêm trọng / Cao / Trung bình / Thấp>: <lý do một câu> |

**Bước tái hiện**
1. Mở `<URL đầy đủ>`
2. <Thao tác, kèm dữ liệu đã dùng>

Tái hiện được <x>/<y> lần.

**Kết quả mong đợi**
Theo <MÃ>-NN: <nội dung>.

**Kết quả thực tế**
<Điều quan sát được, chữ hiển thị chép nguyên văn trong ngoặc kép>.

**Evidence**
- ![<mô tả ảnh>](../evidence/YYYY-MM-DD-HHmm-<feature>-<MÃ>-TC-NN.png) (ảnh của test case; bug ngoài test case thì `...-<MÃ>-BUG-NN.png`)
- <URL, mã HTTP, log hoặc dữ liệu đã dùng>
