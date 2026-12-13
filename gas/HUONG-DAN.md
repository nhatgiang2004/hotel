# Hường Đỗ PMS – bản Google Apps Script

Phần mềm quản lý chung **FLC Sầm Sơn**, **Homestay Hường Đỗ** và **Khách sạn Hường Đỗ**, chạy hoàn toàn trên tài khoản Google của bạn:

- Dữ liệu nằm trong một file **Google Sheets** – mở ra xem, lọc, in như bảng tính bình thường.
- Nhân viên mở **một đường link** trên máy tính hoặc điện thoại để làm việc. Không cần máy chủ, không cần cài phần mềm, miễn phí.
- Khách tự đặt phòng qua một link riêng.

## Các file trong gói

| File | Dán vào Apps Script với tên | Loại |
|---|---|---|
| `Code.gs` | `Code` | Tập lệnh (Script) |
| `Qr.gs` | `Qr` | Tập lệnh (Script) |
| `App.html` | `App` | HTML |
| `Khach.html` | `Khach` | HTML |
| `Css.html` | `Css` | HTML |
| `appsscript.json` | (tùy chọn, xem bước 3) | |

Tên file phải đúng chính xác như cột giữa (phân biệt chữ hoa, không có đuôi).

## Cài đặt (khoảng 10 phút)

**Bước 1 – Tạo file Google Sheets**
Vào https://sheets.new, đặt tên file, ví dụ “Hường Đỗ PMS”. Nên dùng tài khoản Google riêng của cơ sở, không dùng tài khoản cá nhân của nhân viên.

**Bước 2 – Mở Apps Script**
Trong file Sheets, chọn **Tiện ích mở rộng → Apps Script** (Extensions → Apps Script).

**Bước 3 – Dán code**
1. Ở file `Code.gs` có sẵn: xóa hết nội dung, dán toàn bộ nội dung file `Code.gs` vào.
2. Bấm dấu **+** cạnh “Tệp” → **Tập lệnh**, đặt tên `Qr`, dán nội dung `Qr.gs`.
3. Bấm **+** → **HTML**, đặt tên `App`, xóa nội dung mẫu, dán `App.html`. Làm tương tự với `Khach` và `Css`.
4. (Tùy chọn) Vào **Cài đặt dự án** (biểu tượng bánh răng) → tick “Hiển thị tệp kê khai appsscript.json”, mở `appsscript.json` và dán nội dung file cùng tên. Nếu bỏ qua bước này, chỉ cần chắc chắn **Múi giờ** trong Cài đặt dự án là `(GMT+07:00) Bangkok/Hà Nội`.
5. Bấm biểu tượng **Lưu** (đĩa mềm).

**Bước 4 – Chạy cài đặt lần đầu**
1. Ở thanh công cụ phía trên, chọn hàm **`caiDatLanDau`** rồi bấm **Chạy**.
2. Google hỏi cấp quyền: chọn tài khoản → “Nâng cao” (Advanced) → “Đi tới … (không an toàn)” → **Cho phép**. Cảnh báo này xuất hiện với mọi script tự viết; script chỉ truy cập file Sheets này, Google Drive (để sao lưu) và gọi link lịch của OTA.
3. Quay lại file Sheets: sẽ thấy các trang tính *Cơ sở, Căn, Phòng, Đặt phòng, Khách lưu trú, Thu tiền, Nhân viên, Cài đặt, Lịch OTA, Nhật ký* với đủ 46 phòng của 3 cơ sở.

**Bước 5 – Triển khai thành ứng dụng web**
1. Bấm **Triển khai → Tùy chọn triển khai mới** (Deploy → New deployment).
2. Bấm bánh răng cạnh “Chọn loại” → **Ứng dụng web**.
3. **Thực thi với tư cách: Tôi**; **Ai có quyền truy cập: Bất kỳ ai** (Anyone).
4. Bấm **Triển khai**, sao chép **URL ứng dụng web** (dạng `https://script.google.com/macros/s/…/exec`).

**Bước 6 – Bắt đầu dùng**
- Mở URL vừa sao chép, đăng nhập `admin` / `admin123`, **đổi mật khẩu ngay** (góc dưới thanh bên trái).
- Vào **Cài đặt**: nhập tài khoản ngân hàng nhận tiền, bảng giá, phụ thu cuối tuần/mùa cao điểm.
- Vào **Nhân viên**: tạo tài khoản cho lễ tân và buồng phòng.
- Trang cho khách đặt: `URL…/exec?trang=dat-phong` (có nút sao chép trong Cài đặt). Gắn link này lên Facebook, Zalo, Google Maps.

**Trên điện thoại**: mở link trong Chrome (Android) hoặc Safari (iPhone) → chọn **Thêm vào màn hình chính**. Lần sau bấm biểu tượng là vào thẳng như một ứng dụng.

## Link ứng dụng chính thức (quan trọng khi có nhiều bản triển khai)

Mỗi lần bấm **Triển khai → Tùy chọn triển khai mới**, Google tạo thêm một link `/exec` mới; link cũ vẫn chạy **code cũ**. Khi có nhiều bản, Apps Script có thể tạo mã QR, link biên lai bằng một link cũ, khách quét sẽ báo lỗi.
- Vào **Cài đặt → Chung & biên lai → Thông tin chung → Link ứng dụng chính thức**, dán link `/exec` đang dùng (đăng nhập bằng tài khoản quản lý, phần mềm tự điền link đang mở nếu ô này trống). Mã QR đơn hàng, mã QR gọi món, link biên lai, link đặt phòng đều dùng link này.
- Từ nay chỉ cập nhật bằng **Quản lý các lần triển khai → bút chì → Phiên bản mới** để link không đổi. Các bản triển khai không dùng nữa có thể **Lưu trữ** (Archive).
- Sau khi đổi link, in lại mã QR gọi món tại bàn (Nhà hàng → Thiết lập → Mã QR gọi món) và sửa `APP_URL` trong `homestay.html`, `hotel.html` trên GitHub.

## Chạy trên GitHub Pages (kho nhatgiang2004/hotel)

Giao diện có thể chạy trên GitHub thay vì trang Apps Script, dữ liệu vẫn nằm trên Google Sheets:

- **Website giới thiệu (trang chủ):** `https://nhatgiang2004.github.io/hotel/` · **Trang quản lý:** `…/hotel/quan-tri.html` · Khách đặt phòng: `…/hotel/dat-phong.html` · Khách gọi món: `…/hotel/goimon.html`.
- Website trên GitHub lấy nội dung, ảnh, giá, phòng trống từ mục **Website** trong phần mềm như bản Apps Script (`?trang=web`). Nút **Đặt phòng** mở `dat-phong.html`, nút **Đăng nhập quản trị** mở `quan-tri.html`. Nên điền **Website → Chung → Địa chỉ website** là `https://nhatgiang2004.github.io/hotel/` để nút "Về trang chủ" trên trang đặt phòng quay về đây.
- Máy đã đăng nhập phần mềm (có tích *Ghi nhớ đăng nhập*) mở `…/hotel/` sẽ tự vào thẳng trang quản lý; khách chưa đăng nhập thấy website. Biểu tượng đã cài trên điện thoại cũng mở thẳng trang quản lý. Trên website có nút **Quản lý** ở góc trên. Muốn xem website trên máy đã đăng nhập: dùng nút *Xem website* trong phần mềm (`…/hotel/?web=1`).
- Ưu điểm: không còn dòng chữ và nút "Báo cáo sai phạm" của Google; cài biểu tượng lên điện thoại đúng logo, mở toàn màn hình như ứng dụng; thông báo hệ thống của trình duyệt hoạt động; in ấn và tải file ổn định hơn.
- Trang GitHub gọi về Apps Script qua hàm `doPost` (có từ bản 2026.12.09.1), nên **phải dán `Code.gs` mới và triển khai Phiên bản mới** thì trang GitHub mới đăng nhập được.
- Bật một lần: trên GitHub, **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
- Cập nhật về sau: dán file mới vào Apps Script và triển khai Phiên bản mới, rồi đưa các file đó vào thư mục `gas/` của kho. GitHub tự tạo lại trang (tab **Actions**), người đang mở phần mềm nhận cảnh báo **"Đã có phiên bản mới"** kèm nút **Tải lại trang**.
- Cảnh báo phiên bản trên trang GitHub còn báo hai trường hợp lệch: **"Máy chủ đã lên phiên bản …"** (Apps Script mới hơn giao diện GitHub) và **"Máy chủ Apps Script đang chạy bản cũ …"** (giao diện GitHub mới hơn, chưa triển khai Phiên bản mới).
- Link `/exec` ghi trong `config.json` của kho. Nếu tạo triển khai mới (link đổi), sửa `appUrl` trong file này.
- Link trang Apps Script cũ (`…/exec`) vẫn dùng được song song.
- **Apps Script chỉ cần file .gs:** khi chạy giao diện trên GitHub, trong Apps Script chỉ cần `Code` và `Qr` (cùng `appsscript.json`). Có thể xóa các file HTML `App`, `Khach`, `Menu`, `Web`, `Css`: mở link `/exec` cũ sẽ tự chuyển sang trang GitHub (đặt phòng → `dat-phong.html`, gọi món → `goimon.html`, còn lại → trang quản lý). Biên lai, mã QR đơn hàng, lịch OTA vẫn chạy trên Apps Script như cũ. Địa chỉ GitHub ghi ở hằng `GITHUB_PAGES` đầu file `Code.gs`.
- **Báo lỗi "Không gọi được máy chủ" trên trang GitHub:** phần mềm tự kiểm tra và ghi rõ nguyên nhân: Apps Script chưa có bản mới (chưa dán `Code.gs` mới hoặc chưa triển khai *Phiên bản mới*), hoặc bản triển khai chưa đặt *Thực thi với tư cách: Tôi* và *Ai có quyền truy cập: Bất kỳ ai*, hoặc link trong `config.json` không đúng.

