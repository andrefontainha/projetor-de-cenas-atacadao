// ---------- HDRI: an environment image that becomes the scene's light and (optionally) its background ----------
// Works like the KV bar: attach a file (.hdr, .jpg, .png, .webp, equirectangular 2:1) or drag it onto the stage,
// or pick one of the HDRIs generated right here in code (no file needed). It lights the objects (reflections,
// fill light) and can show as the background. It stays out of the PNG unless "HDRI no PNG" is on.
const envPadrao = scene.environment, envIntPadrao = scene.environmentIntensity;
const hdri = { nome: '', src: null, fundo: true, luz: true, giro: 0, forca: 100, png: false, env: null, bg: null, preset: '', chao: true, alt: 1.7, sky: null };

// --- HDRIs generated in code: painted on a 2:1 canvas (top = sky, middle line = horizon) ---
function hdriPinta(tipo) {
  const W = 2048, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const vgrad = (stops) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
  const glow = (x, y, r, col, a = 1) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.globalAlpha = 1; };
  const caixa = (x, y, w, h, col, blur) => { g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = col; g.fillRect(x, y, w, h); g.restore(); };
  if (tipo === 'estudio') {                                    // grey cyclorama with two big softboxes and a top light
    vgrad([[0, '#5c5c5c'], [0.45, '#8a8a8a'], [0.5, '#9a9a9a'], [1, '#6e6e6e']]);
    caixa(W * 0.12, H * 0.18, W * 0.12, H * 0.26, '#ffffff', 18);
    caixa(W * 0.62, H * 0.2, W * 0.10, H * 0.22, '#f4f4f4', 18);
    caixa(0, 0, W, H * 0.06, '#e8e8e8', 30);
  } else if (tipo === 'ceu') {                                 // clear day: blue sky, sun, light ground
    vgrad([[0, '#2f6fc0'], [0.38, '#7fb2e6'], [0.5, '#dcebf7'], [0.52, '#b9b2a2'], [1, '#6f6a60']]);
    glow(W * 0.3, H * 0.22, 260, 'rgba(255,250,235,0.9)');
    glow(W * 0.3, H * 0.22, 40, '#ffffff');
  } else if (tipo === 'por') {                                 // sunset: warm low sun, pink-purple sky
    vgrad([[0, '#2a2350'], [0.25, '#7a3b6e'], [0.42, '#e8775a'], [0.5, '#ffc477'], [0.53, '#5a4136'], [1, '#2b211d']]);
    glow(W * 0.55, H * 0.47, 420, 'rgba(255,170,80,0.85)');
    glow(W * 0.55, H * 0.47, 50, '#fff3cf');
  } else if (tipo === 'loja') {                                // store interior: white ceiling with rows of lights, beige floor
    vgrad([[0, '#d9d6cf'], [0.44, '#bdb8ae'], [0.5, '#8e877b'], [1, '#a59c8c']]);
    for (let r = 0; r < 5; r++) {
      const y = H * (0.03 + r * 0.075), h = H * (0.018 - r * 0.0025);
      for (let i = 0; i < 16; i++) caixa(i * W / 16 + W / 64, y, W / 26, h, '#ffffff', 3);
    }
    g.fillStyle = 'rgba(0,154,68,0.35)'; g.fillRect(0, H * 0.4, W, H * 0.06);           // green shelf band (Atacadão)
    g.fillStyle = 'rgba(255,107,0,0.3)'; g.fillRect(0, H * 0.46, W, H * 0.03);
  } else if (tipo === 'noite') {                               // night city: dark blue sky, warm street lights
    vgrad([[0, '#05070f'], [0.4, '#121a33'], [0.5, '#2a2a3a'], [0.53, '#151515'], [1, '#0a0a0a']]);
    for (let i = 0; i < 26; i++) glow((i + 0.5) * W / 26, H * (0.44 + (i % 3) * 0.015), 60, 'rgba(255,190,110,0.9)', 0.8);
  }
  return c;
}
const HDRI_PRONTOS = { estudio: 'Estúdio cinza', ceu: 'Céu aberto', por: 'Pôr do sol', loja: 'Interior de loja', noite: 'Noite na cidade' };

