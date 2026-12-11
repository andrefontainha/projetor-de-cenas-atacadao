(async () => {
  const dorme = ms => new Promise(r => setTimeout(r, ms)), out = { pngs: {} };
  await dorme(4000);
  await window.lumiAcoes.aplicar_cena_pronta({ id: 'loja' }); await dorme(4000);
  const sel = document.getElementById('luz-amb'); sel.value = 'noite'; sel.dispatchEvent(new Event('change')); await dorme(800);
  out.controles = !!document.getElementById('luz-int-on') + ' ' + !!document.querySelector('#luz-int-forca input');
  async function foto(nome) {
    document.getElementById('s-shot').click(); await dorme(6000);
    const img = document.querySelector('#shot-ov img'); await img.decode().catch(() => {});
    out.pngs[nome] = await fetch(img.src).then(r => r.blob()).then(b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    const x = [...document.querySelectorAll('#shot-ov button')].find(b => /fechar|×|✕/i.test(b.textContent + (b.getAttribute('aria-label') || ''))); if (x) x.click();
    await dorme(600);
  }
  await foto('1_acesa.png');
  document.getElementById('luz-int-on').click(); await dorme(500); await foto('2_apagada.png');
  document.getElementById('luz-int-on').click();
  const c = document.querySelector('#luz-int-cor input'); c.value = 100; c.dispatchEvent(new Event('input'));
  const f = document.querySelector('#luz-int-forca input'); f.value = 180; f.dispatchEvent(new Event('input')); await dorme(500);
  await foto('3_quente_180.png');
  out.desc = [...document.querySelectorAll("textarea")].map(t => t.value).find(v => /loja/i.test(v)) || null;
  out.erro = document.getElementById('erro-pagina')?.textContent || null;
  return out;
})().catch(e => ({ falha: String(e) }))