## Giao diện điện thoại và màu chủ đạo

**Biểu tượng menu nhiều màu:** mỗi chức năng có một màu riêng (Tổng quan xanh dương, Sơ đồ phòng xanh ngọc, Sự cố cam, Nhà hàng đỏ hồng, Màn hình bếp vàng cam, Lịch phòng tím, Đặt phòng xanh lơ, Khai báo lưu trú chàm, Booking/Agoda xanh trời, Phân tích xanh lá, Báo cáo tím, Cài đặt xám, Nhân viên hồng, Nhật ký nâu) ở thanh menu trái, thanh menu dưới và bảng Thêm. Mục đang mở có ô biểu tượng tô đặc màu.

**Trên điện thoại** (màn hình hẹp):
- Thanh trên cùng gọn: logo, tên trang đang mở, chuông thông báo và ảnh đại diện.
- **Thanh menu dưới** (dock) nổi ở cuối màn hình, hiện các chức năng chính kèm số việc cần xử lý (đặt phòng chờ, sự cố, món QR, món bếp). Mục đang mở được tô màu chủ đạo.
- Nút **Thêm** (hoặc bấm ảnh đại diện) mở bảng trượt từ dưới lên gồm: các chức năng còn lại dạng ô biểu tượng, Đổi mật khẩu, Màu chủ đạo & thanh menu (quản lý), Xem website, Trang khách đặt, Mở Google Sheets, Đăng xuất và số phiên bản.
- Trên máy tính vẫn dùng thanh menu bên trái như cũ.

**Cài đặt → tab Giao diện** (tài khoản quản lý):
- **Bố cục màu:** chọn 1 trong 4 bố cục: **Vàng cam LPB** (khuyến nghị, mặc định), **Xanh mực**, **Xanh lá**, **Đỏ mận**. Mỗi lựa chọn có nút tròn, dải màu mẫu và tên; ô đang chọn có viền đậm cùng màu. Bấm để xem trước ngay, bấm **Lưu giao diện** để áp dụng cho mọi người dùng.
- **Thanh menu bên trái (máy tính):** chọn **Sáng** (nền trắng như cũ) hoặc **Đậm theo bộ màu** (nền đậm cùng tông màu chủ đạo, chữ trắng). Các thẻ xem trước đổi theo lựa chọn này.
- Màu được dùng cho toàn bộ phần mềm: nút, menu, thẻ chào, biểu đồ, logo, thanh menu điện thoại và màn hình đăng nhập. Chế độ tối của máy tự đổi sang sắc độ sáng hơn cho dễ nhìn.
- **Thanh menu dưới trên điện thoại:** chọn 3, 4 hoặc 5 mục (cộng nút Thêm) và mục cho từng vị trí; để "Tự động" thì phần mềm tự chọn theo vai trò. Mỗi người chỉ thấy các mục vai trò của mình được dùng. Có hình xem trước thanh menu.
- **Logo & hình nền đăng nhập:** dán link ảnh (kể cả link chia sẻ Google Drive, để chế độ *Bất kỳ ai có đường liên kết*) hoặc bấm **Tải ảnh lên**, rồi **Lưu logo & hình nền**.
  - **Logo ứng dụng** hiện ở thanh menu trái, thanh trên cùng trên điện thoại và màn hình đăng nhập (thay cho biểu tượng mặc định). Để trống thì dùng *Logo công ty* ở mục Biên lai.
  - **Hình nền màn hình đăng nhập** phủ kín màn hình (máy tính và điện thoại), khung đăng nhập nằm bên trên, có lớp tối nhẹ cho dễ đọc. Nên dùng ảnh ngang 1920×1080 trở lên.
  - Máy đã mở phần mềm một lần sẽ hiện logo và hình nền ngay khi vào trang đăng nhập.
- **Về mặc định** đưa màu về Vàng cam LPB và thanh menu về 4 mục tự động.

## Phiên bản phần mềm (tránh chạy bản cũ)

- Số phiên bản (dạng `2026.12.09.9`) hiện ở **góc dưới thanh menu bên trái**, dưới **màn hình đăng nhập** và cuối **trang khách gọi món**. Mỗi lần cập nhật code, số này tăng lên.
- Chấm màu cạnh số phiên bản: **xanh "mới nhất"** là đang chạy đúng bản mới; **đỏ "bản cũ"** hoặc **"có bản mới"** là cần xử lý. Bấm vào để xem chi tiết (phiên bản trên máy chủ, bản mới nhất từng chạy, link đang mở là link chính thức hay không).
- Phần mềm tự kiểm tra khi đăng nhập và mỗi 5 phút, rồi hiện dải cảnh báo ở cuối màn hình:
  - **"Đã có phiên bản mới …"**: bạn vừa triển khai bản mới nhưng tab này mở từ trước → bấm **Tải lại trang**.
  - **"Bạn đang dùng phiên bản cũ …"**: đang mở một link `/exec` cũ, hoặc link chính thức chưa được cập nhật. Bấm **Mở bản mới nhất**; nếu chính link chính thức báo cũ thì vào Apps Script → **Triển khai → Quản lý các lần triển khai → bút chì → Phiên bản mới**.
- Phần mềm ghi nhớ "bản mới nhất từng chạy" chung cho mọi link triển khai. Mở link thử nghiệm `/dev` sau khi dán code mới cũng ghi nhận bản mới, nên link chính thức sẽ báo "bản cũ" cho tới khi bạn triển khai phiên bản mới — đó là lời nhắc đúng.
- Trong Apps Script: chạy hàm **`xemPhienBan`** để xem phiên bản ở Nhật ký thực thi; hàm **`kiemTra`** cũng in phiên bản. Nếu cố ý quay về một bản code cũ, chạy hàm **`datLaiPhienBan`** để bỏ cảnh báo.
- Trang gọi món trên GitHub (`goimon.html`) ghi phiên bản lúc tải file. Nếu cuối trang hiện "cần cập nhật trang", hãy tải lại `goimon.html` (Nhà hàng → Thiết lập → Mã QR gọi món) và đưa lên GitHub.

## Sửa code về sau

Mỗi lần sửa code, phải cập nhật bản triển khai thì link mới chạy code mới:
**Triển khai → Quản lý các lần triển khai → biểu tượng bút chì → Phiên bản: Phiên bản mới → Triển khai.** Link giữ nguyên.

## Trang chỉ hiện “Đang tải…” hoặc báo “Trang chưa khởi động được”

1. Trong Apps Script, chọn hàm **`kiemTra`** trên thanh công cụ rồi bấm **Chạy**. Mở **Nhật ký thực thi** ở dưới: dòng nào có ❌ là chỗ cần sửa.
2. Lỗi hay gặp nhất là **dán thiếu file `App`** (file dài gần 70.000 ký tự). Cách dán chắc chắn: mở `App.html` bằng Notepad, nhấn **Ctrl+A** rồi **Ctrl+C**; trong Apps Script bấm vào file `App`, nhấn **Ctrl+A**, **Delete**, rồi **Ctrl+V**. Kéo xuống cuối, dòng cuối cùng phải là `</html>`. Làm tương tự với `Khach`, `Css`, `Code`.
3. Sau khi dán lại, bấm **Lưu**, rồi **Triển khai → Quản lý các lần triển khai → bút chì → Phiên bản: Phiên bản mới → Triển khai**. Nếu bỏ bước này, link vẫn chạy code cũ.
4. Mở link bằng **Chrome hoặc Safari**, không mở trong trình duyệt của Zalo/Facebook. Nếu máy đang đăng nhập nhiều tài khoản Google, thử **cửa sổ ẩn danh**.

## Kết nối Booking.com và Agoda

Vào mục **Booking / Agoda** trong phần mềm.

1. **Nhận lịch từ OTA**: lấy link xuất lịch (.ics) của từng loại phòng trên Extranet Booking.com (Giá & Tình trạng phòng → Đồng bộ lịch) hoặc Agoda YCS, dán vào phần mềm. Phần mềm tự tải lại mỗi 15 phút. Ngày bị chiếm trên OTA trở thành đặt phòng “Khách Booking.com/Agoda” và chặn phòng; khách hủy trên OTA thì đặt phòng tự hủy.
2. **Gửi lịch cho OTA**: sao chép link của từng căn/phòng trong mục 2, dán vào phần “Nhập lịch” của OTA để OTA tự đóng ngày đã có khách.

Đổi tần suất tự đồng bộ: trong Apps Script, sửa dòng `caiLichTuDong(15)` trong hàm `caiDatLanDau` hoặc chạy hàm `caiLichTuDong` với số phút 5, 10, 15 hoặc 30.

