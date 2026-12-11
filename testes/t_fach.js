(async () => {
  const dorme = ms => new Promise(r => setTimeout(r, ms)), out = { pngs: {} };
  await dorme(4000);
  const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Fachada Filmes'); out.achou = !!b; b.click(); await dorme(5000);
  document.getElementById('s-shot').click(); await dorme(6000);
  const img = document.querySelector('#shot-ov img'); await img.decode().catch(() => {});
  out.pngs['fach_atual.png'] = await fetch(img.src).then(r => r.blob()).then(bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(bl); }));
  return out;
})().catch(e => ({ falha: String(e) }))