// --- the bar, next to the KV bar ---
const hBar = document.createElement('div');
hBar.className = 'bar'; hBar.id = 'c-hdri'; hBar.setAttribute('role', 'group'); hBar.setAttribute('aria-label', 'HDRI · luz e fundo');
hBar.innerHTML = '<span class="label">HDRI · luz e fundo</span>'
  + '<button id="hd-add" title="Anexar uma imagem HDRI (.hdr, .jpg, .png ou .webp, formato 2:1 equirretangular). Também dá para arrastar o arquivo para a cena">Anexar HDRI</button>'
  + '<input type="file" id="hd-file" accept=".hdr,image/*" hidden>'
  + '<select id="hd-pronto" aria-label="HDRIs gerados aqui"><option value="">Gerados aqui…</option>' + Object.entries(HDRI_PRONTOS).map(([v, n]) => `<option value="${v}">${n}</option>`).join('') + '</select>'
  + '<button id="hd-fundo" class="hd-on" aria-pressed="true" title="Mostrar o HDRI como fundo da cena">Fundo visível</button>'
  + '<button id="hd-luz" class="hd-on" aria-pressed="true" title="Usar o HDRI para iluminar os objetos (reflexos e luz ambiente)">Ilumina a cena</button>'
  + '<label class="rng hd-on" id="hd-giro">Girar <input type="range" min="0" max="355" step="5" value="0"><output>0°</output></label>'
  + '<button id="hd-chao" class="hd-on" aria-pressed="true" title="Projeta a parte de baixo do HDRI num chão plano, na altura do chão da cena: os objetos ficam apoiados no chão da foto">Apoiar no chão</button>'
  + '<label class="rng hd-on" id="hd-alt" title="Altura da câmera que fotografou o HDRI: ajuste até o chão da foto encaixar com os objetos">Altura da foto <input type="range" min="0.5" max="6" step="0.1" value="1.7"><output>1,7 m</output></label>'
  + '<label class="rng hd-on" id="hd-forca">Intensidade <input type="range" min="0" max="300" step="5" value="100"><output>100%</output></label>'
  + '<button id="hd-png" class="hd-on" aria-pressed="false" title="Levar o fundo HDRI para o PNG exportado">HDRI no PNG</button>'
  + '<button id="hd-del" class="hd-on">Remover</button>'
  + '<span class="note" id="hd-note">Sem HDRI. Anexe um arquivo (ou arraste para a cena) ou escolha um dos gerados aqui.</span>';
(document.getElementById('c-kv') || document.querySelector('.controls')).after(hBar);
const hdSt = document.createElement('style');
hdSt.textContent = '.controls .bar[aria-label="HDRI · luz e fundo"] { --accent: #6A5ACD; } #c-hdri:not(.tem) .hd-on { display: none; }';
document.head.appendChild(hdSt);
const $h = id => document.getElementById(id), hdNote = $h('hd-note');

// equirect texture turned by `giro` degrees (pixels shifted sideways: three r160 has no background rotation)
function hdriGirada() {
  const s = hdri.src; if (!s) return null;
  const dx = Math.round(hdri.giro / 360 * s.w);
  let t;
  if (s.canvas) {
    const c = document.createElement('canvas'); c.width = s.w; c.height = s.h;
    const g = c.getContext('2d'); g.drawImage(s.canvas, -dx, 0); g.drawImage(s.canvas, s.w - dx, 0);
    t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  } else {                                                    // .hdr float data: rotate the rows
    const { data, w, h } = s, ch = data.length / (w * h), out = new data.constructor(data.length);
    for (let y = 0; y < h; y++) {
      const row = y * w * ch, dst = (s.flip ? h - 1 - y : y) * w * ch;
      out.set(data.subarray(row + dx * ch, row + w * ch), dst);
      out.set(data.subarray(row, row + dx * ch), dst + (w - dx) * ch);
    }
    t = new THREE.DataTexture(out, w, h, s.format, s.type); t.colorSpace = THREE.LinearSRGBColorSpace; t.needsUpdate = true;
  }
  t.mapping = THREE.EquirectangularReflectionMapping;
  return t;
}
function hdriAplica(refazTex = true) {
  const tem = !!hdri.src;
  hBar.classList.toggle('tem', tem);
  if (refazTex) {
    if (hdri.bg) hdri.bg.dispose(); if (hdri.env) hdri.env.dispose();
    hdri.bg = tem ? hdriGirada() : null;
    hdri.env = tem ? pmrem.fromEquirectangular(hdri.bg).texture : null;
  }
  // ground-projected background: the lower half of the image becomes a flat floor at y = 0 (the scene's floor)
  if (hdri.sky) { scene.remove(hdri.sky); hdri.sky.geometry.dispose(); hdri.sky.material.dispose(); hdri.sky = null; }
  const projeta = tem && hdri.fundo && hdri.chao && window.__GPSky;
  if (projeta) {
    const R = Math.min(40, camera.far * 0.8);
    hdri.sky = new window.__GPSky(hdri.bg); hdri.sky.scale.setScalar(R); hdri.sky.radius = R; hdri.sky.height = hdri.alt;
    hdri.sky.position.set(TARGET.x, hdri.alt - 0.01, 0); hdri.sky.name = 'HDRI no chão';
    hdri.sky.material.toneMapped = false; scene.add(hdri.sky);
  }
  scene.background = tem && hdri.fundo && !projeta ? hdri.bg : null;
  if (typeof chaoArea !== 'undefined') chaoArea.visible = !(projeta) && (typeof chaoNaTela === 'undefined' || chaoNaTela);   // the HDRI's own floor replaces the grey floor
  press($h('hd-chao'), hdri.chao); $h('hd-alt').querySelector('output').textContent = String(hdri.alt).replace('.', ',') + ' m';
  scene.backgroundIntensity = hdri.forca / 100;
  scene.environment = tem && hdri.luz ? hdri.env : envPadrao;
  scene.environmentIntensity = tem && hdri.luz ? envIntPadrao * hdri.forca / 100 : envIntPadrao;
  press($h('hd-fundo'), hdri.fundo); press($h('hd-luz'), hdri.luz); press($h('hd-png'), hdri.png);
  $h('hd-giro').querySelector('output').textContent = hdri.giro + '°';
  $h('hd-forca').querySelector('output').textContent = hdri.forca + '%';
  hdNote.textContent = tem ? `${hdri.nome} · ${hdri.src.w}×${hdri.src.h} px${hdri.src.w !== 2 * hdri.src.h ? ' · atenção: o ideal é 2:1 (equirretangular)' : ''}` : 'Sem HDRI. Anexe um arquivo (ou arraste para a cena) ou escolha um dos gerados aqui.';
}
function hdriPronto(tipo) {
  if (!HDRI_PRONTOS[tipo]) return;
  const c = hdriPinta(tipo);
  hdri.src = { canvas: c, w: c.width, h: c.height }; hdri.nome = HDRI_PRONTOS[tipo] + ' (gerado aqui)'; hdri.preset = tipo;
  hdriAplica();
}
async function hdriLoad(file) {
  if (!file) return;
  const ehHdr = /\.hdr$/i.test(file.name);
  if (!ehHdr && !file.type.startsWith('image/')) { hdNote.textContent = 'Esse arquivo não é uma imagem nem um .hdr.'; return; }
  hdNote.textContent = 'Abrindo ' + file.name + '…';
  try {
    if (ehHdr) {
      const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
      const ld = new RGBELoader(); ld.setDataType(THREE.FloatType);
      const r = ld.parse(await file.arrayBuffer());
      hdri.src = { data: r.data, w: r.width, h: r.height, format: THREE.RGBAFormat, type: THREE.FloatType, flip: true };
    } else {
      const url = await new Promise((ok, no) => { const rd = new FileReader(); rd.onload = () => ok(rd.result); rd.onerror = no; rd.readAsDataURL(file); });
      const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
      const c = document.createElement('canvas'); c.width = Math.min(4096, im.naturalWidth); c.height = Math.round(c.width * im.naturalHeight / im.naturalWidth);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      hdri.src = { canvas: c, w: c.width, h: c.height };
    }
    hdri.nome = file.name; hdri.preset = ''; $h('hd-pronto').value = '';
    hdriAplica();
  } catch (e) { console.error(e); hdNote.textContent = 'Não consegui abrir esse HDRI.'; }
}