Lưu ý:
- iCal chỉ đồng bộ ngày kín/trống, không có tên khách và giá. OTA thường cập nhật lịch sau 15 phút đến vài giờ, nên ngày cao điểm vẫn có thể trùng.
- Link của Apps Script có chuyển hướng (redirect). Đa số OTA xử lý được; nếu OTA báo không đọc được link, hãy dùng chiều “nhận lịch” và đóng phòng thủ công trên OTA, hoặc dùng bản cài trên máy chủ.

## Khai báo lưu trú (khách Việt Nam) và tạm trú (khách nước ngoài)

**Nhập thông tin khách:** trong chi tiết đặt phòng, mở tab **Khách lưu trú**. Mỗi khách là một thẻ gồm 3 phần:
- **Thông tin cá nhân:** họ tên như trên giấy tờ, ngày sinh, giới tính, quốc tịch, vai trò (Trưởng đoàn / Người lớn / Trẻ em), điện thoại, email.
- **Giấy tờ.** Thẻ tự đổi theo quốc tịch:
  - Khách Việt Nam: CCCD/số định danh và nơi thường trú. Trẻ em dùng giấy khai sinh, không bắt buộc số giấy tờ.
  - Khách nước ngoài: số hộ chiếu, loại thị thực (có sẵn danh sách, gồm cả Miễn thị thực và Thị thực điện tử), số thị thực, ngày nhập cảnh, cửa khẩu nhập cảnh.
- **Lưu trú:** phòng khách ở, lý do lưu trú/mục đích nhập cảnh (du lịch, nghỉ dưỡng, công tác…), thời gian lưu trú.

Mỗi thẻ báo **"Đủ thông tin khai báo"** hoặc **"Thiếu N mục"**.

**Nhập ngày sinh:** gõ liền các chữ số, phần mềm tự thêm dấu gạch chéo. Gõ `12031988` sẽ thành 12/03/1988. Cũng gõ được `5/7/90` (năm 2 chữ số tự hiểu là 1990) hoặc `12.03.1988`. Ngày sai, ví dụ 31/02, ô sẽ chuyển đỏ. Gõ xong ngày sinh, tuổi của khách hiện ngay trên thẻ.

**Nhập nhanh cho đoàn:**
- Nút **+ Người lớn / + Trẻ em** thêm khách mới, tự chép quốc tịch, nơi thường trú, thông tin nhập cảnh của khách đầu tiên.
- Nút **Chép cho cả đoàn** điền nơi thường trú, lý do, SĐT cho các khách còn trống.

**Trang Khai báo lưu trú**
- Chọn ngày, hoặc dùng nút ‹ › để lùi/tiến một ngày.
- Bốn ô số liệu: tổng khách, khách Việt Nam, khách nước ngoài, số khách còn thiếu thông tin.
- Các tab lọc: Tất cả / Việt Nam / Nước ngoài / Thiếu thông tin.
- Danh sách chia theo cơ sở. Khách đến trong ngày và khách chưa nhận phòng có nhãn riêng; dòng thiếu thông tin có vạch cam. Bấm vào dòng để mở đặt phòng và bổ sung.

**Xuất file**
- **CSV khách Việt Nam:** dùng để khai báo lưu trú trên VNeID hoặc asm.gov.vn.
- **CSV khách nước ngoài:** cột theo mẫu NA17 (hộ chiếu, thị thực, ngày và cửa khẩu nhập cảnh, mục đích, thời gian tạm trú). Dùng để khai báo trên trang của Phòng Quản lý xuất nhập cảnh tỉnh, trong vòng 12 giờ kể từ khi khách đến.
- Mỗi loại cũng mở được thành trang tính trong Google Sheets: *Xuất lưu trú VN* và *Xuất tạm trú NN*.

## Biểu tượng trang (favicon)

- Cài mới: hàm `caiDatLanDau` tự tạo biểu tượng.
- Đã cài từ trước: chạy hàm **`caiIcon`** một lần. Hàm này lưu biểu tượng vào thư mục “Hường Đỗ – Tài nguyên” trên Google Drive và dùng nó làm biểu tượng trang. Sau đó triển khai phiên bản mới.
- Muốn dùng logo riêng: vào **Cài đặt → Thông tin chung → Link biểu tượng trang**, dán link một ảnh PNG vuông (bắt đầu bằng https).
- Biểu tượng hiện trên tab trình duyệt. Khi “Thêm vào màn hình chính” trên điện thoại, một số máy vẫn dùng biểu tượng mặc định của Google; đây là giới hạn của Apps Script.

## Đổi tên, đổi số tầng và số phòng

- **Đổi tên** cơ sở, căn, phòng: **Cài đặt → Tên cơ sở, căn, phòng**.
- **Số tầng, số phòng mỗi tầng** của khách sạn: **Cài đặt → Tầng và phòng**. Nhập số tầng, phòng mỗi tầng, tầng bắt đầu, giá cho phòng mới thêm; phần mềm cho xem trước sẽ thêm/ẩn phòng nào rồi mới áp dụng. Phòng đánh số theo tầng (tầng 3 → 301, 302…). Phòng bị bớt được ẩn chứ không xóa, lịch sử vẫn còn; nếu phòng đó còn đặt phòng sắp tới, phần mềm báo để bạn chuyển hoặc hủy trước.

## Bảng giá và danh mục dịch vụ

- Bảng giá phòng: cột **Ngày thường** hiển thị dạng số tiền giống cột Cuối tuần (500.000 ₫). Bấm vào số để sửa; khi rời ô, số được định dạng lại.
- Bảng giá phòng và bảng dịch vụ cuộn trong khung và giữ nguyên dòng tiêu đề khi cuộn. Ở bảng giá, cột tên căn/phòng cũng được giữ cố định khi cuộn ngang trên điện thoại.

## Dịch vụ (thuê xe, nước uống, sự kiện…)

- **Cài đặt → tab Dịch vụ**: danh mục dịch vụ theo nhóm (Thuê xe, Nước uống, Ăn uống, Sự kiện, Giặt ủi…), mỗi dịch vụ có tên, đơn vị, giá và công tắc “Đang bán”. Gõ tên nhóm mới để tạo nhóm. Giá ban đầu là giá mẫu.
- Trong chi tiết đặt phòng, tab **Dịch vụ**: chọn nhóm, dịch vụ, số lượng, ngày dùng rồi bấm “Thêm dịch vụ”. Có thể sửa đơn giá hoặc chọn “Khác” để nhập dịch vụ ngoài danh mục.
- Tiền dịch vụ được cộng vào **Tổng cộng** và **Còn lại** của đặt phòng, mã QR thu tiền cũng tính theo số này. Báo cáo tháng có thêm mục **Dịch vụ trong tháng** theo nhóm.
- Dữ liệu nằm ở 2 trang tính “Dịch vụ” và “Dịch vụ đã dùng”.

## Địa chỉ từng cơ sở

**Cài đặt → tab Cơ sở & phòng → Tên, địa chỉ cơ sở**. Địa chỉ được đưa vào file khai báo tạm trú (cột “Địa chỉ cơ sở”) và hiện trên trang khách đặt.

## Website giới thiệu (có mục quản trị)

Ứng dụng có sẵn một **website cho khách** chạy cùng link Apps Script. Website lấy dữ liệu trực tiếp từ hệ thống, nên không phải nhập lại:
- tên, địa chỉ, số căn/phòng, sức chứa của từng cơ sở;
- giá ngày thường và phụ thu cuối tuần;
- phòng trống theo ngày (đã tính đơn đặt, giữ phòng, khóa phòng, lịch OTA);
- bảng giá dịch vụ, chính sách đặt cọc và hủy, giờ nhận/trả phòng.

**Các đường link**
- Link gốc (`…/exec`) và `…/exec?trang=quan-tri`: **trang quản lý** cho nhân viên.
- `…/exec?trang=web`: bản website chạy ngay trên Apps Script (dùng để xem thử).
- `…/exec?trang=dat-phong`: trang khách tự đặt phòng. Khi khách bấm "Đặt" từ website, trang này mở ra đã điền sẵn cơ sở, ngày và số khách, và có nút "‹ Về trang chủ" quay lại website. Sau khi gửi yêu cầu thành công, màn hình xác nhận có nút **Thoát về trang chủ** (bên cạnh nút Đặt thêm) để khách quay về website; nếu chưa điền *Địa chỉ website* thì nút dẫn về bản website trên Apps Script.
- `…/exec?api=site`, `…/exec?api=search`: dữ liệu (JSON) cho website đặt trên GitHub Pages.

**Website trên GitHub Pages** (kho `nhatgiang2004/QACODE`)
1. Mở file `homestay.html`, sửa dòng `const APP_URL = "…";` thành link `/exec` của Apps Script (copy ở *Website → Chung → Link ứng dụng*). Làm tương tự trong `hotel.html`.
2. Tải `homestay.html` lên kho, thay file cũ. Trang tự lấy giá, phòng trống, ảnh, nội dung từ Apps Script; không cần sửa lại khi đổi nội dung.
3. Trong *Website → Chung*, ô **Địa chỉ website** điền `https://nhatgiang2004.github.io/QACODE/homestay.html` rồi Lưu. Nút "Xem website" và nút "Về trang chủ" trên trang đặt phòng sẽ dẫn về địa chỉ này.
4. Nút **Đăng nhập quản trị** ở cuối website mở trang quản lý trong **tab mới** (qua `hotel.html`), website vẫn giữ nguyên ở tab cũ.
- Khi sửa Code.gs, vào *Triển khai → Quản lý triển khai → sửa (bút chì) → Phiên bản mới* để giữ nguyên link `/exec`. Nếu tạo "Triển khai mới", link đổi và phải sửa lại APP_URL ở bước 1.
- Website mở lần sau hiện ngay bản đã lưu trong trình duyệt, rồi tự cập nhật giá mới nhất sau 1–2 giây.

