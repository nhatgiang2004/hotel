# Hường Đỗ – Quản lý khách sạn, homestay, nhà hàng

Giao diện chạy trên **GitHub Pages**, dữ liệu và xử lý vẫn nằm trên **Google Apps Script + Google Sheets**.

| Trang | Địa chỉ |
|---|---|
| Website giới thiệu (trang chủ) | https://nhatgiang2004.github.io/hotel/ |
| Quản lý (nhân viên đăng nhập) | https://nhatgiang2004.github.io/hotel/quan-tri.html |
| Khách tự đặt phòng | https://nhatgiang2004.github.io/hotel/dat-phong.html |
| Khách gọi món qua QR | https://nhatgiang2004.github.io/hotel/goimon.html |

## Cấu trúc kho

- `gas/` – mã nguồn Apps Script (dán vào dự án Apps Script: `Code`, `Qr`, `App`, `Css`, `Khach`, `Menu`, `Web`). `gas/HUONG-DAN.md` là hướng dẫn sử dụng đầy đủ.
- `config.json` – link ứng dụng web Apps Script (`…/exec`) mà các trang trên GitHub gọi tới; `siteTitle`, `siteDescription` là tiêu đề và mô tả website (hiện trên Google, Zalo, Facebook khi chia sẻ link).
- `tools/build.py` – tạo `index.html` (website), `quan-tri.html`, `dat-phong.html`, `goimon.html`, `version.json`, `manifest.webmanifest` từ `gas/`.
- `.github/workflows/build.yml` – mỗi lần đưa file mới vào `gas/` (hoặc sửa `config.json`), GitHub tự chạy `build.py` và cập nhật các trang.
- `icon/` – biểu tượng ứng dụng (cài lên màn hình điện thoại).

## Bật GitHub Pages (một lần)

**Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `/ (root)` → Save.** Sau 1–2 phút trang chạy ở địa chỉ bên trên.

## Cập nhật phiên bản mới

1. Dán các file trong `gas/` vào Apps Script, rồi **Triển khai → Quản lý các lần triển khai → bút chì → Phiên bản mới**. (Link `/exec` giữ nguyên.)
2. Đưa các file mới vào thư mục `gas/` của kho này. GitHub Actions tự tạo lại các trang tĩnh (xem tab **Actions**).
3. Ai đang mở phần mềm sẽ thấy cảnh báo **“Đã có phiên bản mới”** kèm nút **Tải lại trang** trong vòng 5 phút (hoặc ngay khi quay lại tab).

Cảnh báo phiên bản trên trang GitHub:

- **Đã có phiên bản mới X** – trang trên GitHub vừa được cập nhật, bấm *Tải lại trang*.
- **Máy chủ đã lên phiên bản X** – Apps Script đã triển khai bản mới nhưng giao diện trên GitHub chưa cập nhật (chưa đưa file vào `gas/`, hoặc GitHub đang tạo trang).
- **Máy chủ Apps Script đang chạy bản cũ X** – đã đưa giao diện mới lên GitHub nhưng chưa triển khai *Phiên bản mới* trong Apps Script.

Nếu đổi sang link `/exec` khác (tạo triển khai mới), sửa `appUrl` trong `config.json`.
