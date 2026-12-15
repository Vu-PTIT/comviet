# Mâm Cơm Việt

Game bày mâm 3D bằng React, TypeScript, Three.js và React Three Fiber. Axum phục vụ bản build cùng API từ một địa chỉ. SQLite lưu mâm theo phiên ẩn danh.

## Chạy tại máy

Dùng Node.js 22.12 trở lên, npm, Rust stable hỗ trợ edition 2024 và bộ công cụ biên dịch C cho SQLite. Trên Windows dùng PowerShell, bắt đầu ở thư mục gốc của dự án.

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd run build
Set-Location ../backend
cargo run --locked
```

Mở [Mâm Cơm Việt](http://127.0.0.1:3000/). Những lần chạy sau chỉ cần dùng `cargo run --locked` trong `backend` nếu giao diện đã được build. Để sửa giao diện và xem thay đổi ngay, mở thêm terminal trong `frontend`, chạy `npm.cmd run dev` rồi dùng địa chỉ do Vite in ra.

- API đọc `backend/migrations` và `backend/seeds` lúc khởi động. Máy chủ mặc định dùng `127.0.0.1:3000` và `backend/comviet.db`. Có thể cấu hình bằng `BIND_ADDR` và `DATABASE_URL`.
- Dùng cùng địa chỉ và trình duyệt để mở lại Sổ cơm nhà. Cookie xác định phiên. IndexedDB lưu bản nháp, hàng đợi đồng bộ và ảnh nhỏ. Nếu mất kết nối khi game đang mở, tiếp tục bày mâm và tải ảnh. Khi API trở lại, game thử đồng bộ các thay đổi.
- Mô hình 40 món được dựng bằng mã trong `frontend/src/game/models`. Ảnh thẻ WebP được tạo từ cùng các mô hình bằng `npm.cmd run thumbnails` trong `frontend`. Chạy lại lệnh này khi sửa mô hình rồi build lại. Âm thanh dùng Web Audio. Fontsource đóng gói Be Vietnam Pro và Lora, giấy phép nằm trong `frontend/public/assets/fonts`.

## Chơi

1. Chọn thẻ món rồi chạm vào mâm. Chọn lại thẻ để bỏ chọn. Hoặc mở **Mâm gợi ý** để đổi mâm nhôm, mâm tre và thử chín bữa cơm có sẵn.
2. Kéo đĩa để dời. Chạm đĩa để xoay, đổi cỡ hoặc cất đi. Chọn **Thêm chút** rồi vuốt trên món để thêm hành, ớt hay mỡ hành.
3. Chọn **Gắp mời**, chạm món và chọn bát cơm. Mở **Mời cả nhà!** để đặt tên bữa ăn, viết lời nhắn, lưu vào sổ, tải hoặc chia sẻ ảnh.
4. Chọn **Bày lại** trong **Sổ cơm nhà** để chỉnh một bản sao. Dấu cộng mở lựa chọn cất mâm đang dọn và bắt đầu mâm mới.

## Kiểm tra

Chạy `cargo test --locked` trong `backend`. Bốn bài thử bao gồm danh mục, cách ly phiên, xung đột phiên bản, từ chối dữ liệu lỗi, lưu qua lần khởi động lại và gửi trùng.

Khi bản build đang chạy ở cổng 3000, mở PowerShell trong `frontend`. Dùng Chromium do Playwright cài hoặc đặt biến môi trường `CHROMIUM` trỏ tới tệp thực thi. Đổi `BASE_URL` nếu dùng cổng khác.

```powershell
npx.cmd playwright install chromium
npm.cmd test
node tests/catalog.mjs
node tests/perf.mjs
```

| Lệnh | Phạm vi |
| --- | --- |
| `npm.cmd test` | Màn hình 1366 × 768 và cảm ứng mô phỏng 360 × 800, hai phần ăn cùng loại, gia vị, kéo, dời, xoay, đổi cỡ, hoàn tác, chín mâm, gắp mời, tải lại, mở sổ, xuất PNG và đồng bộ sau khi chặn API. Ghi lại ảnh mẫu trong `examples/`. |
| `node tests/catalog.mjs` | Dựng từng món, so sánh ảnh vùng đặt món, kiểm tra thẻ, điều kiện gắp, biến thể chay và chuyển giữa 2, 4, 6 chỗ. |
| `node tests/perf.mjs` | Tạo bản nháp sáu người, tám món, kéo đĩa giữa mâm trong 10 giây sau khi cảnh ổn định. In dung lượng tải, draw call và thống kê nhịp khung hình từ `requestAnimationFrame`. |

### Kết quả đo tại máy

Chromium headless 159 trên Windows, SwiftShader, khung nhìn 360 × 800, DPR 1. Khi kéo đĩa, game lưu tạm phần cảnh đứng yên vào một render target. Lượt đo trước tối ưu ghi nhận 130 lệnh vẽ, khoảng 20 FPS và p95 100 ms. Sau tối ưu còn 5 lệnh vẽ, khoảng 60 FPS và p95 16,7 ms. Dung lượng tải ghi nhận lúc vào cảnh khoảng 1,70 MB qua máy chủ cục bộ. Chỉ số này đo nhịp trình duyệt trong lúc kéo, không bao gồm lần dựng cảnh ban đầu. Tốc độ trên điện thoại thật và bảng chia sẻ gốc của từng hệ điều hành cần được kiểm tra riêng.

[Ảnh máy tính](examples/desktop.png) · [Ảnh điện thoại mô phỏng](examples/mobile.png) · [PNG từ game](examples/mam-com.png)