**Website có gì**
- **Trang chủ:**
  - Ảnh bìa toàn màn hình đổi tự động; chưa có ảnh thì hiện nền xanh đại dương. Thanh tìm phòng nổi ngay dưới ảnh bìa, kèm các con số nổi bật (số phòng, sức chứa, số cơ sở, giờ nhận phòng).
  - Ô tìm phòng trống theo ngày và số khách, báo từng cơ sở còn chỗ hay không, kèm giá dự kiến.
  - Phần giới thiệu, thẻ các cơ sở, tiện nghi, dịch vụ, thư viện ảnh, cảm nhận khách, hỏi đáp, liên hệ và bản đồ.
- **Trang từng cơ sở:** ảnh, giới thiệu, tiện nghi, hạng phòng/các căn kèm giá, chính sách, bản đồ. Có khung kiểm tra phòng trống và nút Đặt phòng.
- **Trên điện thoại:** nút gọi, Zalo và thanh "Đặt phòng ngay" ở cuối màn hình.

**Quản trị nội dung:** menu **Website** (chỉ tài khoản quản lý).
- *Chung & liên hệ:* bật/tắt website, tên, khẩu hiệu, đoạn giới thiệu, thông báo đầu trang, màu chủ đạo, hotline, Zalo, Facebook, email, vị trí bản đồ, chọn mục hiển thị.
- *Ảnh bìa & thư viện:*
  - Bấm **Tải ảnh lên** để chọn nhiều ảnh cùng lúc; ảnh được tự thu nhỏ rồi lưu vào Google Drive, thư mục *Hường Đỗ – Ảnh website*, chia sẻ công khai để website hiển thị được.
  - Cũng có thể dán link ảnh có sẵn.
  - Có nút ‹ › để đổi thứ tự ảnh và ô ghi chú thích.
- *Nội dung cơ sở:* mô tả ngắn, giới thiệu chi tiết, tiện nghi, ảnh. Hạng phòng/căn để trống thì website tự tạo từ dữ liệu phòng; muốn đặt tên đẹp (ví dụ "Phòng Deluxe hướng biển") thì thêm ở đây.
- *Cảm nhận & hỏi đáp:* chỉ đăng nhận xét thật của khách. Mục hỏi đáp đã có sẵn các câu về giờ nhận/trả phòng, đặt cọc, hủy phòng, giấy tờ, phụ thu.
- Nhớ bấm **Lưu thay đổi website**. Website cập nhật trong vòng vài giây; giá và phòng trống luôn theo dữ liệu mới nhất.

**Lưu ý**
- Lần đầu tải ảnh, Google sẽ hỏi cấp quyền Google Drive. Nếu tài khoản Google Workspace của công ty chặn chia sẻ công khai, ảnh tải lên sẽ không hiện; khi đó hãy dán link ảnh từ nơi khác.
- Muốn dùng tên miền riêng (ví dụ huongdo.vn), trỏ tên miền vào GitHub Pages (Settings → Pages → Custom domain).
- Nếu Google hiện dòng cảnh báo "ứng dụng do người dùng khác tạo" ở đầu trang, đó là quy định của Google với web app tài khoản cá nhân, không ảnh hưởng hoạt động.

## Giao diện Sơ đồ phòng, Nhà hàng, Tổng quan (bản 20/11)

- **Sơ đồ phòng**: hàng thẻ số liệu ở đầu trang (Tất cả, Trống sạch, Khách sắp đến, Có khách, Trả phòng hôm nay, Cần dọn/kiểm tra, Bảo trì). Bấm một thẻ để làm nổi các phòng thuộc nhóm đó (các phòng khác mờ đi), bấm lại để bỏ lọc. Mỗi cơ sở có thanh % lấp đầy; mỗi tầng/căn ghi số phòng trống. Ô phòng có màu theo trạng thái, tên khách, ngày đến → đi và thanh tiến độ số đêm đã ở. Nút *Tra phòng trống* và *+ Đặt phòng* ở góc trên.
- **Nhà hàng → Bán hàng**: 5 thẻ số liệu (doanh thu hôm nay, đơn đang phục vụ, bàn có khách, món bếp đang làm, đặt bàn trước), tự cập nhật. Thẻ bàn trống viền nét đứt, bàn có khách nền xanh, đặt trước màu tím, khách gọi QR màu vàng.
- **Tổng quan**: thêm khung **Nhà hàng** (quản lý, lễ tân): doanh thu hôm nay, đơn đang phục vụ, doanh thu tháng (so với cùng kỳ tháng trước), trung bình mỗi đơn, biểu đồ 14 ngày, doanh thu từng cơ sở và 5 món bán chạy trong tháng.

## Sơ đồ phòng và thanh tài khoản

- Mỗi ô phòng có khách hiện **ngày đến → ngày đi và số đêm**, ví dụ "03/11 → 06/11 · 3 đêm". Ô căn nguyên căn cũng vậy.
- Phòng đang trống tối nay nhưng đã có khách đặt cho những ngày tới thì hiện dòng màu cam **"Đặt tiếp 07/11 → 09/11"**, để lễ tân không xếp nhầm khách ở dài ngày vào phòng đó.
- **Đổi mật khẩu** và **Đăng xuất** nằm ở góc trên cùng bên phải của mọi trang, cạnh tên người đang đăng nhập. Trên điện thoại chỉ hiện biểu tượng.
- Khi bấm **Đăng nhập**, chữ "Đang đăng nhập…" hiện ngay trên nút Đăng nhập. Nút hiện/ẩn mật khẩu giữ nguyên.

## Mở menu sang tab mới

Các mục trên thanh menu là link thật dạng `…/exec?trang=quan-tri&v=nha-hang`: **Ctrl + bấm**, bấm chuột giữa hoặc chuột phải → *Mở trong tab mới* đều mở đúng mục đó (nếu đã tích *Ghi nhớ đăng nhập* thì không phải đăng nhập lại). Bấm thường vẫn chuyển trong trang như cũ.

## Các tab

- **Sơ đồ phòng**, **Lịch phòng**: tab theo từng cơ sở (kèm số phòng trống). Khách sạn hiển thị tầng cao nhất ở trên.
- **Đặt phòng**: tab theo trạng thái (Đang hoạt động, Chờ xác nhận, Đã xác nhận, Đang ở, Đã trả phòng, Đã hủy, Tất cả).
- **Chi tiết đặt phòng**: tab Thu tiền / Dịch vụ / Khách lưu trú.
- **Cài đặt**: tab Cơ sở & phòng / Giá & phụ thu / Dịch vụ / Thanh toán / Chung & dữ liệu.
- Phần mềm nhớ tab đang mở trong phiên làm việc.

## In biên lai cho khách

- Biên lai tự mở ra ngay khi nhân viên **xác nhận đặt phòng** (kể cả khi xếp phòng cho yêu cầu online) và sau mỗi lần **ghi nhận thu tiền/đặt cọc**. Có thể in lại bất cứ lúc nào bằng nút **In biên lai** trong chi tiết đặt phòng.
- Biên lai gồm: tên đơn vị, cơ sở, địa chỉ cơ sở, điện thoại, mã số thuế; số biên lai (mã đặt phòng), ngày lập; thông tin khách; cơ sở, phòng/căn, ngày giờ nhận/trả, số đêm; tiền phòng và từng dịch vụ; các lần đã thu; tổng cộng, đã thanh toán, còn phải thanh toán; số tiền bằng chữ; mã QR thanh toán số còn lại; ghi chú chính sách; chỗ ký của khách và người lập (họ tên của tài khoản đang đăng nhập; trên trang in riêng và link gửi khách cũng hiện đúng người đã lập).
- Ba cách dùng: **In biên lai** (máy in nối với máy tính, hoặc chọn “Lưu dưới dạng PDF”), **Sao chép link gửi khách** để gửi qua Zalo/Messenger (khách mở link xem và tự lưu PDF), **Mở trang in riêng**.
- Cấu hình ở **Cài đặt → tab Chung & biên lai → Biên lai**: tên đơn vị, mã số thuế, hotline, email, website, người lập, tiêu đề, khổ giấy (A5, A4, máy in nhiệt 80mm), bật/tắt mã QR, ghi chú chính sách, lời cảm ơn. Tên thương hiệu, số điện thoại, giờ nhận/trả phòng lấy ở mục Thông tin chung; địa chỉ lấy theo từng cơ sở.

## Phân tích hoạt động

Mục **Phân tích** trên menu (dành cho Quản lý và Lễ tân). Chọn khoảng thời gian (7 ngày, 30 ngày, tháng này, tháng trước, 90 ngày, năm nay, 30 ngày tới hoặc tự chọn ngày) và tab cơ sở (Tất cả / từng cơ sở). Trang gồm:
- Chỉ số chính: công suất phòng, doanh thu phòng và dịch vụ, giá trung bình mỗi đêm phòng (ADR), doanh thu trên mỗi phòng sẵn có (RevPAR), lượt khách đến, số đêm lưu trú trung bình, số ngày đặt trước trung bình, tỷ lệ hủy.
- Công suất và lượt khách nhận phòng theo **thứ trong tuần**, bản đồ nhiệt cơ sở × thứ.
- Công suất theo từng ngày (rê chuột để xem chi tiết).
- Bảng so sánh các cơ sở; công suất theo căn (homestay) và theo tầng (khách sạn).
- Nguồn khách, số đêm lưu trú, thời gian đặt trước, các phòng được ở nhiều nhất và gợi ý kinh doanh.

