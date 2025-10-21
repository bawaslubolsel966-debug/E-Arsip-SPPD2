const scriptURL = "https://script.google.com/macros/s/AKfycbww6A0GcISRlkyrbY0e-F9aWQjbSgPfNvAJPCg1ld1D4Cg-VxxMdRULIgZOWtN0z2IQ/exec";
const form = document.getElementById('sppdForm');
const tableBody = document.querySelector('#dataTable tbody');
const searchInput = document.getElementById('searchInput');
const logoutBtn = document.getElementById('btnLogout');

document.addEventListener('DOMContentLoaded', () => {
  if (location.pathname.endsWith('dashboard.html')) {
    if (localStorage.getItem('loggedIn') !== 'true') location.href = 'index.html';
    logoutBtn?.addEventListener('click', () => { localStorage.removeItem('loggedIn'); location.href='index.html'; });
    form?.addEventListener('submit', submitForm);
    searchInput?.addEventListener('input', filterTable);
    loadData();
  }
});

function toBase64(file) {
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = ()=>resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function submitForm(e) {
  e.preventDefault();
  const f = e.target;
  const data = {};
  Array.from(f.querySelectorAll('input[name], textarea[name]')).forEach(el => data[el.name] = el.value || '');

  const file = f.buktiFile?.files[0];
  if (file) {
    const base64 = await toBase64(file);
    data.fileName = file.name;
    data.fileData = (base64.split(',')[1] || '').trim();
  }

  try {
    await fetch(scriptURL, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(data)
    });
    alert('✅ Data berhasil dikirim ke server!');
    f.reset();
    loadData();
  } catch (err) {
    console.error(err);
    alert('❌ Gagal mengirim data: ' + err.message);
  }
}

async function loadData() {
  try {
    const res = await fetch(scriptURL + '?action=read');
    const json = await res.json();
    renderTable(json.data || []);
  } catch (err) {
    console.error('Load data error', err);
  }
}

function renderTable(rows) {
  tableBody.innerHTML = '';
  if (!Array.isArray(rows)) return;
  rows.forEach((r,i)=>{
    const buktiHtml = r.link ? `<a href="${r.link}" target="_blank">Lihat Bukti</a>` : '-';
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i+1}</td>
      <td>${r.tahapKegiatan||''}</td>
      <td>${r.sumberDana||''}</td>
      <td>${r.tahunAnggaran||''}</td>
      <td>${r.noSurat||''}</td>
      <td>${r.tglBerangkat||''}</td>
      <td>${r.tglKembali||''}</td>
      <td>${r.asal||''}</td>
      <td>${r.tujuan||''}</td>
      <td>${r.jumlah||''}</td>
      <td>${r.keterangan||''}</td>
      <td>${buktiHtml}</td>`;
    tableBody.appendChild(tr);
  });
}

function filterTable() {
  const q = (searchInput.value||'').toLowerCase();
  document.querySelectorAll('#dataTable tbody tr').forEach(tr=>{
    tr.style.display = tr.innerText.toLowerCase().includes(q) ? '' : 'none';
  });
}