$h('hd-add').addEventListener('click', () => $h('hd-file').click());
$h('hd-file').addEventListener('change', e => { hdriLoad(e.target.files[0]); e.target.value = ''; });
$h('hd-pronto').addEventListener('change', e => hdriPronto(e.target.value));
$h('hd-fundo').addEventListener('click', () => { hdri.fundo = !hdri.fundo; hdriAplica(false); });
$h('hd-luz').addEventListener('click', () => { hdri.luz = !hdri.luz; hdriAplica(false); });
$h('hd-chao').addEventListener('click', () => { hdri.chao = !hdri.chao; hdriAplica(false); });
$h('hd-alt').querySelector('input').addEventListener('input', e => { hdri.alt = +e.target.value; hdriAplica(false); });
import('three/addons/objects/GroundProjectedSkybox.js').then(m => { window.__GPSky = m.GroundProjectedSkybox; if (hdri.src) hdriAplica(false); }).catch(() => {});
$h('hd-png').addEventListener('click', () => { hdri.png = !hdri.png; hdriAplica(false); });
$h('hd-giro').querySelector('input').addEventListener('input', e => { hdri.giro = +e.target.value; hdriAplica(); });
$h('hd-forca').querySelector('input').addEventListener('input', e => { hdri.forca = +e.target.value; hdriAplica(false); });
$h('hd-del').addEventListener('click', () => { hdri.src = null; hdri.nome = ''; hdri.preset = ''; $h('hd-pronto').value = ''; hdriAplica(); });
// a .hdr dropped on the stage goes here (images still go to the KV, as before)
stage.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f && /\.hdr$/i.test(f.name)) { e.stopImmediatePropagation(); e.preventDefault(); stage.classList.remove('drop'); hdriLoad(f); } }, true);

// PNG: the HDRI background only goes in when "HDRI no PNG" is on (the light on the objects always stays)
{ const _g = grabPNG; grabPNG = function () { const bg = scene.background, sv = hdri.sky?.visible; if (!hdri.png) { scene.background = null; if (hdri.sky) hdri.sky.visible = false; } try { return _g.apply(this, arguments); } finally { scene.background = bg; if (hdri.sky) hdri.sky.visible = sv; } }; }
hdriAplica();
