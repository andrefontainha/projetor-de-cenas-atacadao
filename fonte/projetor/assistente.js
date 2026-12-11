// ---------- Lumi: the assistant (a little projector character) in a floating bubble that opens a chat ----------
// On the published link it asks Claude (capability "sample") and can act on the scene through small tools
// (add a person, apply a ready scene, pick a camera angle…). Anywhere else it answers from a local guide.
const LUMI_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true">
  <defs><linearGradient id="lumiG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7C6CFF"/><stop offset="1" stop-color="#2EC5CC"/></linearGradient>
  <radialGradient id="lumiL" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#e9ecff"/><stop offset="1" stop-color="#b9c0ea"/></radialGradient></defs>
  <path d="M46 22l14-7v34l-14-7z" fill="#FFD27A" opacity=".55"/>
  <rect x="6" y="16" width="42" height="32" rx="11" fill="url(#lumiG)"/>
  <rect x="6" y="16" width="42" height="32" rx="11" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>
  <circle cx="30" cy="31" r="11" fill="url(#lumiL)"/><circle cx="31" cy="31" r="5" fill="#141726"/><circle cx="33" cy="29" r="1.6" fill="#fff"/>
  <circle cx="14" cy="24" r="2.2" fill="#FF7A6B"/><path d="M14 42q4 3 8 0" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>
  <rect x="16" y="48" width="4" height="6" rx="2" fill="#5b4fd6"/><rect x="34" y="48" width="4" height="6" rx="2" fill="#5b4fd6"/>
</svg>`;
{
  const st = document.createElement('style');
  st.textContent = `
