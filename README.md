# Iris Garden 3D

Trang xem 3D căn hộ, chỉ xem, không chỉnh sửa. Có ba mặt bằng: gốc không đồ, ban đầu có đồ, phương án A2+.

## Đưa lên GitHub Pages

1. Tạo repository mới, tải toàn bộ file và thư mục `vendor` này lên nhánh `main`.
2. Vào Settings > Pages. Ở mục Source chọn Deploy from a branch, chọn `main` và `/ (root)`, rồi bấm Save.
3. Chờ vài phút, trang có tại `https://<tên tài khoản>.github.io/<tên repository>/`.

Mở thẳng một mặt bằng bằng cách thêm `#trong`, `#ban-dau` hoặc `#a2` vào cuối địa chỉ.

## Cập nhật

- `plans.js`: đồ đạc và tường đã dời của từng mặt bằng (đơn vị mm).
- `data.js`: tường, cửa, phòng. `build.js`: hình khối đồ đạc. `viewer.js`: phần hiển thị.
- `electric.js`: đèn, ổ cắm, ánh sáng ngày và đêm. Ánh sáng chỉ để hình dung, không phải tính toán chiếu sáng.
- `notes.js`: ghi chú tường đã đổi (nội dung nằm ở `NOTES` trong `data.js`).
- `palettes.js`: ba bộ phối màu của phương án A2+.
- Chiều cao trần 2,7 m, cao cửa và bậu cửa sổ là giả định, vì bản vẽ không ghi.

Xem thử trên máy: chạy `python3 -m http.server` trong thư mục rồi mở `http://localhost:8000`. Mở trực tiếp `index.html` sẽ không chạy.

Dùng three.js 0.160.0 (giấy phép MIT, xem `vendor/LICENSE`).
