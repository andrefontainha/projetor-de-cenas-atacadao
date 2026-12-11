// ---------- Exportar PNG: painel "Imagem pronta" com Salvar como… / Salvar / Copiar imagem ----------
// Salvar como…  → o usuário escolhe a pasta (e pode mudar o nome no campo); a pasta fica lembrada.
// Salvar        → grava direto na última pasta usada (na 1ª vez pergunta a pasta, como o Salvar como).
// Onde o navegador não deixa a página escolher pasta (link do Claude, que roda dentro de um quadro, Safari, Firefox),
// os dois botões entregam o arquivo pelo download do navegador; se nem isso der, a imagem fica no painel
// para clique direito → Salvar imagem, ou Copiar imagem.
// Várias imagens seguidas (ex.: "PNG de cada objeto" sem pasta) se acumulam no mesmo painel.
const pastaDB = {
  abrir() { return new Promise((ok, err) => { const r = indexedDB.open('projetor-salvar', 1); r.onupgradeneeded = () => r.result.createObjectStore('h'); r.onsuccess = () => ok(r.result); r.onerror = () => err(r.error); }); },
  async get() { try { const db = await this.abrir(); return await new Promise(ok => { const q = db.transaction('h').objectStore('h').get('pasta'); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); } catch (e) { return null; } },
  async set(h) { try { const db = await this.abrir(); db.transaction('h', 'readwrite').objectStore('h').put(h, 'pasta'); } catch (e) {} }
};
var pastaUlt = null;                       // FileSystemDirectoryHandle da última pasta salva
let semPasta = !window.showDirectoryPicker; // true: este navegador/quadro não deixa escolher pasta
pastaDB.get().then(h => { if (h) { pastaUlt = h; shotRotulos(); } });

async function shotGravar(dir, name, blob) {
  let p = 'granted';
  try { p = await dir.queryPermission({ mode: 'readwrite' }); if (p !== 'granted') p = await dir.requestPermission({ mode: 'readwrite' }); } catch (e) {}
  if (p !== 'granted') { const e = new Error('sem permissão'); e.name = 'NotAllowedError'; throw e; }
  const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable();
  await w.write(blob); await w.close();
}
// download do link do Claude: pedido na hora (window.claude pode chegar depois do início da página) e sem prazo curto
let shotDlP = null;
function shotDL() {
  if (!shotDlP) { try { if (window.claude?.use) shotDlP = Promise.resolve(window.claude.use('downloads')).catch(() => null); } catch (e) {} }
  return shotDlP || Promise.resolve(null);
}
// null: não há como a página baixar (link aberto sem login no Claude: o quadro não tem download nem pop-up)
let shotSemDL = null;
const shotNoQuadro = window.top !== window;
// (o download do Claude só é pedido quando a janela da imagem abre: pedir no carregamento deixava o link em branco ao recarregar)
// celular / tablet: toque, ou tela estreita (dentro do quadro do link o pointer pode não ser informado)
const shotToque = () => matchMedia('(pointer: coarse)').matches || innerWidth <= 600;
const SEM_DL = () => shotToque()
  ? 'Segure o dedo na imagem e escolha "Salvar imagem" (no iPhone, "Salvar em Fotos"). Ou toque em Copiar imagem e cole onde quiser.'
  : 'Clique com o botão direito na imagem e escolha "Salvar imagem como…" para escolher a pasta. Também dá para arrastar a imagem para a área de trabalho.';
// fallback sem escolha de pasta: download do link do Claude, ou do navegador
async function shotBaixar(blob, name) {
  let downloads = null;
  try { downloads = await shotDL(); } catch (e) {}
  if (downloads) {
    try { await downloads.save({ filename: name, data: blob }); return 'Salvo na pasta de downloads: ' + name; }
    catch (e) {
      if (e?.code === 'declined') return 'Download cancelado.';
      if (e?.code === 'rate_limited') return 'Aguarde um instante e tente de novo.';
      return 'Não deu para baixar aqui. ' + SEM_DL();
    }
  }
  if (shotNoQuadro) { shotSemDL = true; shotRotulos(); return 'Este link não deixa baixar arquivos. ' + SEM_DL(); }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return 'Salvo na pasta de downloads: ' + name;
}
async function shotSalvarComo(blob, name) {
  if (!semPasta) {
    try {
      const op = { id: 'projetor-png', mode: 'readwrite' }; if (pastaUlt) op.startIn = pastaUlt;
      const dir = await window.showDirectoryPicker(op);
      await shotGravar(dir, name, blob);
      pastaUlt = dir; pastaDB.set(dir); shotRotulos();
      return 'Salvo na pasta ' + dir.name + ': ' + name;
    } catch (e) {
      if (e?.name === 'AbortError') return 'Cancelado.';
      if (e?.name === 'NotAllowedError') return 'Sem permissão para gravar nessa pasta. Escolha outra.';
      semPasta = true; shotRotulos();                 // SecurityError (quadro do link) etc.: sem escolha de pasta aqui
    }
  }
  return shotBaixar(blob, name);
}
async function shotSalvar(blob, name) {
  if (!semPasta && pastaUlt) {
    try { await shotGravar(pastaUlt, name, blob); return 'Salvo na pasta ' + pastaUlt.name + ': ' + name; }
    catch (e) { if (e?.name === 'NotFoundError') { pastaUlt = null; shotRotulos(); } }   // pasta apagada ou sem permissão: pergunta de novo
  }
  return shotSalvarComo(blob, name);
}
function shotRotulos() {
  const sem = shotNoQuadro && shotSemDL === true;      // sem nenhum jeito de baixar: troca os botões pela instrução
  document.querySelectorAll('#shot-ov .shot-as, #shot-ov .shot-save, #shot-ov .shot-nome').forEach(b => { b.hidden = sem; });
  document.querySelectorAll('#shot-ov .shot-dica').forEach(e => { e.hidden = !sem; });
  const h = document.querySelector('#shot-ov .shot-help');
  if (h) h.innerHTML = sem ? (shotToque() ? 'Para salvar: <b>segure o dedo</b> na imagem e escolha <b>Salvar imagem</b>.' : 'Para salvar: clique com o <b>botão direito</b> na imagem e escolha <b>Salvar imagem como…</b>') : '<b>Salvar como…</b> escolhe a pasta (e você pode mudar o nome). <b>Salvar</b> grava direto na última pasta usada.';
  const txt = semPasta ? 'vai para a pasta de downloads' : pastaUlt ? 'na pasta ' + pastaUlt.name : 'escolha a pasta na 1ª vez';
  document.querySelectorAll('#shot-ov .shot-onde').forEach(e => { e.textContent = txt; });
  document.querySelectorAll('#shot-ov .shot-save').forEach(b => { b.title = 'Salvar ' + txt; });
}
function shotNome(v, padrao) {
  v = (v || '').trim().replace(/[\\/:*?"<>|]+/g, '-');
  if (!v) v = padrao;
  return /\.png$/i.test(v) ? v : v + '.png';
}

function shotShow(blob, name) {
  let ov = document.getElementById('shot-ov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'shot-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Imagens para salvar');
    ov.innerHTML = '<div class="shot-box"><div class="shot-top"><strong>Imagem pronta</strong>'
      + '<span class="shot-help"><b>Salvar como…</b> escolhe a pasta (e você pode mudar o nome). <b>Salvar</b> grava direto na última pasta usada.</span>'
      + '<button class="shot-x">Fechar</button></div><div class="shot-list"></div></div>';
    document.body.appendChild(ov);
    const close = () => { ov.remove(); };
    ov.querySelector('.shot-x').addEventListener('click', close);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape' && document.getElementById('shot-ov')) { close(); document.removeEventListener('keydown', esc); } });
  }
  const fig = document.createElement('figure');
  fig.innerHTML = '<img alt=""><figcaption>'
    + '<label class="shot-nome"><span>Nome</span><input type="text" spellcheck="false"></label>'
    + '<span class="shot-bts"><button class="shot-copy">Copiar imagem</button><button class="shot-as">Salvar como…</button>'
    + '<button class="shot-save"><span>Salvar</span><small class="shot-onde"></small></button></span>'
    + '<span class="shot-dica" hidden>' + SEM_DL() + '</span>'
    + '<span class="shot-msg" role="status"></span></figcaption>';
  const inp = fig.querySelector('input'), msg = fig.querySelector('.shot-msg');
  inp.value = name.replace(/\.png$/i, '');
  fig.querySelector('img').alt = name;
  const rd = new FileReader(); rd.onload = () => { fig.querySelector('img').src = rd.result; }; rd.readAsDataURL(blob);
  const rodar = async (b, fn) => {
    const bts = fig.querySelectorAll('.shot-bts button'); bts.forEach(x => x.disabled = true);
    msg.textContent = 'Salvando…';
    try { msg.textContent = await fn(blob, shotNome(inp.value, name)); }
    catch (e) { console.error(e); msg.textContent = 'Não deu para salvar: clique com o botão direito na imagem e escolha Salvar imagem.'; }
    bts.forEach(x => x.disabled = false);
    const n = document.getElementById('s-note'); if (n) n.textContent = msg.textContent;
  };
  fig.querySelector('.shot-as').addEventListener('click', e => rodar(e.currentTarget, shotSalvarComo));
  fig.querySelector('.shot-save').addEventListener('click', e => rodar(e.currentTarget, shotSalvar));
  const cp = fig.querySelector('.shot-copy');
  cp.addEventListener('click', async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]); msg.textContent = 'Imagem copiada: cole onde quiser.'; }
    catch (e) { msg.textContent = 'Não deu para copiar aqui: use Salvar ou clique com o botão direito na imagem.'; }
  });
  ov.querySelector('.shot-list').appendChild(fig);
  shotRotulos();
  if (shotNoQuadro && shotSemDL === null) shotDL().then(d => { shotSemDL = !d; shotRotulos(); });
  fig.querySelector('.shot-save').focus();
}