Số liệu chỉ tính các đặt phòng đã xác nhận, đang ở và đã trả phòng (không tính yêu cầu chờ xác nhận và đặt phòng đã hủy).

## Ẩn/hiện cơ sở

**Cài đặt → Danh mục cơ sở**: mỗi cơ sở có 2 công tắc.
- **Hiện trong phần mềm**: tắt khi cơ sở tạm ngừng kinh doanh. Cơ sở bị ẩn không hiện ở tổng quan, sơ đồ, lịch, không nhận đặt phòng mới; dữ liệu cũ vẫn giữ.
- **Cho khách đặt online**: tắt để cơ sở không xuất hiện trên trang khách đặt, nhân viên vẫn quản lý bình thường.

## Đặt phòng online và xếp phòng

- Ô **Người lớn** tự điền theo số căn/phòng khách chọn, dựa trên sức chứa từng phòng (mặc định 2 người/phòng, đổi trong Cài đặt → Chính sách & OTA → Sức chứa phòng). Ví dụ 3 phòng khách sạn + 1 căn homestay (3 phòng) thì dự kiến 12 người lớn. Khách vẫn sửa được; nếu số người vượt sức chứa, trang báo để cơ sở phụ thu hoặc gợi ý thêm phòng.
- Trang khách đặt mở ra **chưa chọn cơ sở nào**; khách bấm vào cơ sở (bấm lại để bỏ chọn) hoặc nút “Chọn nơi ở”.
- Khách chọn ngày, rồi thêm một hoặc nhiều dòng: nơi ở, hình thức (nguyên căn/phòng lẻ với homestay) và **số lượng** căn/phòng. Ví dụ một đoàn đặt cùng lúc 3 phòng khách sạn + 1 căn homestay + 2 phòng lẻ homestay.
- Phần mềm **không gán phòng cụ thể** cho khách online, chỉ **giữ chỗ theo số lượng** để không nhận quá số phòng trống. Mỗi dòng thành một đặt phòng “Chưa xếp N phòng/căn”, các dòng cùng một lần gửi được gom chung một mã yêu cầu; khách đặt cọc một lần bằng QR theo mã yêu cầu.
- Nhân viên vào **Tổng quan → Chờ xác nhận**, bấm **Xác nhận** (hoặc **Xếp phòng & xác nhận** trong chi tiết), chọn đúng số căn/phòng còn trống rồi lưu. Căn/phòng đã có khách bị làm mờ, không chọn được; hai nhân viên cùng xếp vào một phòng thì người lưu sau được báo để chọn lại.
- Đặt phòng chưa xếp phòng thì chưa nhận phòng (check-in) được.
- Khi nhân viên đặt trực tiếp hoặc xếp phòng làm thiếu chỗ cho các yêu cầu online đang chờ, phần mềm hiện cảnh báo màu cam để liên hệ khách.
- Nút **Đổi phòng/căn** dùng để chuyển phòng cho khách đã xác nhận hoặc đang ở.

## Xử lý các tình huống nghiệp vụ

Phần này đối chiếu với bộ 94 tình huống. Mức phí và hạn chót được đặt trong **Cài đặt → Chính sách & OTA**. Nhân viên vẫn sửa được từng trường hợp; khi sửa phải ghi lý do và thao tác được lưu nhật ký.

**Trạng thái đặt phòng**

- Các trạng thái: Chờ xác nhận · **Giữ phòng** · Đã xác nhận · Đang ở · Đã trả phòng · Đã hủy · **Không đến (No-show)**.
- Nhãn tự động: *Chưa đủ cọc*, *Chờ xác minh CK*, *Trả thừa*, *Còn nợ*, *Hoàn tất* (đã trả phòng và quyết toán xong).
- **Giữ phòng chờ cọc** có hạn giữ. Mặc định là 24 giờ, đổi được trong Cài đặt. Quá hạn, phòng tự nhả cho khách khác và ghi nhật ký.

**Trạng thái buồng phòng**

- Phòng có 5 trạng thái buồng: Sạch, Chờ dọn, Đang dọn, Chờ kiểm tra, Bảo trì. Trạng thái "Đang có khách" lấy tự động từ lịch đặt phòng.
- Lịch đặt phòng và trạng thái buồng độc lập với nhau. Một phòng đang bẩn vẫn nhận đặt cho ngày khác.
- Bật **Không làm phiền** trong ô phòng khi khách yêu cầu.

**Khóa phòng theo ngày**

- Dùng khi sửa chữa hoặc bảo trì. Mở ô phòng hoặc căn trên Sơ đồ, chọn **Khóa phòng theo ngày**.
- Trong khoảng ngày khóa, không ai đặt được phòng đó, kể cả khách online và lịch OTA.
- Không khóa được nếu phòng đã có khách đặt trong khoảng đó. Trên Lịch phòng, ô khóa hiện sọc xám.

**Nhận phòng**

Khi bấm Nhận phòng, phần mềm kiểm tra và hỏi lại nếu:
- phòng chưa sạch;
- khách chưa có số giấy tờ;
- khách nước ngoài thiếu hộ chiếu hoặc ngày sinh;
- số khách vượt sức chứa;
- khách đến sớm hơn ngày đặt. Khi đó phần mềm dời ngày nhận về hôm nay và cộng tiền các đêm thêm, nếu phòng còn trống.

Có nút phụ thu nhanh: *Nhận sớm*, *Trả muộn*, *Thêm người*.

**Thu tiền**

- **Chờ xác minh**: khách báo đã chuyển khoản nhưng chưa thấy tiền về. Khoản này chưa tính vào "Đã thu" cho tới khi bấm *Đã nhận tiền*.
- **Hoàn tiền**: lễ tân lập phiếu, quản lý duyệt. Bắt buộc ghi lý do và tài khoản nhận.
- **Hủy phiếu** khi nhập sai. Phiếu không bị xóa mà chuyển sang trạng thái "Đã hủy" và vẫn lưu lịch sử.
  - Lễ tân chỉ hủy được phiếu do mình lập trong ngày.
  - Phiếu khác cần quản lý hủy.
- **Đơn đã có phiếu thu không xóa được**, chỉ hủy được. Xóa đơn tạo nhầm phải ghi lý do.

**Hủy và No-show**

- Phí hủy tính tự động:
  - Hủy trước N ngày thì miễn phí.
  - Hủy sát ngày thì thu % tiền phòng.
  - No-show thu N đêm đầu.
- Màn hình hiện số khách đã trả, phí, số tiền cần hoàn, và lập phiếu hoàn nếu có.
- Đơn OTA có thêm nhắc đối chiếu điều kiện hủy trên OTA.

**Gia hạn**

- Nếu phòng hiện tại còn trống, phần mềm gia hạn và cộng tiền các đêm thêm.
- Nếu phòng đã có khách kế tiếp, phần mềm **không tự gia hạn và không đụng đơn của khách sau**. Thay vào đó, phần mềm gợi ý phòng thay thế; chọn phòng sẽ tạo một đặt phòng nối tiếp cùng nhóm.

**Đổi phòng**

- Với khách đang ở: các đêm trước ngày đổi vẫn tính theo phòng cũ.
- Phần mềm tự tính chênh lệch giá cho các đêm còn lại và ghi vào mục *Phụ thu*. Số tiền sửa được.
- Phòng cũ chuyển sang Chờ dọn. Lịch sử đổi phòng được lưu.

**Trả phòng**

- Phòng chuyển sang **Chờ kiểm tra** để buồng phòng kiểm minibar và tài sản trước khi dọn. Tắt được trong Cài đặt.
- Khách trả sớm thì chọn *tính lại tiền phòng theo số đêm thực ở*.
- Khách còn nợ hiện ở mục Công nợ.

**Đoàn**

- Dùng **Tách phòng** để tách một số phòng ra đặt phòng riêng: nhận phòng từng nhóm, thành viên thanh toán riêng, hoặc một phần đoàn đổi ngày.
- **Bảng kê đoàn** in tổng tiền của cả đoàn, kèm mã QR thanh toán phần còn lại.

**Giảm giá**

- Bắt buộc ghi lý do. Phần mềm lưu người duyệt.
- Lễ tân giảm tối đa 10%, đổi mức này trong Cài đặt. Mức cao hơn phải là tài khoản quản lý.

**Hóa đơn, nguồn khách, OTA**

- Thông tin xuất hóa đơn nhập trong form đặt phòng và được in trên biên lai.
- Nguồn khách có thêm Zalo, Facebook, Traveloka.
- Đơn OTA chọn được *OTA thu trước* hoặc *Khách trả tại cơ sở*. Hoa hồng tự tính theo % đặt trong Cài đặt.
- Báo cáo có mục **Đối soát**: giảm giá, hoa hồng, doanh thu thuần, OTA còn phải trả, phí hủy, tiền đã hoàn, khoản chờ xác minh.

