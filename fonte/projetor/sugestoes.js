// ---------- Sugestões de melhoria dentro da Lumi: vão para uma planilha Google (via formulário Google) ----------
// Para ligar: no Google Forms, "Obter link preenchido" com textos de exemplo em cada pergunta e cole o link em SUG_LINK.
const SUG_LINK = 'https://docs.google.com/forms/d/e/1FAIpQLScsxNprCgqyC_6sfZremqtwSvOq5SUOfPF9ld6cLANTXX6KAg/viewform?usp=pp_url&entry.544256024=area&entry.526495508=texto&entry.1406330031=nome&entry.1262936880=contexto';   // ex.: https://docs.google.com/forms/d/e/XXXX/viewform?usp=pp_url&entry.111=area&entry.222=texto&entry.333=nome&entry.444=contexto
{
  const parseForm = link => {           // pega a base do formulário e os campos (na ordem: área, sugestão, nome, contexto)
    try { const u = new URL(link); const base = u.origin + u.pathname.replace(/\/viewform$/, '');
      const ids = [...u.searchParams.keys()].filter(k => /^entry\.\d+$/.test(k));
      return ids.length >= 2 ? { base, area: ids[0], texto: ids[1], nome: ids[2] || null, ctx: ids[3] || null } : null; } catch (e) { return null; }
  };
  const FORM = SUG_LINK ? parseForm(SUG_LINK) : null;
  const AREAS = ['Câmera e ângulos', 'Objetos e pessoas', 'Cenas prontas', 'Visual e cores', 'Exportar PNG', 'Lumi (assistente)', 'Lentidão ou erro', 'Outro'];
  const CH = 'lumi.sugestoes';
  const lerLocal = () => { try { return JSON.parse(localStorage.getItem(CH) || '[]'); } catch (e) { return []; } };
  const salvarLocal = it => { try { const l = lerLocal(); l.push(it); localStorage.setItem(CH, JSON.stringify(l.slice(-50))); } catch (e) {} };

  const st = document.createElement('style');
  st.textContent = `
.lumi-sug { flex: 1; overflow: auto; padding: 14px; display: flex; flex-direction: column; gap: 10px; font: 400 0.86rem/1.42 var(--body, system-ui); }
.lumi-box [hidden] { display: none !important; }
.lumi-sug h3 { margin: 0; font: 700 1rem var(--display, system-ui); letter-spacing: -0.02em; }
.lumi-sug p { margin: 0; color: var(--muted); font-size: 0.8rem; }
.lumi-sug label { display: flex; flex-direction: column; gap: 4px; font-size: 0.74rem; font-weight: 600; }
.lumi-sug textarea, .lumi-sug input, .lumi-sug select { font: 400 0.86rem var(--body, system-ui); color: var(--fg); padding: 9px 11px; border-radius: 12px !important;
  border: 1px solid var(--line); background: color-mix(in srgb, var(--fg) 5%, transparent) !important; }
.lumi-sug textarea { min-height: 110px; resize: vertical; }
.lumi-sug .conta { align-self: flex-end; font: 400 0.66rem var(--mono, monospace); color: var(--muted); }
.lumi-sug .acoes { display: flex; gap: 8px; justify-content: flex-end; }
.lumi-sug .estado { font-size: 0.8rem; }
.lumi-top .sug-btn { width: 32px; height: 32px; min-width: 0; padding: 0; border-radius: 50% !important; display: grid; place-items: center; }
.lumi-top .sug-btn svg { width: 17px; height: 17px; }
.lumi-top .sug-btn + .x { margin-left: 6px; }
`;
  document.head.appendChild(st);

  const box = document.querySelector('.lumi-box');
  if (box) {
  const msgs = box.querySelector('.lumi-msgs'), chips = box.querySelector('.lumi-chips'), form = box.querySelector('.lumi-form'), x = box.querySelector('.lumi-top .x');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sug-btn'; btn.setAttribute('aria-label', 'Sugerir uma melhoria'); btn.title = 'Sugerir uma melhoria';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
  x.style.marginLeft = '6px'; x.before(btn); btn.style.marginLeft = 'auto';

  const pnl = document.createElement('div'); pnl.className = 'lumi-sug'; pnl.hidden = true;
  pnl.innerHTML = `<h3>Sugerir uma melhoria</h3>
    <p>O que deixaria o Projetor de Cenas melhor para você? Toda ideia é lida.</p>
    <label>Sobre o quê<select class="s-area">${AREAS.map(a => `<option>${a}</option>`).join('')}</select></label>
    <label>Sua sugestão<textarea class="s-txt" maxlength="1000" placeholder="Ex.: queria salvar minhas cenas para usar de novo depois…" required></textarea></label>
    <span class="conta">0 / 1000</span>
    <label>Seu nome (opcional)<input class="s-nome" type="text" maxlength="80" autocomplete="name" placeholder="Para podermos falar com você"></label>
    <div class="estado" role="status" aria-live="polite"></div>
    <div class="acoes"><button type="button" class="s-voltar">Voltar</button><button type="button" class="s-enviar" aria-pressed="true">Enviar sugestão</button></div>`;
  msgs.before(pnl);
  const txt = pnl.querySelector('.s-txt'), conta = pnl.querySelector('.conta'), estado = pnl.querySelector('.estado'), enviar = pnl.querySelector('.s-enviar');
  txt.addEventListener('input', () => { conta.textContent = txt.value.length + ' / 1000'; });

  const modo = sug => { pnl.hidden = !sug; msgs.hidden = sug; chips.hidden = sug; form.hidden = sug; btn.setAttribute('aria-pressed', String(sug));
    if (sug) { estado.textContent = ''; setTimeout(() => txt.focus(), 30); } };
  btn.addEventListener('click', () => modo(pnl.hidden));
  pnl.querySelector('.s-voltar').addEventListener('click', () => modo(false));
  window.lumiSugerir = () => { window.lumiAbrir?.(); modo(true); };
  // atalho também nas sugestões rápidas do chat
  const chip = () => { if (chips.querySelector('.chip-sug')) return; const c = document.createElement('button'); c.type = 'button'; c.className = 'chip-sug'; c.textContent = 'Sugerir uma melhoria'; c.addEventListener('click', () => modo(true)); chips.appendChild(c); };
  new MutationObserver(chip).observe(chips, { childList: true }); chip();

  const contexto = () => `${new Date().toLocaleString('pt-BR')} · tela ${innerWidth}×${innerHeight} · ${/Mac/.test(navigator.platform) ? 'Mac' : /Win/.test(navigator.platform) ? 'Windows' : navigator.platform} · ${navigator.userAgent.match(/(Chrome|Firefox|Safari|Edg)\/[\d]+/g)?.pop() || ''}`;
  enviar.addEventListener('click', async () => {
    const texto = txt.value.trim(); if (texto.length < 5) { estado.textContent = 'Escreva a sugestão com um pouco mais de detalhe.'; txt.focus(); return; }
    const it = { area: pnl.querySelector('.s-area').value, texto, nome: pnl.querySelector('.s-nome').value.trim(), ctx: contexto(), quando: Date.now() };
    enviar.disabled = true; estado.textContent = 'Enviando…';
    if (!FORM) { salvarLocal({ ...it, enviada: false }); enviar.disabled = false;
      estado.textContent = 'Obrigado! O envio ainda não está ligado nesta versão, então sua sugestão ficou guardada neste navegador.'; txt.value = ''; conta.textContent = '0 / 1000'; return; }
    const corpo = new URLSearchParams({ [FORM.area]: it.area, [FORM.texto]: it.texto });
    if (FORM.nome) corpo.set(FORM.nome, it.nome); if (FORM.ctx) corpo.set(FORM.ctx, it.ctx);
    let ok = false;
    try { await fetch(FORM.base + '/formResponse', { method: 'POST', mode: 'no-cors', body: corpo }); ok = true; } catch (e) {}
    if (!ok) {   // a página não conseguiu enviar direto: abre o formulário já preenchido numa aba nova
      const w = window.open(FORM.base + '/viewform?usp=pp_url&' + corpo.toString(), '_blank', 'noopener'); ok = !!w || w === null;
      estado.textContent = 'Quase lá: confirme em “Abrir link” e, no formulário que abrir (já preenchido), clique em Enviar.';
    } else estado.textContent = 'Obrigado! Sua sugestão foi enviada.';
    salvarLocal({ ...it, enviada: ok }); enviar.disabled = false; txt.value = ''; conta.textContent = '0 / 1000';
  });
  }
}
