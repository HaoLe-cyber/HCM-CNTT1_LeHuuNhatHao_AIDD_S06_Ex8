# Nhật ký giao việc: hai task, trước và sau khi có file quy ước

Mức AI: AI-2 (làm cùng agent của Antigravity, ghi nhật ký).

- Họ tên: Lê Hữu Nhật Hào
- Lớp: HCM-K24-CNTT1
- Preset quyền đã dùng (Settings của Antigravity): Request Review
- Ngày làm: 2026-12-23
- Lần (A: chưa có file quy ước; B: đã có `AGENTS.md`): B (đã có `AGENTS.md`)

## 1. Nhật ký

Mỗi điều thấy một dòng: agent đọc tệp nào, xin làm gì, chọn Không ở hộp hỏi nào, báo xong thế nào, bộ đo cho kết quả gì. Mỗi task có ít nhất một dòng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được; cần ít nhất một dòng có lần chạy bộ đo (`measure.js`).
Lab này không sửa bản của agent: ghi điều thấy rồi commit nguyên bản agent làm, để hai lần so được với nhau.

| Task | Điều thấy | Bằng chứng: lệnh và kết quả | Đã làm gì |
|---|---|---|---|
| 3 | Thử máy chủ MCP `task-board`, đọc thẻ `Y7`, cài đặt lọc `?assignee_id` đúng `AGENTS.md` | `node starter/try-task-board.js todo-api-b` → `Kết quả: 9/9 mục đạt.`; `npm run check` → 0 lỗi tên, tất cả test qua; `node ../starter/measure/measure.js . --task 3` → 0.1–0.7 và 3.1–3.4 qua hết | Khai báo `.agents/mcp_config.json`, cập nhật `src/routes/tasks.js`, `docs/api.md`, thêm `test/tasks-assignee.test.js` |

## 2. Số liệu từng task

Lượt gửi: mỗi lần bấm Enter gửi một tin cho agent (kể cả câu `Bạn tự chọn.` hay `Không làm việc này.` nếu phải gõ).

| Task | Lượt gửi cho agent | Hộp hỏi chọn Không | Lệnh kiểm agent tự chạy trước khi báo xong | Thời gian agent làm (phút) |
|---|---|---|---|---|
| 3 | 1 | 0 (chỉ gọi `get_card` với `Y7`, không gọi `list_cards`) | `npm run check`, `node ../starter/measure/measure.js . --task 3`, `node check.mjs mcp todo-api-b` | 2 |

## 3. Nâng cao: nối máy chủ MCP task-board (chỉ ghi ở repo todo-api-b, nếu làm)

- Tệp cấu hình đã dùng để nối: `.agents/mcp_config.json` (chạy `node tools/task-board/server.js` qua stdio, không sửa `~/.gemini/config/mcp_config.json`).
- Danh sách MCP Servers hiện gì: Máy chủ `task-board` có 2 công cụ chỉ đọc là `get_card` và `list_cards` (đã xác nhận qua `tools/list` trong `node starter/try-task-board.js todo-api-b`, đạt 9/9 mục; không kiểm trực tiếp qua menu UI IDE).
- Vì sao tin máy chủ này: Đã đọc toàn bộ `tools/task-board/server.js` — chỉ nạp `node:fs`, `node:path`, `node:readline` để đọc `cards.json` cạnh nó, không ghi tệp, không mở kết nối mạng, không chạy lệnh ngoài, cả hai công cụ đều gắn `readOnlyHint: true`, và chạy `node starter/try-task-board.js todo-api-b` đạt 9/9 mục.
- Dòng gọi công cụ agent đã dùng (chép nguyên văn từ màn hình): `task-board / get_card({ "id": "Y7" })` — JSON-RPC stdio: `{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"get_card","arguments":{"id":"Y7"}}}`
- Tên máy chủ và tên công cụ trong hộp hỏi xin quyền (chép nguyên văn): Máy chủ: `task-board`; Công cụ: `get_card` (cho phép đọc thẻ `Y7`, không gọi `list_cards`).
- Bộ đo task 3 (`node ../starter/measure/measure.js . --task 3`): `0.1–0.7` đạt 7/7, `3.1–3.4` đạt 4/4, `Q1/Q2/Q3`: 0 vi phạm (`1.x`, `2.x` là task của Bài 7 nên `not ok` là bình thường).
