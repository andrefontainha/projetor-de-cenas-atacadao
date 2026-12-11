// ---------- Ajustes v2 (10/12): contraste dos botões ligados, celular, botões maiores, aviso de placa de vídeo, modo leve ----------
{
  const st = document.createElement('style');
  st.textContent = `
/* contraste: cada barra ganha a cor de texto que passa 4,5:1 sobre o botão ligado (calculada abaixo) */
:root[data-glass] button[aria-pressed="true"] {
  background: linear-gradient(135deg, var(--pa, var(--accent)), var(--pb, var(--accent))) !important;
  color: var(--on, #fff) !important; text-shadow: none !important;
}
/* controle de câmera: alvos de 32 px (44 px no toque) */
.camctl .pad { grid-template-columns: repeat(3, 32px) !important; grid-template-rows: repeat(3, 32px) !important; }
.camctl button { width: 32px !important; height: 32px !important; font-size: 13px !important; }
.thumb .x, .thumb button { min-width: 28px; min-height: 28px; }
@media (pointer: coarse) {
  .camctl .pad { grid-template-columns: repeat(3, 44px) !important; grid-template-rows: repeat(3, 44px) !important; }
  .camctl button { width: 44px !important; height: 44px !important; }
  .tbar .tb { width: 44px !important; height: 44px !important; }
}
/* celular: ferramentas e Exportar PNG saem de cima da cena e vão para uma faixa logo abaixo dela */
.tb-faixa { display: none; }
@media (max-width: 600px) {
  .tb-faixa { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; margin: 8px 0 4px; }
  .tb-faixa .tbar { position: static !important; flex-direction: row !important; flex-wrap: wrap !important; justify-content: center; max-height: none !important; }
  .tb-faixa .tbar .tsep { width: 1px !important; height: 24px !important; margin: 5px 3px !important; }
  .tb-faixa .png-rapido { position: static !important; display: inline-flex !important; align-items: center; gap: 6px; padding: 8px 16px !important; min-height: 44px;
    background: linear-gradient(135deg, var(--iris), var(--aqua)) !important; color: #fff !important; border: 1px solid rgba(255,255,255,0.4) !important; }
  .tb-faixa .png-rapido svg { width: 18px !important; height: 18px !important; }
  .camctl .pad { grid-template-columns: repeat(3, 36px) !important; grid-template-rows: repeat(3, 36px) !important; }
  .camctl button { width: 36px !important; height: 36px !important; }
  .stage { --tbw: 14px !important; }
  .stage .meta { display: none !important; }
  .lumi-fab { width: 48px !important; height: 48px !important; right: 12px !important; bottom: calc(12px + env(safe-area-inset-bottom)) !important; }
  body { padding-bottom: 72px; }
}
/* avisos */
.aviso-gpu { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; text-align: center; padding: 24px;
  background: color-mix(in srgb, #090909 82%, transparent); color: #fff; font: 500 0.95rem/1.4 var(--body, system-ui); }
.aviso-gpu b { display: block; font: 700 1.1rem var(--head, system-ui); margin-bottom: 6px; }
.aviso-gpu button { margin-top: 12px; }
.aviso-leve { position: fixed; left: 50%; bottom: 18px; transform: translateX(-50%); z-index: 80; display: flex; gap: 10px; align-items: center;
  padding: 10px 14px; border-radius: 14px; background: #12141c; color: #fff; font: 500 0.85rem var(--body, system-ui); box-shadow: 0 12px 30px -10px rgba(0,0,0,.6); max-width: calc(100vw - 24px); }
.aviso-leve button { flex: none; }
`;
  document.head.appendChild(st);

  // ---- contraste: escolhe texto escuro ou branco por cor; se nenhum passa, escurece o fundo até o branco passar
  const hex = c => { const v = c.trim(); if (v.startsWith('#')) { const h = v.length === 4 ? v.slice(1).split('').map(x => x + x).join('') : v.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
    const m = v.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : null; };
  const lum = ([r, g, b]) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ctr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const css = c => `rgb(${c.join(',')})`;
  const TINTA = [9, 9, 9], BRANCO = [255, 255, 255];
  const paleta = c => {
    const claro = mix(c, BRANCO, 0.35);
    if (ctr(TINTA, c) >= 4.5) return { on: '#090909', pa: css(c), pb: css(claro) };            // cores claras: texto escuro, mesmo degradê
    for (let k = 0; k <= 0.7; k += 0.05) { const d = mix(c, [0, 0, 0], k); if (ctr(BRANCO, d) >= 4.6) return { on: '#fff', pa: css(d), pb: css(mix(d, c, 0.35)) }; }
    return { on: '#fff', pa: '#2a2a2a', pb: '#3a3a3a' };
  };
  const pintar = () => {
    const els = [document.documentElement, ...document.querySelectorAll('.controls .bar, .thumb, .tbar, .lumi-box')];
    for (const el of els) { el.style.removeProperty('--on'); el.style.removeProperty('--pa'); el.style.removeProperty('--pb');
      const c = hex(getComputedStyle(el).getPropertyValue('--accent')); if (!c) continue;
      const p = paleta(c); el.style.setProperty('--on', p.on); el.style.setProperty('--pa', p.pa); el.style.setProperty('--pb', p.pb); }
  };
  pintar(); setTimeout(pintar, 1500);
  new MutationObserver(pintar).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-glass'] });
  new MutationObserver(ms => { if (ms.some(m => [...m.addedNodes].some(n => n.nodeType === 1 && (n.matches?.('.bar, .thumb') || n.querySelector?.('.bar, .thumb'))))) pintar(); })
    .observe(document.body, { childList: true, subtree: true });

  // ---- celular: move a barra de ferramentas e o Exportar PNG para baixo da cena
  const stg = document.querySelector('.stage'), tbar = document.querySelector('.tbar'), png = document.querySelector('.stage .png-rapido');
  const faixa = document.createElement('div'); faixa.className = 'tb-faixa'; stg.after(faixa);
  const casa = new Map([[tbar, [tbar?.parentNode, tbar?.nextSibling]], [png, [png?.parentNode, png?.nextSibling]]]);
  const mq = matchMedia('(max-width: 600px)');
  const layout = () => { for (const [el, [pai, prox]] of casa) { if (!el || !pai) continue;
    if (mq.matches) { if (el.parentNode !== faixa) faixa.appendChild(el); } else if (el.parentNode !== pai) pai.insertBefore(el, prox && prox.parentNode === pai ? prox : null); } };
  layout(); mq.addEventListener('change', layout);

  // ---- aviso quando a placa de vídeo reinicia (a cena fica preta)
  const cv = renderer.domElement;
  let avisoGpu = null;
  cv.addEventListener('webglcontextlost', e => { e.preventDefault();
    avisoGpu = document.createElement('div'); avisoGpu.className = 'aviso-gpu'; avisoGpu.setAttribute('role', 'alert');
    avisoGpu.innerHTML = '<div><b>A cena parou de desenhar</b>A placa de vídeo do computador reiniciou (acontece com pouca memória ou muitas abas abertas). Aguarde alguns segundos; se não voltar, recarregue a página.<br><button type="button">Recarregar a página</button></div>';
    avisoGpu.querySelector('button').onclick = () => location.reload();
    stg.appendChild(avisoGpu); });
  cv.addEventListener('webglcontextrestored', () => { avisoGpu?.remove(); avisoGpu = null; });

  // ---- modo leve automático: mede os quadros e, se o computador não aguenta, simplifica só a tela (o PNG continua completo)
  const CH = 'carrinho.leve';
  let pref = 'auto'; try { pref = localStorage.getItem(CH) || 'auto'; } catch (e) {}
  const leve = { on: false };
  const sombra = n => { sun.shadow.mapSize.set(n, n); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } };
  const aplicarLeve = on => {
    leve.on = on;
    renderer.setPixelRatio(on ? 1 : Math.min(devicePixelRatio, 1.5));
    renderer.shadowMap.type = on ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.shadowMap.needsUpdate = true;
    sombra(on ? 1024 : 2048);
    const tb = document.getElementById('s-thumbs');
    if (on && tb && tb.getAttribute('aria-pressed') === 'true') { leve.thumbs = true; tb.click(); }
    if (!on && leve.thumbs && tb && tb.getAttribute('aria-pressed') !== 'true') { leve.thumbs = false; tb.click(); }
    if (typeof resize === 'function') resize();
  };
  const salvar = v => { try { localStorage.setItem(CH, v); } catch (e) {} };
  const aviso = (txt, rotulo, acao) => {
    document.querySelector('.aviso-leve')?.remove();
    const a = document.createElement('div'); a.className = 'aviso-leve'; a.setAttribute('role', 'status');
    a.innerHTML = `<span>${txt}</span><button type="button">${rotulo}</button><button type="button" aria-label="Fechar aviso">✕</button>`;
    const [b1, b2] = a.querySelectorAll('button'); b1.onclick = () => { acao(); a.remove(); }; b2.onclick = () => a.remove();
    document.body.appendChild(a);
  };
  const ligarLeve = (auto) => { aplicarLeve(true);
    aviso(auto ? 'Modo leve ligado: o computador estava lento. Só a tela fica mais simples; o PNG sai completo.' : 'Modo leve ligado.', 'Voltar ao normal',
      () => { aplicarLeve(false); salvar('off'); }); };
  window.modoLeve = on => { on ? (ligarLeve(false), salvar('on')) : (aplicarLeve(false), salvar('off')); };
  // exportação sempre com a qualidade cheia
  { const _g = grabPNG; grabPNG = function () { if (!leve.on) return _g.apply(this, arguments);
      const t = renderer.shadowMap.type; renderer.shadowMap.type = THREE.PCFSoftShadowMap; sombra(2048); renderer.shadowMap.needsUpdate = true;
      const fim = () => { renderer.shadowMap.type = t; sombra(1024); renderer.shadowMap.needsUpdate = true; };
      let r; try { r = _g.apply(this, arguments); } catch (e) { fim(); throw e; }
      if (r && typeof r.then === 'function') return r.finally(fim); fim(); return r; }; }
  if (pref === 'on') aplicarLeve(true);
  else if (pref === 'auto') {
    setTimeout(() => {                                   // mede de 2,5 s a 6,5 s depois de abrir, com a aba visível
      if (document.hidden) return;
      let n = 0, lentos = 0, ult = performance.now(); const t0 = ult;
      const f = t => { if (document.hidden) return; n++; if (t - ult > 34) lentos++; ult = t;
        if (t - t0 < 4000) requestAnimationFrame(f);
        else { const fps = n / ((t - t0) / 1000); if (fps < 40 || lentos > n * 0.3) ligarLeve(true); } };
      requestAnimationFrame(f);
    }, 2500);
  }
}

