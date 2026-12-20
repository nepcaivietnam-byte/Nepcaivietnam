/* =========================================================
   ADMIN · TỐI ƯU ẢNH
   Vì sao: ảnh PNG 1–2MB làm tốn băng thông Supabase (gói Free 5GB/tháng).
   - "Nén ảnh đang dùng": tải từng ảnh đang hiển thị trên web → đổi sang WebP (tối đa 1600px, banner 2048px)
     → tải lên bản mới → cập nhật đường dẫn trong DB → chuyển bản gốc vào thư mục backup/.
   - "Tìm ảnh không dùng": liệt kê file trong Storage không còn được web gọi tới → xoá.
   - "Xoá bản sao lưu": xoá thư mục backup/ sau khi đã kiểm tra web hiển thị đúng.
   Chạy ngay trong trình duyệt của admin (Supabase gói Free không có dịch vụ nén ảnh phía máy chủ).
   ========================================================= */
VIEWS.images = { title: 'Tối ưu ảnh', eyebrow: 'Giao diện', el: 'images', load: loadImagesView };

const IMG_SOURCES = [
  ['products', 'image_path'], ['product_images', 'image_path'], ['collections', 'image_path'],
  ['posts', 'cover_path'], ['banners', 'image_path']
];
const IMG_FOLDERS = ['products', 'collections', 'posts', 'banners'];
let imgState = { refs: [], files: [], backup: [] };

function setupImages() {
  $('optimizeBtn').addEventListener('click', optimizeImages);
  $('scanOrphansBtn').addEventListener('click', () => loadImagesView(true));
  $('deleteOrphansBtn').addEventListener('click', deleteOrphans);
  $('deleteBackupBtn').addEventListener('click', deleteBackup);
}

/* Mọi đường dẫn ảnh đang được web gọi tới (trong Storage) */
async function imageRefs() {
  const res = await Promise.all(IMG_SOURCES.map(([t, col]) => sb.from(t).select(`id, ${col}`)));
  const refs = [];
  res.forEach((r, i) => {
    if (r.error) throw new Error(viError(r.error));
    const [table, col] = IMG_SOURCES[i];
    (r.data || []).forEach(row => { if (isStored(row[col])) refs.push({ table, col, id: row.id, path: row[col] }); });
  });
  return refs;
}

/* Liệt kê đệ quy 1 thư mục trong Storage → [{ path, size }] */
async function listStorage(prefix) {
  const out = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await sb.storage.from(BUCKET).list(prefix, { limit: 1000, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw new Error(viError(error));
    for (const it of data || []) {
      if (it.name === '.emptyFolderPlaceholder') continue;
      const p = `${prefix}/${it.name}`;
      if (it.id === null) out.push(...await listStorage(p));          // thư mục con
      else out.push({ path: p, size: Number(it.metadata?.size) || 0 });
    }
    if (!data || data.length < 1000) break;
  }
  return out;
}

const fmtMB = b => (b / 1048576).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' MB';

async function loadImagesView(scrollToOrphans) {
  const box = $('imgStats');
  box.innerHTML = '<div class="sk" style="height:96px"></div>';
  try {
    const [refs, lists, backup] = await Promise.all([imageRefs(), Promise.all(IMG_FOLDERS.map(listStorage)), listStorage('backup')]);
    imgState = { refs, files: lists.flat(), backup };
  } catch (e) { box.innerHTML = `<p class="muted">${escapeHtml(e.message)}</p>`; return; }
  renderImagesView();
  if (scrollToOrphans === true) $('orphanBox').scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'start' });
}

function imgSummary() {
  const used = new Set(imgState.refs.map(r => r.path));
  const size = Object.fromEntries(imgState.files.map(f => [f.path, f.size]));
  const usedFiles = imgState.files.filter(f => used.has(f.path));
  const heavy = [...used].filter(p => !/\.webp$/i.test(p));
  const orphans = imgState.files.filter(f => !used.has(f.path));
  const sum = a => a.reduce((s, f) => s + f.size, 0);
  return { used, size, usedFiles, heavy, orphans, usedSize: sum(usedFiles), orphanSize: sum(orphans), backupSize: sum(imgState.backup) };
}

