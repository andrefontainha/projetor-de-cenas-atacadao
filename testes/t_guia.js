(async () => {
  const dorme = ms => new Promise(r => setTimeout(r, ms)), out = { pngs: {} };
  await dorme(4000);
  const sel = document.getElementById('cp-sel'); sel.value = 'fachaF'; sel.dispatchEvent(new Event('change')); await dorme(6000);
  document.getElementById('s-shot').click(); await dorme(6000);
  const img = document.querySelector('#shot-ov img'); await img.decode().catch(() => {});
  out.pngs['exp.png'] = await fetch(img.src).then(r => r.blob()).then(bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(bl); }));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  out.erro = document.getElementById('erro-pagina')?.textContent || null;
  return out;
})().catch(e => ({ falha: String(e) }))
