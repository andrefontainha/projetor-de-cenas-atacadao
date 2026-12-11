(async () => {
  const dorme = ms => new Promise(r => setTimeout(r, ms)), out = { pngs: {}, tam: {} };
  await dorme(4000);
  try { await window.lumiAcoes.aplicar_cena_pronta({ id: 'loja' }); } catch (e) { out.erroCena = String(e); }
  await dorme(5000);
  for (const p of ['16:9', '4:5', '1:1']) {
    const b = document.querySelector('button[data-prop="' + p + '"]'); out.tam[p] = b ? 'botão ok' : 'sem botão';
    if (b) b.click();
    await dorme(1500);
    document.getElementById('s-shot').click();
    await dorme(6000);
    const img = document.querySelector('#shot-ov img');
    if (img && img.src) {
      await img.decode().catch(() => {});
      out.tam[p] = img.naturalWidth + 'x' + img.naturalHeight;
      const b64 = await fetch(img.src).then(r => r.blob()).then(bl => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(bl); }));
      out.pngs['loja_' + p.replace(':', 'x') + '.png'] = b64;
    }
    const fechar = [...document.querySelectorAll('#shot-ov button')].find(x => /fechar|×|✕/i.test(x.textContent + x.getAttribute('aria-label')));
    if (fechar) fechar.click(); else document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await dorme(500);
  }
  out.erroNaTela = document.getElementById('erro-pagina')?.textContent || null;
  return out;
})()
