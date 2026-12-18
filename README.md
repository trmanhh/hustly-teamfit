# Hustly TeamFit AI

Trợ lý AI hỗ trợ tìm kiếm đồng đội và phối hợp làm việc nhóm trên nền tảng HustlySpace.

## 1. Trải nghiệm sản phẩm

**Live Demo:** [https://hustly-teamfit.vercel.app/](https://hustly-teamfit.vercel.app/)

### Hướng dẫn sử dụng

1. **Tạo hồ sơ:** Nhập thông tin cá nhân, vai trò, kỹ năng, lịch rảnh và mức độ cam kết.
2. **Tìm đồng đội:** AI đề xuất các ứng viên phù hợp, giải thích mức độ tương thích và những rủi ro tiềm ẩn.
3. **Thành lập đội:** Lựa chọn các thành viên mong muốn.
4. **Tạo Team Charter:** AI đề xuất phân công trách nhiệm, lịch họp, nguyên tắc phối hợp và checklist công việc trong 48 giờ đầu tiên.

## 2. Giới thiệu

Hustly TeamFit AI là giải pháp được phát triển cho Hack Hustly, thuộc hướng Enhance.

Sản phẩm ứng dụng AI để hỗ trợ thí sinh tìm kiếm đồng đội phù hợp và nhanh chóng thiết lập phương thức làm việc chung sau khi thành lập đội.

## 3. Tính năng chính

- **AI Team Matching:** Đề xuất đồng đội dựa trên kỹ năng, vai trò, lịch rảnh và mức độ cam kết.
- **Compatibility Analysis:** Giải thích mức độ tương thích, khả năng bổ trợ và rủi ro.
- **AI Team Charter:** Tạo kế hoạch phối hợp dành riêng cho đội nhóm.
- **Schedule Analysis:** Xác định khung giờ làm việc chung và cảnh báo xung đột lịch trình.
- **48-hour Checklist:** Đề xuất các công việc ưu tiên sau khi thành lập đội.

## 4. Tech Stack

| Thành phần | Công nghệ |
|---|---|
| Framework | Next.js |
| Language | TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| AI | Google Gemini API |
| Deployment | Vercel |
| Version Control | Git, GitHub |

## 5. Chạy dự án trên máy local

### Cài đặt dependencies

```bash
npm install
```

### Cấu hình môi trường

Tạo file `.env.local` tại thư mục gốc:

```env
GEMINI_API_KEY=your_api_key
```

### Khởi động ứng dụng

```bash
npm run dev
```

Truy cập `http://localhost:3000`.

### Kiểm tra và build

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## 6. Phạm vi MVP

Phiên bản hiện tại sử dụng dữ liệu thí sinh mô phỏng để minh họa quy trình AI Team Matching và AI Team Charter, chưa tích hợp trực tiếp với HustlySpace.

---

**Hustly TeamFit AI**

Find the right people. Build better teams.

Built for Hack Hustly 2026.
