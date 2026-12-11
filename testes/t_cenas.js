(async () => {
  const dorme = ms => new Promise(r => setTimeout(r, ms)), out = { pngs: {}, tam: {} };
  await dorme(4000);
  const sel = document.getElementById('cp-sel');
  out.opts = [...sel.options].filter(o => /Fachada/.test(o.textContent)).map(o => o.value + '=' + o.textContent);
  for (const k of ['fachaF', 'fachaQ']) {
    sel.value = k; sel.dispatchEvent(new Event('change')); await dorme(6000);
    document.getElementById('s-shot').click(); await dorme(6000);
    const img = document.querySelector('#shot-ov img'); await img.decode().catch(() => {}); out.tam[k] = img.naturalWidth + 'x' + img.naturalHeight;
    out.pngs[k + '.png'] = await fetch(img.src).then(r => r.blob()).then(bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(bl); }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const x = [...document.querySelectorAll('#shot-ov button')].find(b => /fechar|×|✕/i.test(b.textContent + (b.getAttribute('aria-label') || ''))); if (x) x.click();
    await dorme(600);
  }
  out.erro = document.getElementById('erro-pagina')?.textContent || null;
  return out;
})().catch(e => ({ falha: String(e) }))