function renderImagesView() {
  const s = imgSummary();
  $('imgStats').innerHTML = `
    <div class="stat-card card"><span>Ảnh đang dùng</span><strong>${s.used.size}</strong><small>${fmtMB(s.usedSize)}</small></div>
    <div class="stat-card card"><span>Chưa nén (PNG/JPG)</span><strong>${s.heavy.length}</strong><small>${s.heavy.length ? 'nên nén' : 'đã tối ưu'}</small></div>
    <div class="stat-card card"><span>Ảnh không dùng</span><strong>${s.orphans.length}</strong><small>${fmtMB(s.orphanSize)}</small></div>
    <div class="stat-card card"><span>Bản sao lưu</span><strong>${imgState.backup.length}</strong><small>${fmtMB(s.backupSize)}</small></div>`;
  $('optimizeBtn').disabled = !s.heavy.length;
  $('deleteOrphansBtn').disabled = !s.orphans.length;
  $('deleteOrphansBtn').textContent = s.orphans.length ? `Xoá ${s.orphans.length} ảnh không dùng (${fmtMB(s.orphanSize)})` : 'Không có ảnh thừa';
  $('deleteBackupBtn').disabled = !imgState.backup.length;
  $('orphanList').innerHTML = s.orphans.length
    ? s.orphans.slice(0, 300).map(f => `<li><a href="${imageUrl(f.path)}" target="_blank" rel="noopener">${escapeHtml(f.path)}</a><span>${fmtMB(f.size)}</span></li>`).join('')
      + (s.orphans.length > 300 ? `<li class="muted">… và ${s.orphans.length - 300} ảnh khác</li>` : '')
    : '<li class="muted">Không có ảnh nào thừa.</li>';
}

/* Nén các ảnh đang dùng sang WebP */
async function optimizeImages() {
  const s = imgSummary();
  if (!s.heavy.length) return;
  const btn = $('optimizeBtn'), log = $('optLog');
  btn.classList.add('loading'); btn.disabled = true;
  log.hidden = false; log.innerHTML = '';
  let saved = 0, done = 0, failed = 0;
  for (const oldPath of s.heavy) {
    const li = document.createElement('li');
    li.textContent = `${oldPath} …`; log.prepend(li);
    try {
      const res = await fetch(imageUrl(oldPath), { cache: 'no-store' });
      if (!res.ok) throw new Error('không tải được ảnh gốc');
      const blob = await res.blob();
      const folder = oldPath.split('/')[0];
      const file = new File([blob], oldPath.split('/').pop(), { type: blob.type || 'image/png' });
      const small = await compressImage(file, { max: folder === 'banners' ? 2048 : 1600 });
      if (small === file || small.size >= blob.size) { li.textContent = `${oldPath} — giữ nguyên (đã nhỏ)`; continue; }
      const newPath = await uploadImage(small, folder, { compressed: true });
      for (const r of imgState.refs.filter(x => x.path === oldPath)) {
        const { error } = await sb.from(r.table).update({ [r.col]: newPath }).eq('id', r.id);
        if (error) throw new Error(viError(error));
        r.path = newPath;
      }
      await sb.storage.from(BUCKET).move(oldPath, 'backup/' + oldPath);
      const before = s.size[oldPath] || blob.size;
      saved += before - small.size; done++;
      li.innerHTML = `${escapeHtml(oldPath)} → <strong>${escapeHtml(newPath)}</strong> · ${fmtMB(before)} → ${fmtMB(small.size)}`;
    } catch (e) {
      failed++; li.className = 'err'; li.textContent = `${oldPath} — lỗi: ${e.message}`;
    }
  }
  btn.classList.remove('loading');
  toast(`Đã nén ${done} ảnh, tiết kiệm ${fmtMB(saved)}${failed ? ` · ${failed} ảnh lỗi` : ''}`, failed ? 'error' : 'success');
  loadImagesView();
}

function deleteOrphans() {
  const { orphans, orphanSize } = imgSummary();
  if (!orphans.length) return;
  askConfirm({
    title: `Xoá ${orphans.length} ảnh không dùng?`,
    html: `Các ảnh này không còn xuất hiện ở sản phẩm, bộ sưu tập, bài viết hay banner nào (${fmtMB(orphanSize)}). Không thể hoàn tác.`,
    action: async () => {
      const paths = orphans.map(f => f.path);
      for (let i = 0; i < paths.length; i += 100) {
        const { error } = await sb.storage.from(BUCKET).remove(paths.slice(i, i + 100));
        if (error) { toast(viError(error), 'error'); return; }
      }
      toast(`Đã xoá ${paths.length} ảnh không dùng`, 'success'); loadImagesView();
    }
  });
}

function deleteBackup() {
  if (!imgState.backup.length) return;
  askConfirm({
    title: 'Xoá bản sao lưu?',
    html: 'Chỉ xoá khi bạn đã xem lại web và ảnh hiển thị đúng. Ảnh gốc (PNG/JPG) trong backup/ sẽ bị xoá vĩnh viễn.',
    action: async () => {
      const paths = imgState.backup.map(f => f.path);
      for (let i = 0; i < paths.length; i += 100) {
        const { error } = await sb.storage.from(BUCKET).remove(paths.slice(i, i + 100));
        if (error) { toast(viError(error), 'error'); return; }
      }
      toast('Đã xoá bản sao lưu', 'success'); loadImagesView();
    }
  });
}
