// ---------- cenas prontas: characters, poses, grid or 3D scenario and camera in one click ----------
// Built from the Pinterest "Camara de fotos 3D" references (shot sheets, angle codes, studio backdrops, storyboards).
// Each one clears the characters, switches to "Só personagens", sets the camera (a grid preset or a 3D scenario
// with its own camera) and places the characters around the look point: [tipo, pose, lateral m, depth m, angle].
const COMPOS_ICO = { familia: '👨‍👩‍👧‍👦', heroi: '🦸', heroi2: '💪', retrato: '🖼️', selfie: '🤳', drone: '🚁', topo: '⬇️', rente: '🐜', estudio: '💡', comemora: '🎉', manequins: '🐟', sala: '🏫', corredor: '🚶', quarto: '🛏️', campo: '⚽', loja: '🏬' };
// Parede amarela de guia (referências das fachadas): só aparece no visualizador, para dar a dimensão e o respiro das bordas.
// Some ao exportar o PNG e ao sair das cenas de fachada.
const guiaAmarela = new THREE.Mesh(new THREE.PlaneGeometry(600, 300), new THREE.MeshBasicMaterial({ color: 0xfff200, toneMapped: false, fog: false }));
guiaAmarela.name = 'guia_amarela'; guiaAmarela.visible = false; guiaAmarela.renderOrder = -10;
function guiaAmarelaPor(on, tam) {
  guiaAmarela.visible = false; if (!on) return;
  const s = lojaVar[tam]?.parent; if (!s) return;
  s.add(guiaAmarela); guiaAmarela.position.set(0, 60, FACH_Z - (FACH[tam]?.D || 14) - 3); guiaAmarela.rotation.set(0, 0, 0); guiaAmarela.visible = true;
}
{ const _g = grabPNG; grabPNG = function () { const v = guiaAmarela.visible; guiaAmarela.visible = false; try { return _g.apply(this, arguments); } finally { guiaAmarela.visible = v; } }; }
const COMPOS_CURTO = { familia: 'Família', heroi: 'Herói gigante', heroi2: 'Dupla herói', retrato: 'Retrato', selfie: 'Selfie', drone: 'Drone', topo: 'Visto de cima', rente: 'Do chão', estudio: 'Estúdio', comemora: 'Festa', manequins: 'Manequins', sala: 'Sala de aula', corredor: 'Corredor', quarto: 'Quarto', campo: 'Futebol', loja: 'Loja Atacadão' };
const COMPOS = {
  familia:   { nome: 'Família · 3/4 clássico', grid: 'dois', pers: [['homem', 'cintura', -0.95, 0.1, '34'], ['mulher', 'acenando', 0, 0.35, 'frente'], ['c8', 'apontando', 0.85, 0, '34e'], ['c4', 'pulando', 1.5, -0.2, 'frente']] },
  heroi:     { nome: 'Herói · vista de verme', grid: 'verme', pers: [['homem', 'cintura', 0, 0, 'frente']] },
  heroi2:    { nome: 'Herói · contra-plongée leve', grid: 'heroi', pers: [['mulher', 'cruzados', -0.45, 0, '34'], ['homem', 'cintura', 0.45, 0.25, '34e']] },
  retrato:   { nome: 'Retrato · 85 mm', grid: 'retrato', pers: [['mulher', 'pensando', 0, 0, '34']] },
  selfie:    { nome: 'Selfie em dupla · 50 mm', grid: 'dois50', pers: [['mulher', 'selfie', 0, 0, 'frente'], ['c8', 'acenando', 0.55, 0.2, 'frente']] },
  drone:     { nome: 'Vista de drone · acenando para cima', grid: 'drone', pers: [['homem', 'olhacima', -0.6, 0, 'frente'], ['mulher', 'acenando', 0.3, 0.2, 'frente'], ['c8', 'pulando', 0.9, -0.4, 'frente']] },
  topo:      { nome: 'Top-down · grupo', grid: 'topo', pers: [['homem', 'pe', -0.6, 0.3, 'frente'], ['mulher', 'cruzados', 0.5, 0.4, '34e'], ['c4', 'agachado', 0, -0.5, 'frente']] },
  rente:     { nome: 'Nível do chão · crianças', grid: 'rente', pers: [['c8', 'agachado', -0.35, 0, '34'], ['c4', 'apontando', 0.45, 0.4, '34e']] },
  ratinho:   { nome: 'Merchan - Ratinho · mesa de boteco', cen: 'ratinho', pers: [['homem', 'sentado', 0, 0, 'frente', { seatY: 0.46, at: [0.6, -0.3] }], ['homem', 'sentado', 0, 0, '34e', { seatY: 0.42, at: [0.53, 0.55] }]] },
  ratinho2:  { nome: 'Merchan - Ratinho · em pé', cen: 'ratinho', pers: [['homem', 'pe', 0, 0, '34', { at: [0.3, -0.75] }], ['homem', 'cintura', 0, 0, '34e', { at: [0.3, 0.85] }]] },
  estudio:   { nome: 'Estúdio infinito · dupla', cen: 'estudio', pers: [['mulher', 'cruzados', -0.45, 0, '34'], ['homem', 'pensando', 0.5, 0.5, '34e']] },
  comemora:  { nome: 'Comemoração · piso radial', cen: 'radial', pers: [['homem', 'pulando', -0.9, 0.3, 'frente'], ['mulher', 'pulando', 0, 0, 'frente'], ['c8', 'pulando', 0.85, 0.3, 'frente']] },
  manequins: { nome: 'Manequins · caixa olho de peixe', cen: 'caixa', pers: [['homem', 'olhacima', 0.4, -1.1, 'frente'], ['homem', 'cintura', -0.3, 0.6, '34'], ['homem', 'pe', 1.1, 1.6, '34e'], ['homem', 'cruzados', -1.3, 2.2, 'frente']] },
  sala:      { nome: 'Sala de aula · mangá', cen: 'sala', pers: [['c8', 'apontando', 0, 0, '34'], ['c8', 'pensando', -1, 1, '34e'], ['c4', 'acenando', 1.1, 0.6, 'frente']] },
  corredor:  { nome: 'Corredor de vidro · andando', cen: 'corredor', pers: [['homem', 'andando', -0.4, 1.5, 'frente'], ['mulher', 'andando', 0.45, 3, 'frente']] },
  quarto:    { nome: 'Quarto · linha do olho baixa', cen: 'quarto', pers: [['c8', 'agachado', 0, 0, '34'], ['mulher', 'olhacima', 1, 1, '34e']] },
  loja:      { nome: 'Loja Atacadão · fachada 3/4', grid: 'loja', loja: 'G', giro: 28, pers: [] },
  fachaF:    { nome: 'Fachada Filmes · logo e faixa (16:9)', fach: 'F', prop: '16:9', lente: 25.8, k: 1, cam: [-13.998, 4.363, 10.178], alvo: [-7.483, 5.026, 0], pers: [] },
  fachaQ:    { nome: 'Fachada vertical · A grande (9:16)', fach: 'Q', prop: '9:16', lente: 30.2, k: 1, cam: [-8.121, 6.049, 8.082], alvo: [-6.065, 7.845, 0], pers: [] },
  campo:     { nome: 'Campo · storyboard correndo', cen: 'campo', pers: [['homem', 'correndo', 0.2, 0, 'lado'], ['c8', 'correndo', -0.8, 3, 'lado'], ['c8', 'correndo', 1.2, 4.5, 'lado']] },
};
{
  const bar = document.createElement('div');
  bar.className = 'bar'; bar.id = 'g-prontas';
  bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Cenas prontas');
  const opt = ks => ks.map(k => `<option value="${k}">${COMPOS[k].nome}</option>`).join('');
  bar.innerHTML = `<span class="label">Cenas prontas</span>
    <select id="cp-sel" aria-label="Cena pronta"><option value="">Escolher cena…</option>
      <optgroup label="Ângulos de câmera">${opt(Object.keys(COMPOS).filter(k => COMPOS[k].grid && !COMPOS[k].loja))}</optgroup>
      <optgroup label="Cenários 3D">${opt(Object.keys(COMPOS).filter(k => COMPOS[k].cen || COMPOS[k].loja || COMPOS[k].fach))}</optgroup>
    </select>
    <span class="note" id="cp-note" aria-live="polite">Troca as pessoas da cena e já ajusta a câmera e o fundo.</span>`;
  document.querySelector('.bar[aria-label="Modelo"]').before(bar);
  const sel = bar.querySelector('#cp-sel'), nt = bar.querySelector('#cp-note');
  sel.addEventListener('change', () => { const k = sel.value; if (!k) return; aplicarCompo(k); sel.value = ''; });
  function aplicarCompo(k) {
    const C = COMPOS[k];
    if (grid.camLock) { nt.textContent = 'Solte o cadeado da câmera para usar uma cena pronta.'; return; }
    guiaAmarelaPor(false);
    for (const p of [...state.pers]) persDel(p.k);
    if (state.modelo !== 'pers') setModelo('pers');
    if (C.fach) {                                                        // fachada com câmera e proporção da referência
      setLojaTam(C.fach); if (!state.comLoja) setComLoja(true);
      const pb = [...propBtns].find(b => b.dataset.prop === C.prop); if (pb && !pb.disabled) pb.click();
      guiaAmarelaPor(true, C.fach);
      setTimeout(() => { fachAngulo(C); }, 150);
      nt.textContent = C.nome + '. O fundo amarelo e a parte branca de baixo ficam para o Photoshop.'; return;
    }
    if (C.loja) { setLojaTam(C.loja); if (!state.comLoja) setComLoja(true); }      // the store first (it frames itself), the grid right after
    else if (state.comLoja) setComLoja(false);
    if (C.grid) {
      if (cena.tipo !== 'nenhum') { cena.tipo = 'nenhum'; buildCena(); syncCenaUI(); saveCena(); }
      const poe = () => { gTpl.value = C.grid; gTpl.dispatchEvent(new Event('change')); };
      if (C.loja) setTimeout(() => {
        poe(); selectCart('loja');
        // turn the store so its front shows at C.giro degrees from the camera (left side wall in view)
        const { f, r } = camFrame(), a = (C.giro || 30) * D2R, d = f.clone().multiplyScalar(-Math.cos(a)).addScaledVector(r, Math.sin(a));
        placeCart(undefined, undefined, Math.atan2(-d.z, d.x)); syncCart();
      }, 30); else poe();
    } else {
      if (grid.on) gOn.click();
      cena.tipo = C.cen; buildCena(); syncCenaUI(); saveCena(); cenaCamera();
    }
    const { r, f } = camFrame();
    for (const [tipo, pose, off, dep, view, o] of C.pers) {
      const p = persAdd(tipo, pose); if (!p) break;
      if (o && o.seatY) { p.seatY = o.seatY; persBuild(p); }
      selectCart(p.k);
      if (o && o.at) placeCart(TARGET.x + o.at[0], o.at[1], 0);          // fixed spot in the set (a chair)
      else placeCart(TARGET.x + r.x * off + f.x * dep, r.z * off + f.z * dep, 0);
      faceCart(view);
    }
    if (state.pers[0]) selectCart(state.pers[0].k);
    updModeloUI(); syncCart(); sunFollow();
    nt.textContent = C.pers.length ? C.nome + ' · ' + C.pers.length + (C.pers.length > 1 ? ' personagens' : ' personagem') + '. Ajuste cada um no menu dele.' : C.nome + '. Coloque pessoas ou objetos na frente da loja.';
  }
}
// depuração: aplica uma câmera de fachada, renderiza e devolve os pixels reduzidos (para casar com a referência)
window.__fachShot = function (c, w, h) {
  fachAngulo(c); renderer.render(scene, camera);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(renderer.domElement, 0, 0, w, h);
  return x.getImageData(0, 0, w, h).data;
};
