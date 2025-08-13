/**
 * LAB01 - Static Web Server + Basic API (Express)
 * Port: 3000
 */
//  Import & khởi tạo Port: 3000
const express = require('express');
const path = require('path');
const os = require('os');

const app = express();
const PORT = 3000;

// Custom header cho mọi response
app.use((req, res, next) => {
  res.setHeader('X-Custom-Header', 'Client-Server-Lab');
  next();
});

app.use(express.json());

// Phục vụ static files
app.use(express.static(path.join(__dirname, 'public')));

// API: trả thông tin server
app.get('/api/info', (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    hostname: os.hostname(),
    platform: os.platform(),
    uptime: os.uptime(),
    pid: process.pid,
    node: process.version
  });
});

// Route tạo lỗi để test 500 (đặt TRƯỚC middleware 404/500)
app.get('/api/error', (req, res, next) => {
  try {
    throw new Error('Lỗi demo 500');
  } catch (err) {
    next(err); // chuyển sang middleware xử lý lỗi 500
  }
});

// 404 không tìm thấy
app.use((req, res) => {
  res.status(404).json({ error: '404 - Not Found' });
});

// 500 lỗi bên trong server
app.use((err, req, res, next) => {
  console.error(err.stack || err);
  res.status(500).json({ error: '500 - Server Error' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
