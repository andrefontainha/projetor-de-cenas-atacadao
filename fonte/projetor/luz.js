// ---------- menu "Luz" (ambiente, giro e altura do sol, sombra no chão) e menu "Descritivo para IA" ----------
// Ambiente usa o mesmo esquema da loja (lojaLuz em interior.js): Luz de dia, Fim de tarde, Nublado, Noite · luzes acesas.
const LUZ_AMB = { dia: 'Luz de dia', tarde: 'Fim de tarde', nublado: 'Nublado', noite: 'Noite · luzes acesas' };
const LUZ_ALT = { dia: 50, tarde: 14, nublado: 60, noite: 40 };          // altura do sol sugerida ao trocar o ambiente
const luzR = sunOff.length();
const luzSol = { giro: Math.round(Math.atan2(sunOff.x, sunOff.z) * 180 / Math.PI), alt: Math.round(Math.asin(sunOff.y / luzR) * 180 / Math.PI), sombra: true };

const lBar = document.createElement('div');
lBar.className = 'bar'; lBar.id = 'c-luz'; lBar.setAttribute('role', 'group'); lBar.setAttribute('aria-label', 'Luz');
lBar.innerHTML = '<span class="label">Luz</span>'
  + '<span class="sub">Ambiente</span><select id="luz-amb" aria-label="Ambiente de luz">' + Object.entries(LUZ_AMB).map(([v, n]) => `<option value="${v}">${n}</option>`).join('') + '</select>'
  + `<label class="rng" id="luz-giro" title="De que lado vem o sol (gira em volta da cena)">Giro do sol <input type="range" min="-180" max="180" step="1" value="${luzSol.giro}"><output>${luzSol.giro}°</output></label>`
  + `<label class="rng" id="luz-alt" title="Sol baixo = sombras compridas; sol alto = sombras curtas">Altura do sol <input type="range" min="3" max="89" step="1" value="${luzSol.alt}"><output>${luzSol.alt}°</output></label>`
  + '<button id="luz-sombra" aria-pressed="true" title="Mostrar a sombra dos objetos no chão">Sombra no chão</button>';
const dBar = document.createElement('div');
dBar.className = 'bar'; dBar.id = 'c-desc'; dBar.setAttribute('role', 'group'); dBar.setAttribute('aria-label', 'Descritivo para IA');
dBar.innerHTML = '<span class="label">Descritivo para IA</span>'
  + '<span class="sub">Idioma</span><select id="ds-lang" aria-label="Idioma do descritivo"><option value="pt">Português</option><option value="en">English</option></select>'
  + '<button id="ds-copy" class="accent" title="Copia um texto que descreve a cena (objetos, câmera, lente, luz e formato) para usar como prompt numa IA de imagem">Copiar</button>'
  + '<button id="ds-ver" aria-pressed="false">Ver texto</button>'
  + '<textarea id="ds-txt" readonly hidden rows="9" aria-label="Descritivo da cena"></textarea>'
  + '<span class="note" id="ds-note" aria-live="polite"></span>';
(document.getElementById('c-hdri') || document.querySelector('.controls')).after(lBar, dBar);
const luzSt = document.createElement('style');
luzSt.textContent = '.controls .bar[aria-label="Luz"] { --accent: #E0A100; } .controls .bar[aria-label="Descritivo para IA"] { --accent: #FF671F; }'
  + ' #ds-txt { width: 100%; box-sizing: border-box; font: 12px/1.45 Inter, system-ui, sans-serif; padding: 8px; border-radius: 8px; border: 1px solid var(--line, #ccc); background: var(--bg, #fff); color: inherit; resize: vertical; }'
  + ' #ds-txt[hidden] { display: none !important; }';
document.head.appendChild(luzSt);

