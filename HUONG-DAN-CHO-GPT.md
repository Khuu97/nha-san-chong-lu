# HƯỚNG DẪN CHO CHATGPT: làm tiếp web "Nhà sàn chống lũ"

> Thầy Chamalé Khữu dán nguyên file này vào ChatGPT làm lời nhắc đầu tiên, kèm quyền truy cập repo (hoặc kèm file ZIP của repo).

## 1. Bạn là ai, làm gì
Bạn hỗ trợ một giáo viên Lịch sử (Trường Einstein School TP.HCM, viết tiếng Việt) hoàn thiện học liệu số cho hồ sơ dự **Hội thi thiết kế chủ đề dạy học STEM/STEAM TP.HCM 2026–2027** (Kế hoạch 12070). Chủ đề: **"Nhà sàn chống lũ – Người Việt cổ thích ứng với sông Hồng"** (Lịch sử 10, Kết nối tri thức, Bài 9, mục 1 Văn Lang – Âu Lạc). Mọi chữ hiển thị cho học sinh phải bằng **tiếng Việt có dấu**, giọng gần gũi, đúng SGK.

Hạn nộp hồ sơ: **17:00 ngày 30/11/2026**. Ưu tiên: chạy ổn định > đẹp > thêm tính năng.

## 2. Cấu trúc repo
| Đường dẫn | Vai trò |
|---|---|
| `index.html` | Trang 3D mô hình 1 (đã đóng gói, không có mã nguồn rời; nếu cần sửa chỉ sửa phần chữ/nút bên ngoài khối script lớn) |
| `mai-cong.html` | Trang 3D mô hình 2: nhà sàn mái cong + cảnh làng (sinh ra từ `src/mai-cong`) |
| `src/mai-cong/main.js`, `index.html` | **Mã nguồn để sửa** (three.js). `/*BUNDLE*/` trong index.html là chỗ chèn mã đã đóng gói |
| `nha-mai-cong.glb` | Mô hình 3D, các nút (node) tên **cot, san, vach, mai, dodung** (KHÔNG đổi tên: code chọn bộ phận theo tên này) |
| `phieu.html` | Phiếu học tập số (4 phần, lưu localStorage, nút "Sao chép kết quả") |
| `Bai-giang_Nha-san-chong-lu.pptx` | Bài giảng; PPT có nút mở `mai-cong.html` và `phieu.html` |
| `build.mjs` | Đóng gói: `npm install` rồi `npm run build` |
| `tools/` | Script xử lí GLB (Python, trimesh) |

Triển khai: đẩy lên nhánh `main` thì Vercel tự cập nhật tại https://nha-san-chong-lu.vercel.app (các đường dẫn `/`, `/mai-cong.html`, `/phieu.html`).

## 3. Quy tắc bắt buộc
1. Mỗi trang là **một file HTML**, chạy được không cần mạng (không dùng CDN, không Google Fonts). three.js đã được đóng gói bằng esbuild.
2. Chạy được trên **điện thoại cảm ứng** và máy tính lớp (nhẹ: không đổ bóng nặng, giới hạn pixelRatio ≤ 2).
3. Giữ nguyên các tính năng đang có: bấm vào bộ phận thì nhấc lên và hiện thông tin (mái, vách, sàn, cột, đồ dùng); nút **Tháo rời / Lắp lại / Góc nhìn ban đầu / Toàn màn hình**; thanh trượt nước lũ; hash `#ex`, `#water`, `#far` (dùng để chụp ảnh cho PPT).
4. Nội dung thông tin từng bộ phận nằm trong hằng `INFO` ở `main.js`. Chỉ sửa khi có nguồn SGK; kích thước là ước lượng ("mô phỏng, tỉ lệ ước lượng").
5. Không thêm dữ liệu cá nhân, không gọi dịch vụ bên ngoài, không đổi tên miền.
6. Sau mỗi thay đổi: chạy `npm run build`, mở thử bằng một server tĩnh (`npx serve .` hoặc `python -m http.server`), kiểm tra: tải được GLB, bấm từng bộ phận, tháo rời, kéo thanh nước, xoay bằng cảm ứng. Báo cáo ngắn gọn đã kiểm tra gì.

## 4. Việc cần làm (theo thứ tự ưu tiên)
**A. Kiểm tra và sửa lỗi (bắt buộc)**
- Mở `/mai-cong.html` trên màn hình điện thoại hẹp (360–414 px): các nút không che mô hình, chữ thông tin đọc được, chạm chọn bộ phận chính xác.
- Nút **"Mô hình 2: mái cong"** ở `index.html` và nút quay lại trang kia ở `mai-cong.html` phải bấm mở được ngay.
- Kiểm tra `phieu.html` trên điện thoại: nhập, tải lại trang vẫn còn dữ liệu, "Sao chép kết quả" hoạt động.

**B. Làm đẹp cảnh làng (nếu còn thời gian)**
- Thêm chi tiết bối cảnh quanh nhà: đàn trâu, người gánh, cổng làng, cây đa, bầu trời có mây trôi. Giữ màu nhà: mái (176,122,58), vách (196,154,86), sàn (128,86,46), cột (98,64,36), đồ dùng (170,128,70).
- Có chế độ "chất lượng thấp" cho máy yếu (tắt cỏ, giảm số bản sao nhà).

**C. Thêm 3 câu hỏi quan sát** (hiện ở góc trang, bật/tắt được) để học sinh vừa xoay mô hình vừa trả lời:
1. Sàn nhà cao hơn mặt đất để làm gì?
2. Vì sao mái dốc và cong?
3. Nếu nước dâng cao hơn cột thì chuyện gì xảy ra?

## 5. Việc KHÔNG làm
- Không đổi cấu trúc nút trong file GLB, không thay mô hình bằng mô hình khác.
- Không viết lại toàn bộ dự án; sửa nhỏ, từng bước, giải thích ngắn.
- Không sửa file PPT, Word (thầy xử lí riêng).

## 6. Cách bàn giao
Trả về: (1) danh sách file đã sửa, (2) lệnh build, (3) 3–5 dòng "đã kiểm tra gì, còn gì chưa chắc". Nếu không đẩy trực tiếp lên repo được, gửi lại **file mới đầy đủ** (không gửi đoạn rời rạc) để thầy chép đè.