**Mục Sự cố & yêu cầu**

- Các loại: kỹ thuật, dọn phòng, minibar, khiếu nại, hư hỏng tài sản, mất thẻ, đồ thất lạc, mất tài sản, an ninh, y tế, mất điện/nước/Internet.
- Phí bồi thường hoặc minibar được cộng thẳng vào hóa đơn của khách đang ở phòng đó, hoặc khách vừa trả phòng trong vòng 2 ngày.
- Buồng phòng dùng được mục này trên điện thoại.

**Tổng quan → Cần xử lý**

Bảng tự liệt kê:
- trùng phòng;
- giữ phòng sắp hết hạn hoặc đã hết hạn;
- khách quá ngày chưa đến;
- quá hạn trả phòng;
- phiếu chờ xác minh hoặc chờ duyệt;
- khách trả thừa;
- chưa đủ cọc;
- khách đến nhưng phòng chưa sạch;
- lỗi hoặc chậm đồng bộ OTA;
- sự cố khẩn.

**Tra phòng trống**

Nút *Tra phòng trống* ở Tổng quan cho biết căn/phòng còn trống theo khoảng ngày. Kết quả đã tính các đơn giữ phòng, yêu cầu online và lịch khóa phòng. Bấm vào một phòng để đặt luôn.

**Chống lưu lặp**

Nếu mạng chập chờn hoặc bấm Lưu hai lần, cùng một yêu cầu chỉ được ghi một lần. Mọi thao tác ghi đều đi qua khóa giao dịch (LockService), nên hai nhân viên không thể cùng đặt một phòng.

**Lịch sử từng đơn**

Tab **Lịch sử** trong chi tiết đặt phòng ghi lại ai làm gì, lúc nào: sửa ngày, sửa giá, thu/hoàn tiền, đổi phòng… Dùng tab này để đối chiếu khi khách khiếu nại hoặc tranh chấp tiền cọc.

**Trang khách đặt**

Khi cơ sở khách chọn đã kín, trang gợi ý các cơ sở khác còn chỗ trong cùng khoảng ngày.

**Chưa hỗ trợ:** thuê theo giờ. Dữ liệu hiện tính theo đêm; nếu cần, đây sẽ là một bản nâng cấp riêng.

Khi cập nhật lên bản này, không cần chạy lại `caiDatLanDau`. Ở lần dùng đầu tiên, phần mềm tự thêm các cột mới vào trang tính *Đặt phòng*, *Thu tiền*, *Phòng*, và tự tạo 3 trang tính mới: **Khóa phòng**, **Yêu cầu & sự cố**, **Lịch sử đổi phòng**. Dữ liệu cũ được giữ nguyên; các phiếu thu cũ được coi là hợp lệ.

## Sửa cơ sở, căn, phòng trực tiếp trên Google Sheets

Có thể sửa trực tiếp trong file Google Sheets:
- Trang tính **Phòng**: thêm dòng để thêm phòng; đặt cột “Đang dùng” = 0 để ẩn phòng. **Không đổi “Mã phòng”** của phòng đã có đặt phòng.
- Trang tính **Căn**, **Cơ sở**: tương tự. Loại thuê: `whole` = chỉ nguyên căn, `mixed` = nguyên căn hoặc phòng lẻ, `room` = theo phòng.
- Không đổi tên các tiêu đề ở dòng 1. Có thể đổi thứ tự cột.
- Không nên sửa tay trang tính **Đặt phòng** khi đang có người dùng phần mềm; hãy sửa trong phần mềm để tránh trùng phòng.

## Nhà hàng (gọi món, bếp, thanh toán, QR)

Mỗi cơ sở (FLC, Homestay, Khách sạn) có một nhà hàng riêng: bàn, thực đơn, đơn hàng và báo cáo riêng. Menu **Nhà hàng** và **Màn hình bếp** nằm ở thanh bên trái.

**Cài đặt lần đầu**
1. Thêm file HTML mới tên **Menu** trong Apps Script, dán nội dung `Menu.html` (trang khách gọi món qua QR). Thay `Code.gs`, `App.html`, `Css.html`, rồi *Triển khai → Quản lý triển khai → Phiên bản mới*.
2. Đăng nhập quản lý → **Nhà hàng** → chọn cơ sở → bấm **Tạo nhanh 8 bàn và thực đơn mẫu** (hoặc tự khai báo).
3. **Thiết lập → Thực đơn**: sửa tên, giá, nhóm món, đơn vị; ảnh món dán link bất kỳ (kể cả link chia sẻ Google Drive) hoặc bấm ô ảnh để tải lên; “Nơi làm” chọn **Bar** cho đồ uống. Bấm *Lưu thực đơn*.
4. **Thiết lập → Bàn**: tên bàn, khu vực (Trong nhà, Sân vườn…), số ghế. Có nút thêm nhanh nhiều bàn.
5. **Thiết lập → Cấu hình chung**: bật/tắt nhà hàng từng cơ sở, tên in trên biên lai, VAT và phụ thu mặc định, khổ giấy (80mm/A5), wifi, lời chào, tự in phiếu bếp, gọi món qua QR.
   - **Logo công ty**: lấy từ **Cài đặt → Chung & biên lai → Biên lai → Logo công ty** (tải ảnh lên hoặc dán link, kể cả link Google Drive). Một logo dùng chung cho biên lai đặt phòng và biên lai tiền ăn; để trống thì dùng biểu tượng trang. Nên dùng logo nền trắng, máy in nhiệt in đen trắng.
   - **Font chữ trên biên lai**: Be Vietnam Pro, Roboto, Noto Serif, Lora, Roboto Mono (kiểu máy tính tiền) hoặc Arial. Phiếu bếp dùng cùng font. Có dòng xem trước và nút *In thử biên lai*.
6. **Nhân viên**: thêm tài khoản vai trò **Nhà hàng (thu ngân, phục vụ)** và **Bếp / quầy bar**. Hai vai trò này chỉ thấy phần nhà hàng, không xem được đặt phòng.

**Bán hàng**
- **Màu trạng thái bàn** (có chú thích ngay trên danh sách bàn, dùng chung cho dạng Lưới và Sơ đồ):
  - *Bàn trống*: viền nét đứt, nhãn "Trống" màu xám.
  - *Có khách, chưa gọi món*: nền xanh đậm nhạt.
  - *QR chờ xác nhận*: nhãn vàng có biểu tượng mã QR, thẻ nhấp nháy.
  - *Bếp đang làm*: viền và nhãn **cam** có biểu tượng nồi bốc hơi, ghi số món bếp còn đang làm.
  - *Đã ra đủ món*: thẻ viền **xanh lá đậm**, nhãn xanh lá đặc có dấu ✓. Trong 5 phút đầu sau khi bếp bấm xong món cuối, nhãn ghi **"Vừa ra đủ món"** và nhấp nháy để phục vụ chú ý mang món ra / chuẩn bị thanh toán. Trên Sơ đồ, bàn đã ra đủ có nền xanh lá và huy hiệu ✓ ở góc, bàn bếp đang làm có huy hiệu nồi màu cam.
- Sơ đồ bàn: xanh lá là bàn trống, xanh đậm là bàn có khách (hiện tiền, số món, thời gian ngồi), vàng nhấp nháy là khách vừa gọi qua QR. Lọc theo khu vực. Nút **+ Mang về**, **+ Tại phòng** (chọn phòng khách đang ở).
- Bấm bàn → bấm món để thêm vào đơn (tìm món không cần gõ dấu), chỉnh số lượng, ghi chú cho bếp → **Gửi bếp**. Mỗi lần gửi là một “lần gọi”, tự in phiếu bếp (tắt bằng ô *In phiếu bếp*).
- Bấm vào món đã gửi để sửa số lượng, giảm giá món, ghi chú hoặc **hủy món** (bắt buộc ghi lý do; món bếp đã làm xong chỉ quản lý mới hủy được).
- **Giảm giá · phụ thu · VAT**: theo % hoặc số tiền. Nhân viên giảm tối đa theo mức “Giảm giá tối đa” trong Cài đặt → Chính sách.
- **Chuyển bàn**, **Gộp đơn** (gộp nhiều bàn vào một hóa đơn), **In tạm tính** (có mã VietQR đúng số tiền), **In lại phiếu bếp**, **Lịch sử** (ai thêm, sửa, hủy gì, lúc nào), **Hủy đơn**.
- **Thanh toán**: Tiền mặt (nhập tiền khách đưa, tự tính tiền thừa), Chuyển khoản (hiện mã VietQR đúng số tiền và mã đơn), Thẻ, hoặc **Ghi vào phòng**: tiền đơn được cộng vào mục Dịch vụ của đặt phòng (nhóm “Nhà hàng”), khách trả khi trả phòng. Chỉ ghi được vào phòng đang có khách ở. In **biên lai thanh toán** ngay sau khi thu (có logo, tên nhà hàng, món, tiền, hình thức thanh toán). Cuối biên lai có **1 mã QR thanh toán** của đơn (VietQR): quét bằng ứng dụng ngân hàng, số tiền và mã đơn điền sẵn (cần khai báo tài khoản ngân hàng trong Cài đặt). Muốn xem biên lai điện tử của đơn: Đơn hàng → bấm đơn → **Mở biên lai điện tử** (mở tab mới, có cùng mã QR thanh toán như biên lai in). Phiếu tạm tính in mã VietQR để khách chuyển khoản.
- Màn hình bán hàng tự cập nhật khoảng 12 giây/lần; có chuông và thông báo khi khách gọi qua QR.

