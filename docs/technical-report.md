# Báo cáo kỹ thuật – LAB 01: Client–Server Basics

## 1. Mục tiêu & Mô tả ngắn
- Nắm vững kiến trúc client–server, HTTP methods/status/headers.
- Xây dựng **Static Web Server** bằng Express và **HTTP client** thuần Node.
- Phân tích Network traffic, thực hiện giám sát hiệu suất đơn giản.

## 2. Kiến trúc tổng quan
```
[ Browser ] <--HTTP--> [ Express Server (static + /api/info) ]
             ^                              |
             |                              v
        [ monitor.js / client.js ] ----> External APIs (GitHub, JSONPlaceholder)
```
- **Static**: `index.html`, `style.css`, `script.js`.
- **Dynamic API**: `/api/info` trả về metadata hệ thống.
- **HTTP Client**: `client.js` (http/https core), `monitor.js` (benchmark).

## 3. Phần A – Static Server (Express)
- `express.static()` phục vụ static files.
- Middleware đặt `X-Custom-Header` cho mọi response.
- API `/api/info` trả JSON: timestamp, hostname, platform, uptime, pid, node version.
- Xử lý lỗi: 404 (route không tồn tại), 500 (bắt ngoại lệ).

## 4. Phần B – HTTP Client (Node core)
- Không dùng axios/fetch libs. Sử dụng `http`, `https`, `URL`.
- `HTTPClient.request(method, url, opts)`: timeout, headers, body, đo `elapsedMs`.
- Trường hợp kiểm thử:
  - **GET local**: `http://localhost:3000/api/info`.
  - **GET external**: GitHub API (thêm `User-Agent`, `Accept`).
  - **POST external**: JSONPlaceholder tạo bản ghi giả lập.
- Ghi log vào `docs/client-test-log.json`.

## 5. Phần C – Network Monitoring
- `monitor.js` chạy nhiều lượt (n=7) với 3 mục tiêu:
  - Local API `/api/info`.
  - Static file `/style.css`.
  - `https://api.github.com`.
- Tính toán: min / p50 / avg / p90 / p95 / max.
- Kết quả lưu `docs/network-report.json`.

## 6. Phân tích Network (Browser DevTools)
- So sánh **static vs dynamic**: static bị cache, thời gian đáp ứng thấp; dynamic phụ thuộc xử lý server.
- Header nổi bật: `X-Custom-Header`, `Content-Type`, `Cache-Control` (nếu thêm).
- Waterfall: DNS/TCP/TLS (với HTTPS), TTFB, content download.

## 7. Bảo mật & Hiệu năng
- **HTTP vs HTTPS**: HTTPS thêm bắt tay TLS, bảo mật nội dung và đầu cuối.
- **Security**: tránh lộ thông tin nhạy cảm trong headers; CORS khi truy cập cross-origin.
- **Hiệu năng**: nén (gzip/br), cache headers cho static, CDN, connection reuse/keep-alive.

## 8. Bài học rút ra
- Hiểu luồng request–response và vai trò của headers/status.
- Phân biệt công dụng static/dynamic; khi nào nên dùng API.
- Node core modules đủ để xây dựng HTTP client cơ bản.

## 9. Hướng phát triển
- Thêm HTTPS self-signed để minh họa TLS.
- Demo WebSocket (chat nhỏ), benchmark tải file lớn.
- Thêm test tự động với `node:test` hoặc Jest (chỉ để học tập).

—
*Nhóm 18, 08/2025*