// ---------- Créditos: linha pequena no fim da página, só para registro ----------
// Para ligar os nomes ao LinkedIn, preencha os endereços abaixo (só links https://www.linkedin.com/in/...).
const CREDITOS = [
  ['André Fontainha', 'https://www.linkedin.com/in/andrefontainha/'],
  ['César Augusto Silva', 'https://www.linkedin.com/in/umcesarsilva/'],
  ['Carlos Yamakawa', 'https://www.linkedin.com/in/carlosissyamakawa/'],
];
{
  const st = document.createElement('style');
  st.textContent = `.creditos { margin: 28px auto 18px; text-align: center; font: 400 0.66rem/1.4 var(--body, system-ui); color: var(--muted); opacity: .7; }
.creditos a { color: inherit; text-decoration: underline; text-decoration-color: color-mix(in srgb, currentColor 40%, transparent); text-underline-offset: 2px; }
.creditos a:hover { opacity: 1; color: var(--fg); }`;
  document.head.appendChild(st);
  const f = document.createElement('footer'); f.className = 'creditos'; f.setAttribute('translate', 'no');
  f.append('Software criado por ');
  CREDITOS.forEach(([nome, url], i) => {
    let el;
    if (/^https:\/\/([a-z]+\.)?linkedin\.com\//.test(url)) { el = document.createElement('a'); el.href = url; el.target = '_blank'; el.rel = 'noopener noreferrer'; el.title = 'LinkedIn de ' + nome; }
    else el = document.createElement('span');
    el.textContent = nome; f.append(el);
    f.append(i < CREDITOS.length - 2 ? ', ' : i === CREDITOS.length - 2 ? ' e ' : '.');
  });
  document.body.appendChild(f);
}

// ---------- narrow crop (9:16, 3:4, 4:5…) on a wide screen: tools move to the empty sides of the scene ----------
// In a vertical proportion the stage is narrow and centred; the tool bar, camera pad and gizmo used to cover most of
// the picture. When there is room on both sides they sit just outside the stage instead.
{
  const stg = document.querySelector('.stage');
  const css = document.createElement('style');
  css.textContent = `
.stage.ctl-fora { overflow: visible !important; }
.stage.ctl-fora > canvas, .stage.ctl-fora > .grid { border-radius: 21px; }
.stage.ctl-fora .tbar { left: auto !important; right: calc(100% + 12px) !important; }
.stage.ctl-fora .camctl { right: auto !important; left: calc(100% + 12px) !important; }
.stage.ctl-fora .gizmo { right: auto !important; left: calc(100% + 8px) !important; }`;
  document.head.appendChild(css);
  const ver = () => {
    if (!stg || stg.closest('.tb-faixa')) return;
    const p = stg.parentElement.getBoundingClientRect(), r = stg.getBoundingClientRect();
    const sobra = Math.min(r.left - p.left, p.right - r.right);
    const fora = innerWidth > 600 && r.width < 760 && sobra >= 140;
    stg.classList.toggle('ctl-fora', fora);
  };
  new ResizeObserver(ver).observe(stg);
  addEventListener('resize', ver);
  setTimeout(ver, 0);
}