**Đoàn khách ngồi nhiều bàn (ghép bàn, đặt bàn trước, tách hóa đơn)**
- **+ Đoàn · ghép bàn** (trên sơ đồ bàn): tích chọn các bàn trống đoàn ngồi, nhập tên đoàn, số khách, ghi chú → **Mở đơn chung**. Tất cả các bàn dùng chung một đơn: gọi món ở bàn nào cũng vào đơn đó, phiếu bếp ghi “Bàn 1 + Bàn 2 + Bàn 3”, khách quét QR ở bàn nào cũng gọi vào đơn chung.
- **Đặt bàn trước**: trong cửa sổ trên, tích *Đặt bàn trước*, chọn ngày giờ đến → **Giữ bàn**. Các bàn hiện màu tím “Đặt trước 18:30 · tên đoàn”, không ai mở bàn đó được. Khách đến thì bấm bàn để gọi món; khách không đến thì **Hủy đơn** (ghi lý do) để trả bàn.
- Trên sơ đồ: bàn chính hiện “Đoàn 3 bàn”, các bàn còn lại hiện “Ghép với Bàn 1”; bấm bàn nào cũng mở đơn chung.
- Trong đơn: **Ghép bàn** để thêm bàn trống khi đoàn đến thêm người, hoặc bỏ tích để trả bớt bàn (món vẫn giữ). **Chuyển bàn** đổi bàn chính. **Gộp đơn** dùng khi hai bàn đã có đơn riêng nay muốn tính chung; các bàn được giữ ghép với nhau.
- **Tách hóa đơn**: khi một phần đoàn muốn trả riêng. Chọn món và số lượng (có thể tách một phần, ví dụ 2 trong 4 đĩa), chọn hóa đơn mới thuộc bàn nào (một bàn trong đoàn, bàn trống, đơn đang mở khác, hoặc thanh toán riêng không bàn) → mỗi phần thanh toán và in biên lai riêng. Mọi thao tác ghép, tách, gộp đều ghi trong **Lịch sử** đơn.

**Màn hình bếp**: mở trên máy tính bảng ở bếp/quầy bar bằng tài khoản Bếp. Món mới tự hiện (8 giây/lần) kèm chuông, thẻ đổi màu vàng sau 15 phút và đỏ sau 25 phút. Lọc Bếp/Bar. Bấm từng món hoặc **Xong cả phiếu**; bấm nhầm thì **Làm lại**. Thu ngân thấy trạng thái “Bếp xong” trên đơn.

**Khách gọi món qua QR**
- **Thiết lập → Mã QR gọi món** → *Tạo mã QR các bàn* / *các phòng* → **In mã QR**, dán tại bàn và trong phòng.
- Khách quét bằng camera, xem thực đơn có ảnh, chọn món, ghi chú, gửi. Mặc định món hiện trên bàn với nhãn “QR mới”, nhân viên bấm **Xác nhận, gửi bếp** hoặc **Từ chối**. Muốn gửi thẳng xuống bếp: bật ở Cấu hình chung.
- Mỗi mã QR có chữ ký riêng, không đoán được mã bàn khác; mỗi bàn tối đa 12 lần gửi trong 10 phút.
- **Trang gọi món trên GitHub Pages (nên dùng)**: để khách không mở trang Apps Script (có dòng “Ứng dụng do người dùng Google Apps Script tạo” và nút “Báo cáo sai phạm”), vào **Nhà hàng → Thiết lập → Mã QR gọi món**:
  1. Bấm **Tải file goimon.html** (file đã điền sẵn link ứng dụng chính thức).
  2. Tải file lên kho GitHub `nhatgiang2004/QACODE` (cùng chỗ `homestay.html`, dùng chung thư mục `icon/`).
  3. Dán địa chỉ `https://nhatgiang2004.github.io/QACODE/HOTEL/goimon.html` (nếu để file trong thư mục `HOTEL`) hoặc `https://nhatgiang2004.github.io/QACODE/goimon.html` (nếu để ở thư mục gốc) vào ô **Địa chỉ trang gọi món** → **Lưu** → **Tạo mã QR** và **in lại** mã dán bàn/phòng.
  - Trang trên GitHub lấy thực đơn và gửi món qua `…/exec?api=menu` và `?api=order`; mã kiểm tra từng bàn vẫn giữ nguyên.
  - Khi đổi *Link ứng dụng chính thức* (tạo triển khai mới) phải tải lại `goimon.html` và đưa lên GitHub; mã QR in trên bàn không phải in lại.

**Đơn hàng & báo cáo**
- **Đơn hàng**: tìm theo ngày, trạng thái, mã đơn, bàn, phòng, tên khách; xem chi tiết, in lại hóa đơn, xem lịch sử. Quản lý có nút **Mở lại đơn** đã thanh toán (đơn ghi phòng sẽ được gỡ khỏi hóa đơn phòng, nếu khách chưa trả phòng). **Xuất Excel** (file CSV mở bằng Excel).
- **Báo cáo**: hôm nay, hôm qua, 7 ngày, tháng này hoặc tùy chọn: doanh thu, số đơn, trung bình/đơn, giảm giá, phụ thu, VAT, món và đơn bị hủy, biểu đồ theo ngày và theo giờ, theo hình thức thanh toán, món bán chạy. Xuất Excel hoặc in.
- **Thiết lập → Lịch sử sửa đơn**: 400 thao tác gần nhất của cơ sở.

**Dữ liệu trên Google Sheets**: các trang `NH - Bàn`, `NH - Thực đơn`, `NH - Đơn`, `NH - Món đã gọi`, `NH - Lịch sử đơn` (tự tạo khi dùng lần đầu).

### Sơ đồ bàn theo ý muốn
- Vào **Nhà hàng → Thiết lập → Sơ đồ bàn**. Mỗi khu vực (Trong nhà, Sân vườn…) là một sơ đồ riêng. Chọn khu ở hàng nút phía trên.
- **Thanh biểu tượng** hiện sẵn mọi loại. Bấm một lần là thêm vào chỗ trống của khu đang chọn:
  - *Thêm bàn*: bàn vuông, bàn tròn, bàn dài. Tên bàn tự đánh số tiếp.
  - *Thêm vật dụng*: quầy thu ngân, quầy bar, lối vào, WC, bếp, sân khấu, tivi/màn chiếu, cây xanh, cầu thang, hồ bơi, kho, khu vực khác.
- Kéo để di chuyển. Kéo góc dưới phải để đổi kích thước.
- **Xoay bàn hoặc vật dụng theo mọi hướng:**
  - Kéo **chấm tròn** phía trên bàn/vật dụng đang chọn để xoay. Mỗi nấc 15°; giữ phím **Shift** để xoay tự do từng độ.
  - Hoặc bấm vào bàn/vật dụng, dùng mục **Xoay** ở khung bên phải: nút ↺ 90°, ↺ 15°, ↻ 15°, ↻ 90°, thanh trượt, hoặc 8 nút hướng (0°, 45°, 90° … 315°).
  - Biểu tượng xoay theo hướng đã chọn (ví dụ cửa ra vào quay về phía đường), còn chữ tên bàn luôn đứng thẳng cho dễ đọc.
  - **Tự xếp lại khu này** đưa các bàn về hướng 0°.
- Bấm vào một bàn để sửa tên, số ghế, hình bàn, cỡ (S/M/L/XL), chuyển khu hoặc **Xóa bàn này**. Bàn đã có đơn cũ thì được ẩn đi để giữ lịch sử.
- Bấm vào một vật dụng để đổi tên hoặc chọn biểu tượng khác.
- Khung chỉnh bên phải tự cuộn khi màn hình thấp (laptop), nên các mục Xoay, Chuyển khu, Xóa luôn kéo xuống được.
- Bấm **Tự xếp lại khu này** để xếp bàn thẳng hàng. Xong bấm **Lưu sơ đồ bàn**.
- Ở màn **Bán hàng**, nút **Lưới / Sơ đồ** chuyển giữa dạng ô và dạng sơ đồ thật. Lựa chọn được nhớ trên máy.

### Giỏ món (màn bán hàng)
- Icon **giỏ hàng** nằm cạnh ô tìm món, có số món chưa gửi bếp. Bấm icon để nhảy tới giỏ, hữu ích trên điện thoại.
- Khung **Giỏ món · chưa gửi bếp** hiện số món và tổng tiền. Ở đó tăng/giảm số lượng, thêm ghi chú, rồi bấm **Gửi bếp**.

