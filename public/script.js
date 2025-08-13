// Browser-side JS for demo page
const $ = (sel) => document.querySelector(sel);

$('#btn-info').addEventListener('click', async () => {
  $('#result').textContent = 'Đang gọi API...';
  try {
    const res = await fetch('/api/info', { headers: { 'Accept': 'application/json' } }); // fetch: gửi request tới server.
    const data = await res.json();
    const customHeader = res.headers.get('x-custom-header');
    $('#result').textContent =
      `Custom header: ${customHeader}\n` +
      `Timestamp   : ${data.timestamp}\n` +
      `Hostname    : ${data.hostname}\n` +
      `Platform    : ${data.platform}\n` +
      `Uptime (s)  : ${Math.round(data.uptime)}\n` +
      `Node        : ${data.node}\n` +
      `PID         : ${data.pid}`;
  } catch (e) {
    $('#result').textContent = 'Lỗi: ' + e.message;
  }
});
