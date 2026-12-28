# Iris Garden 3D

Trang xem 3D căn hộ, phương án A2+, chỉ xem, không chỉnh sửa. Có xem từ trên xuống, đi trong nhà, tham quan tự động, sáng/tối, bật tắt đèn và sơ đồ điện.

## Đưa lên GitHub Pages

1. Tạo repository mới, tải toàn bộ file và thư mục `vendor` này lên nhánh `main`.
2. Vào Settings > Pages. Ở mục Source chọn Deploy from a branch, chọn `main` và `/ (root)`, rồi bấm Save.
3. Chờ vài phút, trang có tại `https://<tên tài khoản>.github.io/<tên repository>/`.

## Cập nhật

- `plans.js`: đồ đạc và tường đã dời (đơn vị mm).
- `data.js`: tường, cửa, phòng. `build.js`: hình khối đồ đạc. `viewer.js`: phần hiển thị.
- `electric.js`: đèn, ổ cắm, ánh sáng ngày và đêm. Ánh sáng chỉ để hình dung, không phải tính toán chiếu sáng.
- `notes.js`: ghi chú tường đã đổi (nội dung nằm ở `NOTES` trong `data.js`).
- `palettes.js`: bộ phối màu.
- `tour.js`: các điểm dừng và lối đi của phần tham quan (sửa `STOPS` để đổi góc nhìn).
- Chiều cao trần 2,7 m, cao cửa và bậu cửa sổ là giả định, vì bản vẽ không ghi.

Xem thử trên máy: chạy `python3 -m http.server` trong thư mục rồi mở `http://localhost:8000`. Mở trực tiếp `index.html` sẽ không chạy.

Dùng three.js 0.160.0 (giấy phép MIT, xem `vendor/LICENSE`).