.lumi-fab { position: fixed; right: 18px; bottom: 18px; z-index: 70; width: 62px; height: 62px; padding: 0; border-radius: 50% !important; display: grid; place-items: center;
  background: var(--bg, #fff) !important; border: 1px solid var(--edge, var(--line)) !important; box-shadow: 0 14px 34px -12px rgba(60,50,180,.55) !important; animation: lumiFlut 3.2s ease-in-out infinite; will-change: transform; }
.lumi-fab svg { width: 46px; height: 46px; }
.lumi-fab:hover { animation-play-state: paused; }
@keyframes lumiFlut { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
@media (prefers-reduced-motion: reduce) { .lumi-fab { animation: none; } }
.lumi-balao { position: fixed; right: 88px; bottom: 34px; z-index: 70; max-width: 220px; padding: 9px 12px; border-radius: 14px 14px 4px 14px;
  background: #12141c; color: #eef0f7; font: 500 0.82rem/1.3 var(--body, system-ui); box-shadow: 0 10px 26px -10px rgba(0,0,0,.6); cursor: pointer; }
.lumi-dica, :root[data-glass] .lumi-dica { position: fixed; right: 88px; bottom: 38px; z-index: 69; padding: 4px 10px; min-width: 0; min-height: 0; cursor: pointer;
  border-radius: 12px 12px 3px 12px !important; border: 1px solid rgba(255,255,255,.12) !important;
  background: #12141c !important; color: #eef0f7 !important; font: 500 0.72rem/1.2 var(--body, system-ui); white-space: nowrap;
  box-shadow: 0 6px 16px -8px rgba(0,0,0,.5) !important; opacity: .85; transition: opacity .2s ease; }
.lumi-dica:hover { opacity: 1; }
.lumi-dica[hidden] { display: none; }
@media (max-width: 600px) { .lumi-dica { right: 66px; bottom: calc(24px + env(safe-area-inset-bottom)); } }
.lumi-box { position: fixed; right: 18px; bottom: 92px; z-index: 71; width: min(370px, calc(100vw - 36px)); height: min(520px, calc(100vh - 120px)); display: flex; flex-direction: column;
  border-radius: 20px; overflow: hidden; background: var(--bg, #111); color: var(--fg);
  border: 1px solid var(--edge, var(--line)); box-shadow: 0 24px 60px -18px rgba(0,0,0,.6); }
.lumi-box[hidden] { display: none; }
.lumi-top { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border-bottom: 1px solid var(--line); }
.lumi-top svg { width: 38px; height: 38px; flex: none; }
.lumi-top b { display: block; font: 700 1rem var(--display, system-ui); letter-spacing: -0.02em; }
.lumi-top small { display: block; font: 400 0.62rem var(--mono, monospace); text-transform: uppercase; letter-spacing: .06em; color: var(--muted); }
.lumi-top .x { margin-left: auto; width: 32px; height: 32px; min-width: 0; padding: 0; border-radius: 50% !important; }
.lumi-msgs { flex: 1; overflow: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; font: 400 0.86rem/1.42 var(--body, system-ui); }
.lumi-msgs .m { max-width: 88%; padding: 8px 11px; border-radius: 14px; white-space: pre-wrap; }
.lumi-msgs .m.eu { align-self: flex-end; background: linear-gradient(135deg, #7C6CFF, #5a8dff); color: #fff; border-bottom-right-radius: 4px; }
.lumi-msgs .m.ele { align-self: flex-start; background: color-mix(in srgb, var(--fg) 8%, transparent); border-bottom-left-radius: 4px; }
.lumi-msgs .m.ele .faz { display: inline-block; margin-top: 6px; }
.lumi-chips { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px 8px; }
.lumi-chips button { font-size: 0.74rem; padding: 5px 10px; }
.lumi-form { display: flex; gap: 8px; padding: 10px 12px 12px; border-top: 1px solid var(--line); }
.lumi-form input { flex: 1; min-width: 0; padding: 9px 12px; border-radius: 999px; border: 1px solid var(--line); background: color-mix(in srgb, var(--fg) 5%, transparent); color: var(--fg); font: inherit; font-size: 0.86rem; }
.lumi-form button { padding: 0 14px; }
`;
  document.head.appendChild(st);
  const fab = document.createElement('button'); fab.className = 'lumi-fab'; fab.innerHTML = LUMI_SVG; fab.setAttribute('aria-label', 'Abrir o assistente Lumi'); fab.title = 'Lumi · assistente: tire dúvidas e peça ajuda';
  const balao = document.createElement('div'); balao.className = 'lumi-balao'; balao.textContent = 'Oi! Sou a Lumi. Precisa de ajuda para montar a cena?'; balao.hidden = true;
  const box = document.createElement('section'); box.className = 'lumi-box'; box.hidden = true; box.setAttribute('aria-label', 'Assistente Lumi');
  box.innerHTML = `<div class="lumi-top">${LUMI_SVG}<div><b>Lumi</b><small>assistente do Projetor de Cenas</small></div><button class="x" aria-label="Fechar o assistente">✕</button></div>
    <div class="lumi-msgs" role="log" aria-live="polite"></div><div class="lumi-chips"></div>
    <form class="lumi-form"><input type="text" placeholder="Pergunte ou peça: “põe uma mulher na cena”" aria-label="Mensagem para a Lumi"><button type="submit" aria-label="Enviar">Enviar</button></form>`;
  const dica = document.createElement('button'); dica.type = 'button'; dica.className = 'lumi-dica'; dica.textContent = 'Precisa de ajuda?';
  dica.setAttribute('aria-label', 'Precisa de ajuda? Abrir a assistente Lumi');
  document.body.append(fab, balao, dica, box);
  const msgs = box.querySelector('.lumi-msgs'), chips = box.querySelector('.lumi-chips'), form = box.querySelector('form'), input = form.querySelector('input');
  const hist = [];
  const add = (quem, texto, acao) => {
    const d = document.createElement('div'); d.className = 'm ' + quem; d.textContent = texto;
    if (acao) { const b = document.createElement('button'); b.className = 'faz'; b.textContent = acao.t; b.addEventListener('click', () => { acao.go(); b.disabled = true; b.textContent = 'Feito ✓'; }); d.appendChild(document.createElement('br')); d.appendChild(b); }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  };
  const abrir = () => { box.hidden = false; balao.hidden = true; try { localStorage.setItem('lumi.visto', '1'); } catch (e) {} if (!msgs.children.length) boasVindas(); setTimeout(() => input.focus(), 30); };
  window.lumiAbrir = abrir;
  fab.addEventListener('click', () => box.hidden ? abrir() : (box.hidden = true));
  balao.addEventListener('click', abrir);
  dica.addEventListener('click', abrir);
  const syncDica = () => { dica.hidden = !box.hidden || !balao.hidden; };    // small bubble only while the chat and the welcome balloon are closed
  new MutationObserver(syncDica).observe(box, { attributes: true, attributeFilter: ['hidden'] });
  new MutationObserver(syncDica).observe(balao, { attributes: true, attributeFilter: ['hidden'] });
  syncDica();
  box.querySelector('.x').addEventListener('click', () => { box.hidden = true; fab.focus(); });
  box.addEventListener('keydown', e => { if (e.key === 'Escape') { box.hidden = true; fab.focus(); } });
  try { if (!localStorage.getItem('lumi.visto')) { setTimeout(() => { balao.hidden = false; }, 2500); setTimeout(() => { balao.hidden = true; }, 11000); } } catch (e) {}
  const SUG = ['Como começo uma cena?', 'Põe uma mulher na cena', 'Como exporto o PNG?', 'Como mudo o ângulo?', 'O que é HDRI?', 'Como mexo um objeto?'];
  const mostraChips = () => { chips.innerHTML = ''; for (const s of SUG) { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => enviar(s)); chips.appendChild(b); } };
  function boasVindas() { add('ele', 'Oi! Eu sou a Lumi 👋\nTe ajudo a montar cenas de referência para gerar imagens com IA. Pergunte qualquer coisa ou peça uma ação, por exemplo: "coloca uma criança de 8 anos" ou "aplica a cena Família".'); mostraChips(); }

  // ---- actions the assistant can do (also the Claude tools) ----
  const clica = sel => { const b = document.querySelector(sel); if (!b) return false; b.click(); return true; };
  const escolhe = (sel, v) => { const s = document.querySelector(sel); if (!s) return false; s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); return true; };
  const OBJ = { sacola: 'button[data-adds="juntas"]', alcas: 'button[data-adds="abaixadas"]', carteira: 'button[data-adds="carteira"]', piscina: 'button[data-adds^="banheira"]', sacola_barco: 'button[data-adds^="caiaque"]', base: '#m-base', barco: '#m-barco', loja: '#m-loja', b2b: 'button[data-modelo="b2b"]', b2c: 'button[data-modelo="cesta"]', dois_carrinhos: 'button[data-modelo="dois"]' };
  const cenasIds = () => [...document.querySelectorAll('#cp-sel option')].filter(o => o.value).map(o => o.value + ' = ' + o.textContent.trim());
  const ACOES = {
    adicionar_pessoa: ({ tipo }) => clica(`button[data-addp="${tipo}"]`) ? 'ok: pessoa adicionada' : 'tipo inválido (use homem, mulher, c8, c4)',
    adicionar_objeto: ({ tipo }) => OBJ[tipo] && clica(OBJ[tipo]) ? 'ok: ' + tipo : 'tipo inválido',
    aplicar_cena_pronta: ({ id }) => escolhe('#cp-sel', id) ? 'ok: cena aplicada' : 'cena inválida',
    escolher_angulo: ({ nome }) => { const b = [...document.querySelectorAll('button[data-view]')].find(x => x.textContent.trim().toLowerCase().includes(String(nome).toLowerCase())); if (!b) return 'ângulo não encontrado'; b.click(); return 'ok: ' + b.textContent.trim(); },
    escolher_lente: ({ mm }) => { const b = [...document.querySelectorAll('button[data-lens]')].find(x => x.textContent.replace(/\D/g, '') === String(mm)); if (!b) return 'lente não encontrada'; b.click(); return 'ok: ' + mm + ' mm'; },
    abrir_menu: ({ nome }) => { const bar = [...document.querySelectorAll('.controls > .bar')].find(x => (x.getAttribute('aria-label') || '').toLowerCase().includes(String(nome).toLowerCase())); if (!bar) return 'menu não encontrado'; bar.classList.remove('fold'); bar.scrollIntoView({ behavior: 'smooth', block: 'center' }); bar.classList.add('achou'); setTimeout(() => bar.classList.remove('achou'), 1200); return 'ok: menu aberto'; },
    exportar_png: () => clica('#s-shot') ? 'ok: exportando' : 'falhou',
    estado_da_cena: () => ({ cena: document.querySelector('h1 .cena-desc')?.textContent || '', objetos: [...document.querySelectorAll('.thumb:not([hidden]) .name')].map(n => n.textContent), menus: [...document.querySelectorAll('.controls > .bar')].map(b => b.getAttribute('aria-label')) }),
  };

  window.lumiAcoes = ACOES;
  // ---- local guide (no Claude available): intents by keywords (guia.js replaces it with the extended guide) ----
  const tem = (q, ...ws) => ws.some(w => q.includes(w));
  function guiaLocal(q0) {
    const q = q0.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const pessoa = tem(q, 'crianca de 4', 'crianca 4', '4 anos') ? 'c4' : tem(q, 'crianca') ? 'c8' : tem(q, 'mulher') ? 'mulher' : tem(q, 'homem') ? 'homem' : '';
    const pede = tem(q, 'poe', 'coloca', 'coloque', 'adiciona', 'adicione', 'bota', 'quero')
    if (pessoa && pede) { ACOES.adicionar_pessoa({ tipo: pessoa }); return ['Pronto, coloquei na cena! Para mexer nela, arraste no chão com a ferramenta Mover (V) ou use os controles da barra dela no painel.']; }
    if (pessoa || tem(q, 'pessoa', 'personagem', 'gente')) return ['Para colocar uma pessoa: clique no ícone de pessoa na barra da esquerda (atalho P) e escolha Homem, Mulher ou Criança. Também dá pelo painel: Modelo › Humanos.', { t: 'Colocar uma mulher', go: () => ACOES.adicionar_pessoa({ tipo: 'mulher' }) }];
    if (tem(q, 'sacola', 'carteira', 'barco', 'piscina', 'objeto', 'base')) return ['Objetos ficam no ícone de sacola da barra da esquerda (atalho O): sacolas, carteira, base 3D e barco. No painel: Modelo › Objetos / Veículos e brinquedos.', { t: 'Colocar uma sacola', go: () => ACOES.adicionar_objeto({ tipo: 'sacola' }) }];
    if (tem(q, 'png', 'export', 'salvar', 'baixar', 'download')) return ['Clique em "Exportar PNG" (no canto da cena, ou atalho E). Sai em 3000 px com fundo transparente. O chão e o HDRI só entram se você ligar "Chão no PNG" / "HDRI no PNG" no menu Imagem.', { t: 'Exportar agora', go: () => ACOES.exportar_png() }];
    if (tem(q, 'comec', 'inicio', 'rapido', 'pronta', 'cena')) return ['O jeito mais rápido: ícone de estrela na barra da esquerda (atalho C) → escolha uma Cena pronta. Ela já coloca as pessoas, a câmera e o fundo. Depois é só ajustar.', { t: 'Aplicar a cena Família', go: () => ACOES.aplicar_cena_pronta({ id: 'familia' }) }];
    if (tem(q, 'mexer', 'mover', 'arrast', 'posicao', 'lugar', 'girar objeto')) return ['Use a ferramenta Mover (V): arraste o objeto no chão, o scroll gira e a pinça muda o tamanho. Para ajustes finos, use os controles da barra do objeto (Profundidade, Lateral, Giro, Escala).'];
    if (tem(q, 'angulo', 'vista', 'visao', 'camera', 'girar')) return ['Ícone de câmera na barra da esquerda (atalho A): Frontal, 3/4, Lateral, de cima… Para girar livremente, use a ferramenta Girar a câmera (R) e arraste na cena.', { t: 'Ver de 3/4', go: () => ACOES.escolher_angulo({ nome: '3/4 direita' }) }];
    if (tem(q, 'lente', 'zoom', 'aproxim', 'mm')) return ['Lente (atalho L): 18 mm mostra mais cena e exagera a perspectiva; 50 mm é parecido com o olho; 85 mm aproxima, bom para retrato.'];
    if (tem(q, 'grid', 'perspectiva', 'fuga', 'enquadr')) return ['Grid (atalho G) desenha as linhas de fuga e trava a câmera num enquadramento pronto: vista de verme, drone, retrato, topo… Para soltar, escolha "Sem grid".'];
    if (tem(q, 'hdri', 'luz', 'ilumin', 'ceu', 'fundo')) return ['HDRI é uma foto 360° que ilumina os objetos e pode virar o fundo. Ícone de sol (atalho I): anexe um .hdr/.jpg ou escolha um dos gerados aqui (estúdio, céu, pôr do sol, loja, noite). Use "Girar" para mudar de onde vem a luz.', { t: 'Testar o pôr do sol', go: () => escolhe('#hd-pronto', 'por') }];
    if (tem(q, 'kv', 'referencia', 'arte')) return ['KV de referência (atalho K): anexe a arte e veja se os objetos se encaixam. Dá para deixar atrás ou sobre a cena e ajustar a opacidade.'];
    if (tem(q, 'chao')) return ['O chão preenchido aparece só na tela para você se localizar. Liga e desliga no ícone de chão (atalho H). No PNG ele só entra com "Chão no PNG".'];
    if (tem(q, 'desfaz', 'voltar', 'errei')) return ['Use "Desfazer" no topo (⌘Z / Ctrl+Z) e "Refazer" (⌘⇧Z).'];
    if (tem(q, 'lancha', 'verao', 'jet')) return ['A lancha é um projeto especial (Festival de Verão): fica no fim do painel, em "Projetos especiais".', { t: 'Abrir esse menu', go: () => ACOES.abrir_menu({ nome: 'verão' }) }];
    return ['Posso te ajudar com: começar por uma cena pronta, colocar pessoas e objetos, mexer nos objetos, ângulo e lente da câmera, grid, chão, HDRI, KV e exportar o PNG. Pergunte do seu jeito!'];
  }

  // ---- Claude (published link): sample with tools ----
  let samplerP = null;
  try { samplerP = window.claude?.use ? window.claude.use('sample').catch(() => null) : Promise.resolve(null); } catch (e) { samplerP = Promise.resolve(null); }
  const INSTR = () => `Você é a Lumi, assistente do "Projetor de Cenas": um app 3D no navegador que monta cenas de referência (carrinhos de mercado, pessoas, sacolas, cenários) para depois gerar imagens com IA. O usuário pode não saber nada de 3D.
Responda em português do Brasil, curto (até 5 linhas), simples, sem jargão; quando explicar, diga o nome exato do botão ou ícone e o atalho.
Ferramentas da barra da esquerda: Mover (V) arrasta objetos no chão; Girar a câmera (R); Adicionar pessoa (P); Adicionar objeto (O); Cenas prontas (C); Ângulo (A); Lente (L); Grid de perspectiva (G); Mostrar chão (H); HDRI luz e fundo (I); KV de referência (K); Exportar PNG (E). O painel à direita/abaixo tem os mesmos controles em menus.
Quando o usuário pedir para FAZER algo, use as ferramentas (ações) disponíveis e depois diga o que fez. Cenas prontas válidas: ${cenasIds().join('; ')}.`;
  const TOOLS_C = [
    { name: 'adicionar_pessoa', description: 'Coloca uma pessoa na cena', inputSchema: { type: 'object', properties: { tipo: { type: 'string', enum: ['homem', 'mulher', 'c8', 'c4'] } }, required: ['tipo'] }, execute: ACOES.adicionar_pessoa },
    { name: 'adicionar_objeto', description: 'Coloca um objeto ou troca o carrinho', inputSchema: { type: 'object', properties: { tipo: { type: 'string', enum: Object.keys(OBJ) } }, required: ['tipo'] }, execute: ACOES.adicionar_objeto },
    { name: 'aplicar_cena_pronta', description: 'Aplica uma cena pronta pelo id', inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] }, execute: ACOES.aplicar_cena_pronta },
    { name: 'escolher_angulo', description: 'Muda o ângulo da câmera (Frontal, 3/4 direita, Lateral direita, Top view, Plongée…)', inputSchema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] }, execute: ACOES.escolher_angulo },
    { name: 'escolher_lente', description: 'Muda a lente em mm (ex.: 18, 24, 35, 50, 85)', inputSchema: { type: 'object', properties: { mm: { type: 'number' } }, required: ['mm'] }, execute: ACOES.escolher_lente },
    { name: 'abrir_menu', description: 'Abre e mostra um menu do painel pelo nome', inputSchema: { type: 'object', properties: { nome: { type: 'string' } }, required: ['nome'] }, execute: ACOES.abrir_menu },
    { name: 'exportar_png', description: 'Exporta o PNG da cena', inputSchema: { type: 'object', properties: {} }, execute: ACOES.exportar_png },
    { name: 'estado_da_cena', description: 'Diz o que está na cena e quais menus existem', inputSchema: { type: 'object', properties: {} }, execute: ACOES.estado_da_cena },
  ];
  let ocupado = false;
  async function enviar(texto) {
    texto = String(texto || '').trim(); if (!texto || ocupado) return;
    add('eu', texto); input.value = ''; chips.innerHTML = '';
    const sampler = await Promise.race([samplerP, new Promise(r => setTimeout(() => r(null), 300))]);
    if (sampler) {
      ocupado = true; const d = add('ele', 'Pensando…');
      hist.push({ role: 'user', content: texto });
      const conv = hist.slice(-12); conv[0] = { role: 'user', content: INSTR() + '\n\nPergunta: ' + conv[0].content };
      try {
        const r = await sampler(conv, { tools: TOOLS_C, cache: false, modelTier: 'quick', onText: ({ text }) => { d.textContent = text; msgs.scrollTop = msgs.scrollHeight; } });
        d.textContent = r.text; hist.push({ role: 'assistant', content: r.text });
      } catch (e) {
        hist.pop();
        const [t, a] = (window.lumiGuia || guiaLocal)(texto); d.remove(); add('ele', t, a);
      } finally { ocupado = false; mostraChips(); }
      return;
    }
    const [t, a] = (window.lumiGuia || guiaLocal)(texto); add('ele', t, a); mostraChips();
  }
  form.addEventListener('submit', e => { e.preventDefault(); enviar(input.value); });
}
