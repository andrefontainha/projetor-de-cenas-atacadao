// ---------- Luz dentro da loja (pedido do André, 11/12/2026) ----------
// Controles no menu Luz: acender/apagar as luminárias internas, força (0–200%) e cor (fria → quente).
// Funciona por cima do esquema da loja (Dia / Tarde / Nublado / Noite): lojaLuz aplica o esquema e
// em seguida estes ajustes. Também entra no Descritivo para IA quando a loja está na cena.
const luzInt = { acesa: true, forca: 100, temp: 0 };
const _corFria = new THREE.Color(0xf3f8ff), _corQuente = new THREE.Color(0xffc283);
const luzIntCor = () => _corFria.clone().lerp(_corQuente, luzInt.temp / 100);
const luzIntNomeCor = (pt) => luzInt.temp < 25 ? (pt ? 'branca fria' : 'cool white') : luzInt.temp < 65 ? (pt ? 'branca neutra' : 'neutral white') : (pt ? 'amarelada quente' : 'warm yellowish');
function luzInternaAplica() {
  const L = LUZ_LOJA[luzModo] || LUZ_LOJA.dia, k = luzInt.acesa ? luzInt.forca / 100 : 0, cor = luzIntCor();
  for (const p of INT_DENTRO) { p.intensity = p.userData.base * L.luzDentro * k; p.color.copy(cor); p.visible = k > 0; }
  // brilho próprio dos materiais de dentro: apagado fica só a luz que entra pelo vidro
  for (const m of INT_MATS) m.emissiveIntensity = Math.min(0.62 * Math.max(1, k), m.userData.k0 * L.dentro * k);
  thKey = '';
}
{
  const _l = lojaLuz;
  lojaLuz = function () { _l.apply(this, arguments); luzInternaAplica(); };
  const bar = document.getElementById('c-luz');
  if (bar) {
    bar.insertAdjacentHTML('beforeend',
      '<span class="sub">Luz dentro da loja</span>'
      + '<button id="luz-int-on" aria-pressed="true" title="Acender ou apagar as luminárias de dentro da loja">Luzes acesas</button>'
      + '<label class="rng" id="luz-int-forca" title="Força das luminárias de dentro da loja">Força <input type="range" min="0" max="200" step="5" value="100"><output>100%</output></label>'
      + '<label class="rng" id="luz-int-cor" title="Cor da luz de dentro: fria (branca azulada) até quente (amarelada)">Cor <input type="range" min="0" max="100" step="5" value="0"><output>Fria</output></label>');
    const on = document.getElementById('luz-int-on');
    const fz = document.querySelector('#luz-int-forca input'), fzO = document.querySelector('#luz-int-forca output');
    const cr = document.querySelector('#luz-int-cor input'), crO = document.querySelector('#luz-int-cor output');
    const muda = () => { luzInternaAplica(); try { dsAtualiza(); } catch (e) {} };
    on.addEventListener('click', () => {
      luzInt.acesa = !luzInt.acesa; on.setAttribute('aria-pressed', luzInt.acesa ? 'true' : 'false');
      on.textContent = luzInt.acesa ? 'Luzes acesas' : 'Luzes apagadas'; muda();
    });
    fz.addEventListener('input', () => { luzInt.forca = +fz.value; fzO.textContent = fz.value + '%'; muda(); });
    cr.addEventListener('input', () => {
      luzInt.temp = +cr.value; crO.textContent = luzInt.temp < 25 ? 'Fria' : luzInt.temp < 65 ? 'Neutra' : 'Quente'; muda();
    });
  }
  // descritivo: uma linha sobre a luz de dentro quando a loja aparece
  const _d = dsTexto;
  dsTexto = function (lang) {
    const t = _d.apply(this, arguments);
    if (typeof lojaRoot === 'undefined' || !lojaRoot || !lojaRoot.visible) return t;
    const pt = lang !== 'en';
    const linha = !luzInt.acesa
      ? (pt ? 'Interior da loja com as luminárias apagadas: só a luz que entra pelo vidro.' : 'Store interior with the fixtures switched off: only the light coming through the glass.')
      : (pt ? 'Interior da loja aceso, luz ' + luzIntNomeCor(true) + ', intensidade ' + luzInt.forca + '% do normal, visível através do vidro.'
            : 'Store interior lit, ' + luzIntNomeCor(false) + ' light at ' + luzInt.forca + '% of normal, visible through the glass.');
    return t + '\n' + linha;
  };
}