function luzAplicaSol() {
  const g = luzSol.giro * Math.PI / 180, a = luzSol.alt * Math.PI / 180;
  sunOff.set(luzR * Math.cos(a) * Math.sin(g), luzR * Math.sin(a), luzR * Math.cos(a) * Math.cos(g));
  sunFollow(); thKey = '';
}
function luzRng(id, chave) {
  const l = document.getElementById(id), i = l.querySelector('input'), out = l.querySelector('output');
  const set = v => { luzSol[chave] = +v; i.value = v; out.textContent = v + '°'; };
  i.addEventListener('input', () => { set(i.value); luzAplicaSol(); });
  return set;
}
const luzSetGiro = luzRng('luz-giro', 'giro'), luzSetAlt = luzRng('luz-alt', 'alt');
document.getElementById('luz-amb').addEventListener('change', e => {
  lojaLuz(e.target.value);
  luzSetAlt(LUZ_ALT[e.target.value] ?? luzSol.alt); luzAplicaSol();
});
document.getElementById('luz-sombra').addEventListener('click', e => {
  luzSol.sombra = !luzSol.sombra; e.currentTarget.setAttribute('aria-pressed', luzSol.sombra);
  ground.visible = luzSol.sombra; thKey = '';
});

// ---------- descritivo ----------
const DS = {
  pt: {
    abre: 'Imagem 3D estilizada, render limpo de alta qualidade.',
    cena: 'Cena', objs: 'Na cena', cam: 'Câmera', lente: 'lente', luz: 'Luz', sol: 'sol a', alt: 'de altura', vem: 'vindo', sombra: 'com sombra suave no chão', semSombra: 'sem sombra no chão',
    lados: { dir: 'da direita', esq: 'da esquerda', frente: 'de trás da câmera (luz de frente)', tras: 'de trás dos objetos (contraluz)' },
    amb: { dia: 'luz de dia, céu claro', tarde: 'fim de tarde, luz quente e dourada, sol baixo', nublado: 'dia nublado, luz difusa e suave', noite: 'noite, céu escuro, luzes da loja acesas, brilho quente sob a marquise' },
    hdri: 'Iluminação de ambiente (HDRI)', fundoT: 'Fundo transparente (recorte em PNG).', fundo: 'Com fundo.',
    formato: 'Formato', livre: 'livre', saida: 'Saída',
    loja: 'Loja Atacadão: fachada laranja com o logo verde e laranja "Atacadão", marquise laranja sobre pilares laranja com faixas amarelas e pretas na base, '
      + 'luminárias retangulares sob a marquise, placas azuis "ENTRADA", vitrine de vidro mostrando o interior: galpão claro com fileiras de luminárias, '
      + 'porta-paletes de montantes creme e longarinas laranja cheios de caixas e fardos, prateleiras de produtos coloridos, placas amarelas de oferta, '
      + 'caixas de pagamento verdes com monitor, bancas laranja de hortifrúti e banners verdes pendurados (Hortifruti, Frutas, Legumes, Verduras).',
    fecha: 'Manter proporções, cores e posições exatamente como descritas.',
  },
  en: {
    abre: 'Stylized 3D image, clean high-quality render.',
    cena: 'Scene', objs: 'In the scene', cam: 'Camera', lente: 'lens', luz: 'Lighting', sol: 'sun at', alt: 'elevation', vem: 'coming', sombra: 'with a soft shadow on the ground', semSombra: 'no ground shadow',
    lados: { dir: 'from the right', esq: 'from the left', frente: 'from behind the camera (front light)', tras: 'from behind the subjects (backlight)' },
    amb: { dia: 'daylight, clear sky', tarde: 'late afternoon, warm golden light, low sun', nublado: 'overcast day, soft diffuse light', noite: 'night, dark sky, store lights on, warm glow under the canopy' },
    hdri: 'Environment lighting (HDRI)', fundoT: 'Transparent background (PNG cut-out).', fundo: 'With background.',
    formato: 'Aspect ratio', livre: 'free', saida: 'Output',
    loja: 'Atacadão store: orange façade with the green and orange "Atacadão" logo, orange canopy on orange pillars with yellow and black stripes at the base, '
      + 'rectangular lights under the canopy, blue "ENTRADA" (entrance) signs, glass storefront showing the interior: bright warehouse with rows of ceiling lights, '
      + 'pallet racks with cream uprights and orange beams full of boxes and shrink-wrapped packs, shelves of colorful products, yellow price signs, '
      + 'green checkouts with monitors, orange produce tables and hanging green banners (Hortifruti, Frutas, Legumes, Verduras).',
    fecha: 'Keep proportions, colors and positions exactly as described.',
  },
};
function dsTexto(lang) {
  const T = DS[lang] || DS.pt, txt = s => (document.querySelector(s)?.textContent || '').trim();
  const meta = {}; document.querySelectorAll('.stage .meta span').forEach(s => { const b = s.querySelector('b'); if (b) meta[b.textContent.trim()] = s.textContent.replace(b.textContent, '').trim(); });
  const objs = [...document.querySelectorAll('.thumb:not([hidden]) .name')].map(n => n.textContent.trim()).filter(Boolean);
  // de que lado vem o sol, visto pela câmera
  const sd = sunOff.clone().normalize(), fw = new THREE.Vector3(); camera.getWorldDirection(fw);
  const dir = new THREE.Vector3().crossVectors(fw, camera.up).normalize();
  const lx = sd.dot(dir), lz = -sd.dot(fw);
  const lado = Math.abs(lx) > Math.abs(lz) ? (lx > 0 ? T.lados.dir : T.lados.esq) : (lz > 0 ? T.lados.frente : T.lados.tras);
  const amb = T.amb[luzModo] || T.amb.dia;
  const prop = document.querySelector('.prop button[aria-pressed="true"]')?.dataset.prop || '';
  const hd = document.querySelector('#hd-pronto')?.selectedOptions[0];
  const linhas = [
    T.abre,
    `${T.cena}: ${txt('h1 .cena-desc')}. ${txt('.spec')}.`,
    objs.length ? `${T.objs}: ${objs.join(', ')}.` : '',
    /loja Atacad|fachada/i.test(txt('.spec') + ' ' + objs.join(' ')) ? T.loja : '',
    `${T.cam}: ${meta['Câmera'] || '—'}, ${T.lente} ${meta['Lente'] || '—'}.`,
    `${T.luz}: ${amb}; ${T.sol} ${luzSol.alt}° ${T.alt}, ${T.vem} ${lado}; ${luzSol.sombra ? T.sombra : T.semSombra}.`,
    hd && hd.value ? `${T.hdri}: ${hd.textContent.trim()}.` : '',
    document.getElementById('s-transp')?.getAttribute('aria-pressed') === 'true' ? T.fundoT : T.fundo,
    `${T.formato}: ${prop || T.livre}. ${T.saida}: ${meta['Saída'] || 'PNG'}.`,
    T.fecha,
  ];
  return linhas.filter(Boolean).join('\n');
}
const dsTxt = document.getElementById('ds-txt'), dsNote = document.getElementById('ds-note');
const dsAtualiza = () => { dsTxt.value = dsTexto(document.getElementById('ds-lang').value); };
document.getElementById('ds-lang').addEventListener('change', () => { if (!dsTxt.hidden) dsAtualiza(); });
document.getElementById('ds-ver').addEventListener('click', e => {
  const ver = dsTxt.hidden; dsTxt.hidden = !ver; e.currentTarget.setAttribute('aria-pressed', ver);
  e.currentTarget.textContent = ver ? 'Esconder texto' : 'Ver texto'; if (ver) dsAtualiza();
});
document.getElementById('ds-copy').addEventListener('click', async () => {
  dsAtualiza();
  let ok = false;
  try { await navigator.clipboard.writeText(dsTxt.value); ok = true; } catch (_) {
    const vis = dsTxt.hidden; dsTxt.hidden = false; dsTxt.select();
    try { ok = document.execCommand('copy'); } catch (_) {}
    dsTxt.hidden = vis && ok;
  }
  dsNote.textContent = ok ? 'Descritivo copiado para a área de transferência.' : 'Não deu para copiar sozinho: o texto está aberto e selecionado, use ⌘C / Ctrl+C.';
  if (!ok) { const b = document.getElementById('ds-ver'); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Esconder texto'; }
});