### Thông báo và cảnh báo gọi món
- **Khách gọi món qua QR:**
  - Trên trang gọi món, icon **giỏ hàng** nằm ở góc trên và trước chữ **Giỏ món** (thanh dưới cùng, khung xem món, dòng "Giỏ món · xem n món đã gọi"). Khách bấm **Gửi món**; sau khi gửi, khung **Giỏ món** hiện danh sách món đã gọi và trạng thái từng món (Chờ nhân viên xác nhận / Bếp đang làm / Đã xong).
  - Trong khoảng 10 giây, mọi tài khoản Quản lý, Lễ tân, Nhà hàng đang mở phần mềm (ở bất kỳ trang nào) nhận được:
    - dải **cảnh báo màu cam** ở đầu màn hình: bàn/phòng, cơ sở, số món và tên món, nút **Xem ngay**. Dải này **không tự tắt** cho tới khi bấm Xem ngay hoặc ×;
    - chuông kêu 3 tiếng, điện thoại rung;
    - số món chờ trên biểu tượng **chuông** ở thanh trên cùng.
  - Nếu món QR vẫn chưa được xác nhận, cứ khoảng 45 giây phần mềm **nhắc lại** (chuông + rung, hiện lại dải cảnh báo) cho tới khi nhân viên xác nhận hoặc từ chối.
  - Bấm **Xem ngay** để mở đơn, kiểm tra rồi **Xác nhận, gửi bếp**.
  - Nếu đã bật *gửi thẳng xuống bếp* (Cấu hình chung), quản lý vẫn nhận cảnh báo "đã tự động gửi bếp" để nắm thông tin.
- **Màn hình bếp** (sau khi quản lý bấm *Xác nhận, gửi bếp*):
  - Trong vòng khoảng 8 giây, màn hình bếp hiện **dải cảnh báo** "Bếp có n món mới · Bàn …" kèm giờ gửi, chuông kêu 3 lần, máy rung. Phiếu mới có viền sáng.
  - Dải cảnh báo luôn nằm trên cùng (kể cả khi cuộn) và **không tự tắt**; món mới đến thêm được cộng dồn vào. Nếu bếp chưa bấm **Đã xem**, cứ khoảng 45 giây chuông nhắc lại.
  - Trên thanh menu, mục **Màn hình bếp** hiện số món đang chờ làm; khi có món mới mà người dùng đang ở trang khác, số này chuyển **màu đỏ nhấp nháy** cho tới khi mở Màn hình bếp. Mục **Nhà hàng** hiện số món QR đang chờ xác nhận.
  - Tài khoản Bếp đang ở trang khác cũng nhận dải cảnh báo "Bếp: có món mới".
- **Bàn đã ra đủ món:** khi bếp làm xong mọi món của bàn, ô bàn chuyển **nền xanh lá đậm, chữ trắng, dấu ✓ tròn ở góc** (vừa xong thì dấu ✓ nhấp nháy khoảng 5 phút), khác hẳn bàn đang phục vụ (nền nhạt) và bàn bếp đang làm (viền cam). Trên dạng Sơ đồ, bàn cũng tô xanh đậm và ghi "Đã ra đủ".
- **Mở nhiều tab cùng lúc:** khi một tab đã xử lý (bấm *Xem ngay*, *Xác nhận, gửi bếp*, *Từ chối*, đóng cảnh báo ×, hay bếp bấm *Đã xem* / *Xong*), các tab khác trên cùng máy, cùng trình duyệt **ẩn ngay** cảnh báo và nút xác nhận của đơn đó, rồi tự tải lại thông tin mới. Máy khác sẽ cập nhật ở lần kiểm tra kế tiếp (khoảng 10 giây). Nếu vẫn lỡ bấm xác nhận lần hai, phần mềm báo "đã được xác nhận ở tab/máy khác" và không gửi bếp trùng.
- **Bật hoặc tắt chuông:** bấm chuông → ô **Chuông báo**.
- Trình duyệt chỉ cho phát âm thanh sau khi đã chạm hoặc bấm vào trang ít nhất một lần.
- Khi tab phần mềm đang ẩn (xem tab khác), trình duyệt kiểm tra chậm hơn (khoảng 30 giây – 1 phút). Nên để một tab Nhà hàng hoặc Màn hình bếp luôn mở trên máy quầy.
- **Thông báo hệ thống** (hiện cả khi đang ở tab khác): bấm **Bật thông báo trên máy** trong chuông. Trong Apps Script, trình duyệt thường chặn loại thông báo này vì trang chạy trong khung của Google; khi đó vẫn còn dải cảnh báo, chuông và rung.

## Sao lưu

- Mỗi ngày lúc 2 giờ sáng, phần mềm tự tạo một bản sao file Sheets vào thư mục **“Hường Đỗ – Sao lưu”** trên Google Drive, giữ 30 bản gần nhất.
- Google Sheets còn có lịch sử phiên bản: **Tệp → Nhật ký phiên bản**.

## Đăng nhập

- Màn hình đăng nhập: biểu tượng tài khoản, tiêu đề **Đăng nhập hệ thống**, ô **Tài khoản** và **Mật khẩu** có biểu tượng, nút **ĐĂNG NHẬP** màu xanh, link **Trang đặt phòng cho khách** và số phiên bản ở cuối.
- Khung **Tạo biểu tượng ứng dụng trên điện thoại** ngay dưới nút đăng nhập hướng dẫn thêm biểu tượng ra màn hình chính (Android · Chrome: nút ⋮ → *Thêm vào màn hình chính*; iPhone · Safari: nút *Chia sẻ* → *Thêm vào MH chính*). Trên điện thoại khung tự mở và làm nổi đúng loại máy; trên máy tính khung thu gọn. Bấm **Đã hiểu, ẩn hướng dẫn** để thu gọn lần sau; khi đã mở từ biểu tượng trên màn hình chính thì khung không hiện.
- Ô **Ghi nhớ đăng nhập trên thiết bị này** (mặc định bật): giữ đăng nhập 30 ngày, mở lại trình duyệt không phải đăng nhập lại. Bỏ chọn khi dùng máy chung; khi đó đăng nhập mất khi đóng trình duyệt hoặc sau 6 giờ không thao tác.
- Biểu tượng con mắt trong ô mật khẩu để hiện/ẩn mật khẩu đang gõ.
- Đổi mật khẩu hoặc khóa một nhân viên sẽ đăng xuất người đó trên mọi thiết bị. Muốn đổi số ngày ghi nhớ, sửa `REMEMBER_DAYS` ở đầu file `Code`.

## Quên mật khẩu admin

Trong Apps Script, mở `Code.gs`, tìm hàm `datLaiMatKhauAdmin`, sửa `MAT_KHAU_MOI` nếu muốn, chọn hàm đó trên thanh công cụ rồi bấm **Chạy**.

## Tăng tốc ghi và tải dữ liệu

Từ bản này phần mềm chạy nhanh hơn nhờ 4 thay đổi:
- **Đệm dữ liệu.** Mỗi lần mở trang hoặc thao tác, phần mềm đọc dữ liệu từ bộ nhớ đệm của Google (CacheService) thay vì đọc lại cả trang tính *Đặt phòng*, *Thu tiền*… Trước đây một lần nhận phòng phải đọc khoảng 30 trang tính; bây giờ chỉ đọc 1–2 dòng để đối chiếu.
- **Ghi gộp.** Mọi thay đổi trong một thao tác được ghi xuống Sheets một lần ở cuối. Nhật ký chỉ nối thêm dòng, không đọc lại cả trang nhật ký.
- **Hiển thị ngay.** Sau khi bấm Nhận phòng, Trả phòng, Thu tiền…, màn hình hiện kết quả ngay từ phản hồi của máy chủ. Danh sách và sơ đồ tự làm mới ở nền. Biên lai được gửi kèm, không phải tải lần nữa.
- **Làm mới nhẹ.** Tự cập nhật mỗi phút chỉ tải đặt phòng và trạng thái buồng, không tải lại toàn bộ cài đặt.

**An toàn dữ liệu**
- Trước khi ghi, phần mềm so lại đúng các dòng sắp ghi với Google Sheets. Nếu có người vừa sửa tay, sắp xếp, hoặc thêm/xóa dòng, phần mềm tự đọc lại và làm lại thao tác, nên không ghi đè nhầm và không đặt trùng phòng.
- Bộ nhớ đệm tự hết hạn sau 20 phút. Khi bạn sửa ô trực tiếp trên Google Sheets, bộ nhớ đệm của trang đó bị xóa ngay qua hàm `onEdit` có sẵn.

**Việc cần làm một lần sau khi cập nhật:** trong Apps Script chọn hàm **`caiTangToc`** rồi bấm **Chạy** (cấp quyền nếu được hỏi). Hàm này bật theo dõi việc thêm/xóa dòng hoặc sắp xếp trên Sheets. Cài mới từ đầu bằng `caiDatLanDau` thì đã tự có.

Lần mở đầu tiên sau 20 phút không ai dùng vẫn chậm như cũ một chút, vì phải đọc lại từ Sheets; các lần sau sẽ nhanh.

## Giới hạn của bản Apps Script

- Mỗi thao tác mất khoảng 1–3 giây (Google xử lý), chậm hơn bản cài trên máy chủ.
- Phù hợp quy mô hiện tại (46 phòng, vài chục nghìn đặt phòng). Nếu file Sheets quá lớn sau vài năm, có thể chuyển các năm cũ sang file khác.
- Trên cùng trang web có dòng chữ nhỏ của Google “Ứng dụng này do người dùng Google Apps Script tạo”. Đây là quy định của Google, không tắt được. Muốn trang khách đặt không có dòng này, có thể nhúng vào Google Sites hoặc website riêng.
- Tài khoản Google thường có hạn mức: tổng thời gian chạy tự động (trigger) 90 phút/ngày, tải link ngoài 20.000 lần/ngày – dư cho nhu cầu hiện tại.
- Đăng nhập giữ được 6 giờ không thao tác, sau đó cần đăng nhập lại.
