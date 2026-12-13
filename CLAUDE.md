# Hướng dẫn làm việc với kho này

Phần mềm quản lý Hường Đỗ (khách sạn, homestay, nhà hàng). Giao diện chạy trên GitHub Pages, máy chủ là Google Apps Script + Google Sheets.

## Quy tắc của chủ kho

- **Mỗi lần sửa code, luôn đẩy (commit + push lên `main`) toàn bộ file lên kho này**: mã nguồn trong `gas/` và các trang `.html` ở thư mục gốc (`index.html`, `quan-tri.html`, `dat-phong.html`, `goimon.html`) cùng `version.json`, `manifest.webmanifest`. Không chờ được hỏi.
- Trả lời chủ kho bằng tiếng Việt, ngắn gọn, kèm các bước cập nhật Apps Script nếu `Code.gs` đổi.

## Cấu trúc

- `gas/` – mã nguồn Apps Script: `Code.gs`, `Qr.gs`, `App.html` (quản lý), `Web.html` (website), `Khach.html` (đặt phòng), `Menu.html` (gọi món), `Css.html`, `HUONG-DAN.md`.
- `tools/build.py` – tạo các trang tĩnh từ `gas/` và `config.json`: `index.html` ← Web, `quan-tri.html` ← App, `dat-phong.html` ← Khach, `goimon.html` ← Menu. Luôn chạy `python3 tools/build.py` trước khi commit.
- `config.json` – `appUrl` là link `/exec` của Apps Script (chủ kho tự sửa khi đổi bản triển khai; luôn `git pull` trước khi làm).
- `.github/workflows/build.yml` – tự chạy build khi `gas/` thay đổi.

## Phiên bản

- `APP_VERSION` ở đầu `gas/Code.gs` (dạng `YYYY.MM.DD` hoặc `YYYY.MM.DD.n`), tăng mỗi lần phát hành; build ghi vào `version.json` để trang đang mở báo "Đã có phiên bản mới".
- `SERVER_MIN` trong `gas/App.html` là bản `Code.gs` tối thiểu giao diện cần; chỉ tăng khi giao diện dùng chức năng mới của máy chủ (khi đó nhắc chủ kho triển khai Phiên bản mới trong Apps Script).

## Lưu ý kỹ thuật

- Trình soạn thảo Apps Script làm hỏng chuỗi có `//` hoặc `/*` trong file HTML: không viết `https://` trong `gas/*.html` (dùng `'https:' + String.fromCharCode(47, 47)` nếu cần).
- Các file `gas/*.html` chỉ dùng ký tự ASCII: chữ Việt trong JS viết `\uXXXX`, trong HTML viết `&#x...;`.
- Trang tĩnh gọi Apps Script qua `fetch` POST (`doPost`), nội dung JSON dạng `text/plain`.
