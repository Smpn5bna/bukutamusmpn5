import { db } from './firebaseConfig.js';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const guestForm = document.getElementById('guestForm');
const nama = document.getElementById('nama');
const asal = document.getElementById('asal');
const hp = document.getElementById('hp');
const keperluan = document.getElementById('keperluan');
const signatureInput = document.getElementById('signature');
const thanks = document.getElementById('thanks');
const resetBtn = document.getElementById('resetBtn');
const qrcodeEl = document.getElementById('qrcode');
const guestList = document.getElementById('guestList');

new QRCode(qrcodeEl, { text: location.href, width:128, height:128 });

// signature pad
const canvas = document.getElementById('sigPad');
const ctx = canvas.getContext('2d');
function resize(){ const ratio = window.devicePixelRatio || 1; canvas.width = canvas.clientWidth*ratio; canvas.height = canvas.clientHeight*ratio; ctx.scale(ratio,ratio); ctx.lineWidth = 2; ctx.lineCap='round'; }
resize(); window.addEventListener('resize', ()=>{ setTimeout(resize,100) });

let drawing=false, last={x:0,y:0};
function pos(e){ if(e.touches && e.touches.length) e = e.touches[0]; return {x: e.clientX - canvas.getBoundingClientRect().left, y: e.clientY - canvas.getBoundingClientRect().top}; }
canvas.addEventListener('pointerdown', (e)=>{ drawing=true; last=pos(e); });
canvas.addEventListener('pointermove', (e)=>{ if(!drawing) return; const p=pos(e); ctx.beginPath(); ctx.moveTo(last.x,last.y); ctx.lineTo(p.x,p.y); ctx.stroke(); last=p; });
canvas.addEventListener('pointerup', ()=>{ drawing=false; });
document.getElementById('sigClear').addEventListener('click', ()=>{ ctx.clearRect(0,0,canvas.width,canvas.height); signatureInput.value=''; });
document.getElementById('sigSave').addEventListener('click', ()=>{ const data = canvas.toDataURL('image/png'); signatureInput.value = data; alert('Tanda tangan disimpan.'); });

// form submit
guestForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if(!nama.value.trim() || !asal.value.trim() || !keperluan.value.trim()){
    alert('Nama, Asal, dan Keperluan wajib diisi.');
    return;
  }
  try {
    await addDoc(collection(db,'buku_tamu'), {
      nama: nama.value.trim(),
      asal: asal.value.trim(),
      hp: hp.value.trim(),
      keperluan: keperluan.value.trim(),
      signature: signatureInput.value || '',
      createdAt: serverTimestamp()
    });
    nama.value=''; asal.value=''; hp.value=''; keperluan.value=''; signatureInput.value=''; ctx.clearRect(0,0,canvas.width,canvas.height);
    thanks.classList.remove('hidden');
    setTimeout(()=>thanks.classList.add('hidden'),3000);
  } catch(err){
    console.error(err);
    alert('Gagal menyimpan. Periksa konfigurasi Firebase.');
  }
});

// realtime listener to show latest guests (limit 50)
const q = query(collection(db,'buku_tamu'), orderBy('createdAt','desc'));
onSnapshot(q, (snap) => {
  const items = [];
  snap.forEach(docSnap => items.push({ id: docSnap.id, ...docSnap.data() }));
  renderList(items.slice(0,50));
});

function renderList(items){
  guestList.innerHTML = '';
  if(items.length === 0){
    guestList.innerHTML = '<div class="note">Belum ada tamu.</div>'; return;
  }
  items.forEach(it => {
    const d = document.createElement('div'); d.className='guest-item';
    const left = document.createElement('div'); left.className='left';
    const when = it.createdAt && it.createdAt.toDate ? it.createdAt.toDate().toLocaleString() : '-';
    left.innerHTML = `<strong>${escapeHtml(it.nama)}</strong><div class="meta">${escapeHtml(it.asal)} • ${escapeHtml(it.hp)}</div><div class="meta">${when}</div>`;
    const right = document.createElement('div'); 
    right.innerHTML = `<div class="meta">${escapeHtml(it.keperluan)}</div>`;
    if(it.signature){
      right.innerHTML += `<div style="margin-top:8px;"><img src="${it.signature}" alt="ttd" style="max-height:60px;border:1px solid #eee;border-radius:6px"></div>`;
    }
    d.appendChild(left); d.appendChild(right); guestList.appendChild(d);
  });
}

function escapeHtml(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
