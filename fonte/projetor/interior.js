// ---------- interior visto pelo vidro da loja Atacadão (lojas G/M/P e fachadas F/Q/S) ----------
// Baseado nas fotos de loja Atacadão: galpão claro, teto branco com vigas, fileiras contínuas de luminárias e tubos
// vermelhos de sprinkler; piso de concreto polido; porta-paletes com montantes creme e longarinas laranja (embaixo,
// prateleiras de produtos coloridos; em cima, paletes com fardos e caixas); caixas de pagamento verdes com esteira preta,
// monitor e placa azul numerada; hortifrúti em bancas laranja de pé verde; banners verticais verdes pendurados
// (Hortifruti, Frutas, Legumes, Verduras, Ovos); placa "Caixa até 20 volumes"; palete de caixas brancas com base laranja;
// placas amarelas de preço; placa azul SAÍDA. Tudo em coordenadas locais (frente do vidro em z = z0, olhando +z).
const INT_COR = {
  piso: 0xc8ccc0, parede: 0xf2f1ec, teto: 0xf4f4f0, viga: 0xe4e4df, cano: 0xc0392b, creme: 0xe8dba6,
  laranja: 0xf26a1b, verde: 0x1e8a3c, verdeEsc: 0x14612a, preto: 0x26282c, azul: 0x1f4fb0, madeira: 0xb98a55,
  caixa: [0xc9a26b, 0xd8b884, 0xb88f5a, 0xe2c79a, 0xa97f4c],
  fardo: [0x5b626b, 0x737a83, 0x8d939a, 0x4c5560, 0x9aa3ab],
  produto: [0xd7262e, 0xf5c518, 0x1f64c8, 0xffffff, 0x2f9e44, 0xf26a1b, 0x7b3fa0, 0xe94e77, 0x8a5a2b, 0x22a6b3],
  fruta: [0xf3c623, 0xe8a317, 0x7cb342, 0x3f8f2f, 0xef6c00, 0xc62828, 0xffd54f, 0x9ccc65],
};
const intMat = (cor, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: cor, roughness: 0.8, metalness: 0 }, o));
// material "aceso" (um pouco de brilho próprio): a loja por dentro é clara como na foto
const INT_MATS = [];
const intLit = (cor, k = 0.18, o = {}) => { const m = intMat(cor, Object.assign({ emissive: new THREE.Color(cor), emissiveIntensity: k }, o)); m.userData.k0 = k; INT_MATS.push(m); return m; };
const intPreco = n => INT_PRECOS[((n % 10) + 10) % 10];
const INT_PRECOS = ['16,00', '20,00', '14,90', '15,90', '24,90', '13,90', '18,90', '9,99', '22,90', '11,49'];
const intTexCache = {};
function intTex(chave, w, h, desenha) {
  if (intTexCache[chave]) return intTexCache[chave];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  desenha(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (intTexCache[chave] = t);
}
const intFonte = (peso, px) => `${peso} ${px}px Archivo, Arial, sans-serif`;
function intPrecoTex(p) {               // placa amarela: faixa "OFERTA" + preço grande em vermelho
  return intTex('preco' + p, 256, 320, (g, w, h) => {
    g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8401c'; g.fillRect(0, 0, w, 62);
    g.fillStyle = '#fff'; g.font = intFonte(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('OFERTA', w / 2, 33);
    g.fillStyle = '#c8102e'; g.font = intFonte(800, 30); g.fillText('R$', w / 2, 100);
    const [r, c] = p.split(',');
    g.font = intFonte(900, 120); g.textAlign = 'right'; g.fillText(r, w / 2 + 34, 196);
    g.font = intFonte(900, 54); g.textAlign = 'left'; g.fillText(c, w / 2 + 40, 166);
    g.fillStyle = '#5a4a00'; g.font = '500 22px Inter, Arial, sans-serif'; g.textAlign = 'center'; g.fillText('cada', w / 2, 278);
  });
}
function intPlacaAzul(txt, seta) {      // ENTRADA / SAÍDA: azul com borda branca
  return intTex('azul' + txt, 512, 128, (g, w, h) => {
    g.fillStyle = '#0f3a8c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = '#fff'; g.font = intFonte(800, 74); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, w / 2 + (seta ? 40 : 0), h / 2 + 4);
    if (seta) { g.beginPath(); g.moveTo(40, h / 2); g.lineTo(100, h / 2 - 34); g.lineTo(100, h / 2 + 34); g.fill(); g.fillRect(96, h / 2 - 12, 40, 24); }
  });
}
const intEntradaTex = () => intPlacaAzul('ENTRADA');
function intBannerTex(txt, i) {         // banner vertical do hortifrúti: verde, borda laranja, frutas no alto, texto em pé
  return intTex('banner' + txt, 160, 640, (g, w, h) => {
    g.fillStyle = '#f26a1b'; g.beginPath(); g.roundRect(0, 0, w, h, 70); g.fill();
    g.fillStyle = '#1e8a3c'; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 60); g.fill();
    const cores = ['#f3c623', '#ef6c00', '#c62828', '#7cb342', '#ffd54f', '#3f8f2f'];
    for (let k = 0; k < 14; k++) { g.fillStyle = cores[(k + i) % cores.length]; g.beginPath(); g.arc(30 + (k * 37) % 100, 40 + Math.floor(k / 3) * 30 + (k % 2) * 8, 22, 0, 7); g.fill(); }
    g.save(); g.translate(w / 2, h * 0.64); g.rotate(-Math.PI / 2);
    g.fillStyle = '#fff'; g.font = intFonte(900, txt.length > 8 ? 56 : 68); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4);
    g.restore();
  });
}
function intCaixaVolTex() {             // "Caixa até 20 volumes"
  return intTex('cx20', 256, 512, (g, w, h) => {
    g.fillStyle = '#f26a1b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#14612a'; g.fillRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#ffd21f'; g.font = intFonte(900, 52); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('Caixa até', w / 2, 70); g.font = intFonte(900, 64); g.fillText('20 volumes', w / 2, 140);
    g.fillStyle = '#fff'; g.font = intFonte(700, 30);
    ['1 volume', '1 volume', '1 volume'].forEach((t, k) => { g.fillStyle = ['#c62828', '#c62828', '#b98a55'][k]; g.fillRect(w / 2 - 40, 196 + k * 84, 80, 40); g.fillStyle = '#fff'; g.fillText(t, w / 2, 256 + k * 84); });
    g.fillStyle = '#ffd21f'; g.beginPath(); g.moveTo(w / 2 - 50, 440); g.lineTo(w / 2 + 50, 440); g.lineTo(w / 2, 495); g.fill();
  });
}
function intNumTex(n) {                 // placa azul do número do caixa
  return intTex('num' + n, 128, 128, (g, w, h) => {
    g.fillStyle = '#1f4fb0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff'; g.font = intFonte(900, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n).padStart(2, '0'), w / 2, h / 2 + 4);
  });
}
// blocos (caixas, produtos, fardos) e frutas como InstancedMesh: milhares de peças em poucos draw calls
function intInst(lista, geo, k = 0.16, o = {}) {
  if (!lista.length) return null;
  const mat = intLit(0xffffff, k, Object.assign({ roughness: 0.75 }, o));
  const im = new THREE.InstancedMesh(geo, mat, lista.length), m4 = new THREE.Matrix4(), cor = new THREE.Color();
  lista.forEach(([x, y, z, sx, sy, sz, c], i) => { m4.makeScale(sx, sy, sz).setPosition(x, y, z); im.setMatrixAt(i, m4); im.setColorAt(i, cor.setHex(c)); });
  im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  return im;
}
let intSeed = 7; const intRnd = () => ((intSeed = (intSeed * 16807) % 2147483647) / 2147483647);
const intPick = a => a[Math.floor(intRnd() * a.length)];
/**
 * Monta o interior. o = { z0, x0, x1, h (altura do vão de vidro), d (profundidade), teto, portas: [x...], entradaY, zEntrada, luzes }
 */
function lojaInterior(o) {
  intSeed = 7;
  const g = new THREE.Group(); g.name = 'interior';
  const { z0, x0, x1, d } = o, w = x1 - x0, xc = (x0 + x1) / 2, teto = o.teto, zf = z0 - d, alto = teto > 6;
  const box = (sx, sy, sz, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat); m.position.set(x, y, z); g.add(m); return m; };
  const placa = (sx, sy, mat, x, y, z, duplo) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), mat); m.position.set(x, y, z); g.add(m);
    if (duplo) { const v = m.clone(); v.rotation.y = Math.PI; v.position.z -= 0.02; g.add(v); } return m; };
  const blocos = [], frutas = [];
  const preto = intMat(INT_COR.preto, { roughness: 0.45 }), fio = intMat(0x777777);
  const pendura = (x, yBaixo, z) => box(0.012, Math.max(0.05, teto - yBaixo), 0.012, fio, x, (teto + yBaixo) / 2, z);

  // ---- galpão: piso polido, paredes e teto claros
  box(w, 0.04, d, intLit(INT_COR.piso, 0.12, { roughness: 0.16, metalness: 0.05 }), xc, 0.02, z0 - d / 2);
  box(w, teto, 0.1, intLit(INT_COR.parede, 0.22), xc, teto / 2, zf);
  for (const x of [x0, x1]) box(0.1, teto, d, intLit(INT_COR.parede, 0.22), x, teto / 2, z0 - d / 2);
  box(w, 0.08, d, intLit(INT_COR.teto, 0.25), xc, teto, z0 - d / 2);
  // ---- teto: vigas brancas, tubos vermelhos de sprinkler e fileiras contínuas de luminárias
  const viga = intLit(INT_COR.viga, 0.2), cano = intLit(INT_COR.cano, 0.2, { roughness: 0.5 });
  const lum = new THREE.MeshBasicMaterial({ color: 0xffffff }); lum.userData.luminaria = true;
  const passo = alto ? 2.2 : 1.6;
  const yLuz = Math.min(teto - (alto ? 0.9 : 0.35), o.h - 0.55);                         // abaixo do topo do vidro: as fileiras aparecem de fora
  for (let z = z0 - 0.9, k = 0; z > zf + 0.4; z -= passo, k++) {
    box(w, 0.06, 0.16, lum, xc, yLuz, z);                                                 // fileira de luz de ponta a ponta
    if (k % 2 === 0) box(w, alto ? 0.5 : 0.2, 0.14, viga, xc, teto - (alto ? 0.25 : 0.1), z - passo / 2);
    if (k % 3 === 1) box(w, 0.07, 0.07, cano, xc, teto - (alto ? 0.6 : 0.22), z - passo * 0.3);
  }
  if (alto) for (let x = x0 + 4; x < x1 - 2; x += 8) for (let z = z0 - 0.9; z > zf + 0.4; z -= passo) pendura(x, yLuz, z);

  // ---- porta-paletes no fundo: montantes creme, longarinas laranja; embaixo prateleiras de produtos, em cima paletes
  const creme = intLit(INT_COR.creme, 0.2, { metalness: 0.2, roughness: 0.5 }), lar = intLit(INT_COR.laranja, 0.22, { metalness: 0.15, roughness: 0.45 });
  const prat = intLit(0xd9d9d4, 0.18, { metalness: 0.3, roughness: 0.5 });
  const vao = 2.7, prof = 1.1, zr = zf + 0.25 + prof;                                     // zr = face da frente
  const baseP = alto ? 2.15 : Math.min(1.6, teto * 0.42);                                 // primeira longarina (acima das prateleiras)
  const niveis = [baseP]; for (let y = baseP + 1.6; y < teto - 1.4; y += 1.6) niveis.push(y);
  const altRack = Math.min(teto - 0.3, niveis[niveis.length - 1] + 1.45);
  const n = Math.max(1, Math.floor((w - 0.6) / vao)), x0r = xc - n * vao / 2;
  for (let i = 0; i <= n; i++) for (const dz of [0, -prof]) box(0.1, altRack, 0.08, creme, x0r + i * vao, altRack / 2, zr + dz);
  for (let i = 0; i < n; i++) {
    const xa = x0r + i * vao + vao / 2;
    // prateleiras de gôndola embaixo, cheias de produtos coloridos
    const prats = alto ? [0.12, 0.72, 1.32] : [0.1, baseP * 0.5];
    for (const y of prats) {
      box(vao - 0.12, 0.03, prof - 0.1, prat, xa, y, zr - prof / 2);
      const hp = Math.min(0.48, (alto ? 0.6 : baseP * 0.5) - 0.1);
      for (let x = xa - vao / 2 + 0.12; x < xa + vao / 2 - 0.2;) {
        const lw = 0.16 + intRnd() * 0.22, lh = hp * (0.55 + intRnd() * 0.45), c = intPick(INT_COR.produto);
        if (intRnd() > 0.06) blocos.push([x + lw / 2, y + 0.015 + lh / 2, zr - prof / 2 + 0.05, lw - 0.015, lh, prof - 0.3, c]);
        x += lw;
      }
    }
    // longarinas laranja e paletes em cima: fardos plásticos (cinza) ou caixas de papelão
    for (const y of niveis) {
      for (const dz of [0, -prof]) box(vao - 0.1, 0.13, 0.07, lar, xa, y, zr + dz);
      const hMax = (niveis[niveis.indexOf(y) + 1] ?? altRack) - y - 0.3;
      for (let k = 0; k < 2; k++) {
        if (intRnd() < 0.1) continue;
        const bw = vao / 2 - 0.12, bh = Math.min(hMax, 0.95 + intRnd() * 0.45), fardo = intRnd() < 0.5;
        const cor = fardo ? intPick(INT_COR.fardo) : intPick(INT_COR.caixa);
        const xb = xa - vao / 4 + k * vao / 2;
        blocos.push([xb, y + 0.07 + 0.06, zr - prof / 2, bw, 0.12, prof - 0.1, INT_COR.madeira]);      // palete de madeira
        const lin = Math.max(1, Math.round(bh / (fardo ? 0.32 : 0.42))), col = fardo ? 4 : 3;
        for (let l = 0; l < lin; l++) for (let c = 0; c < col; c++)
          blocos.push([xb - bw / 2 + bw / col * (c + 0.5), y + 0.19 + bh / lin * (l + 0.5), zr - prof / 2, bw / col - 0.025, bh / lin - 0.025, prof - 0.12,
            fardo && intRnd() < 0.25 ? intPick(INT_COR.produto) : cor]);
      }
    }
    // placa amarela de preço na primeira longarina
    if (i % 2 === 0) placa(0.5, 0.62, intLit(0xffffff, 0.3, { map: intPrecoTex(intPreco(i)), roughness: 0.6 }), xa, baseP - 0.42, zr + 0.06);
  }

  // ---- frente: caixas de pagamento à esquerda (perpendiculares ao vidro), hortifrúti à direita
  const zFrente = z0 - 0.9, fundoLivre = zr + 0.9;                                     // faixa útil entre o vidro e o porta-paletes
  const verde = intLit(INT_COR.verde, 0.2, { roughness: 0.4 }), esteira = intMat(0x1d1f22, { roughness: 0.6 });
  const xDiv = x0 + w * (w > 14 ? 0.55 : 0.5);
  const cxComp = Math.min(2.6, Math.max(1.4, (zFrente - fundoLivre) * 0.45));
  let num = 1;
  for (let x = x0 + 1.3; x < xDiv - 0.8; x += 2.3, num++) {
    const zc = zFrente - cxComp / 2;
    box(0.75, 0.88, cxComp, verde, x, 0.44, zc);
    box(0.62, 0.05, cxComp - 0.1, esteira, x, 0.9, zc);
    box(0.05, 0.4, 0.05, preto, x - 0.33, 1.1, zc - cxComp * 0.25);
    const mon = box(0.05, 0.3, 0.42, preto, x - 0.33, 1.42, zc - cxComp * 0.25); mon.rotation.z = 0.15;
    box(0.5, 0.06, 0.5, preto, x - 0.7, 0.5, zc + 0.1);                                  // cadeira do operador
    if (alto || teto > 3.6) {                                                              // poste branco com o número em azul
      box(0.05, Math.min(2.6, teto - 0.5), 0.05, intLit(0xffffff, 0.2), x + 0.42, Math.min(2.6, teto - 0.5) / 2, zc + cxComp / 2);
      placa(0.42, 0.42, intLit(0xffffff, 0.3, { map: intNumTex(num) }), x + 0.42, Math.min(2.6, teto - 0.5) - 0.1, zc + cxComp / 2 + 0.04);
    }
  }
  // placa "Caixa até 20 volumes" e "SAÍDA" penduradas sobre os caixas
  const hB = Math.min(2.4, teto * 0.34), yB = Math.min(o.h - 0.4, teto - 0.4) - hB / 2;
  if (xDiv - x0 > 4) {
    const cx = x0 + (xDiv - x0) * 0.6, cz = zFrente - cxComp - 0.4;
    placa(hB * 0.5, hB, intLit(0xffffff, 0.3, { map: intCaixaVolTex(), side: THREE.DoubleSide }), cx, yB, cz); pendura(cx, yB + hB / 2, cz);
    const sx = x0 + 1.6, sz = zFrente - 0.3, sy = Math.min(o.h - 0.5, teto - 0.6);
    placa(1.6, 0.4, intLit(0xffffff, 0.3, { map: intPlacaAzul('SAÍDA', true) }), sx, sy, sz, true); pendura(sx, sy + 0.2, sz);
  }
  // hortifrúti: bancas laranja com pés verdes, montes de frutas e banners verticais verdes
  const banca = intLit(INT_COR.laranja, 0.22, { roughness: 0.5 }), pe = intLit(INT_COR.verdeEsc, 0.15);
  const nomes = ['Hortifruti', 'Frutas', 'Legumes', 'Verduras', 'Ovos'];
  let bi = 0;
  for (let z = zFrente - 0.6, r = 0; z > fundoLivre + 0.6; z -= 2.2, r++) {
    for (let x = xDiv + 1.6 + (r % 2) * 0.7; x < x1 - 1.2; x += 3.0) {
      const bw = 2.2, bd = 1.1, by = 0.8;
      box(bw, 0.12, bd, banca, x, by, z);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.06, by, 0.06, pe, x + sx * (bw / 2 - 0.1), by / 2, z + sz * (bd / 2 - 0.1));
      // monte de frutas em "pirâmide": 2 a 3 cores por banca
      const cores = [intPick(INT_COR.fruta), intPick(INT_COR.fruta), intPick(INT_COR.fruta)];
      for (let c = 0; c < 9; c++) for (let l = 0; l < 4; l++) {
        const fx = x - bw / 2 + 0.15 + c * (bw - 0.3) / 8, fz = z - bd / 2 + 0.15 + l * (bd - 0.3) / 3;
        const monte = 0.12 + 0.18 * Math.sin(Math.PI * (l + 0.5) / 4);
        frutas.push([fx, by + 0.06 + monte, fz, 0.17, 0.15 + monte * 0.4, 0.17, cores[Math.floor(c / 3)]]);
      }
      // preço amarelo espetado na banca
      if (intRnd() < 0.6) placa(0.32, 0.4, intLit(0xffffff, 0.3, { map: intPrecoTex(intPreco(bi + 3)) }), x + bw / 2 - 0.3, by + 0.5, z + bd / 2);
      bi++;
    }
  }
  for (let i = 0, x = xDiv + 1.2; x < x1 - 0.8 && i < 5; x += Math.max(2.4, (x1 - xDiv) / 4.2), i++) {   // banners pendurados
    const bz = zFrente - 1.2 - (i % 2) * 1.6, bh = hB * 1.25, by = Math.min(o.h - 0.3, teto - 0.3) - bh / 2;
    placa(bh / 4, bh, intLit(0xffffff, 0.3, { map: intBannerTex(nomes[i], i), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), x, by, bz);
    pendura(x, by + bh / 2, bz);
  }
  // palete de caixas brancas com base laranja, perto do vidro entre caixas e hortifrúti
  if (w > 9) {
    const px = xDiv + 0.2, pz = zFrente - 0.4;
    box(1.6, 0.25, 1.1, banca, px, 0.13, pz);
    for (let l = 0; l < 4; l++) for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++)
      if (!(l === 3 && a === 2)) blocos.push([px - 0.52 + a * 0.52, 0.25 + 0.17 + l * 0.34, pz - 0.26 + b * 0.52, 0.5, 0.32, 0.5, 0xf6f6f2]);
  }
  // pilhas de caixas de papelão no corredor (como os paletes de promoção da foto)
  for (let i = 0; i < Math.min(4, Math.floor(w / 8)); i++) {
    const px = x0 + 2 + i * (w - 4) / Math.max(1, Math.min(4, Math.floor(w / 8)) - 1 || 1), pz = fundoLivre + 0.5;
    if (pz > zFrente - cxComp - 0.8) break;
    const cor = intPick(INT_COR.caixa);
    blocos.push([px, 0.07, pz, 1.2, 0.14, 1.0, INT_COR.madeira]);
    for (let l = 0; l < 3; l++) for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++)
      blocos.push([px - 0.29 + a * 0.58, 0.14 + 0.21 + l * 0.42, pz - 0.24 + b * 0.48, 0.56, 0.4, 0.46, cor]);
  }
  const bl = intInst(blocos, new THREE.BoxGeometry(1, 1, 1), 0.14); if (bl) g.add(bl);
  const fr = intInst(frutas, new THREE.IcosahedronGeometry(0.5, 0), 0.2, { roughness: 0.55, flatShading: true }); if (fr) g.add(fr);

  // ---- placas azuis "ENTRADA" sobre as portas, do lado de fora
  for (const x of o.portas || []) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshStandardMaterial({ map: intEntradaTex(), roughness: 0.5, emissive: 0xffffff, emissiveMap: intEntradaTex(), emissiveIntensity: 0.25 }));
    const ze = o.zEntrada ?? z0 + 0.3;
    pl.position.set(x, o.entradaY, ze); g.add(pl);
    const verso = pl.clone(); verso.rotation.y = Math.PI; verso.position.z -= 0.02; g.add(verso);
    for (const s of [-1.2, 1.2]) box(0.02, 0.5, 0.02, preto, x + s, o.entradaY + 0.62, ze);
  }
  // ---- iluminação interna: luz fria das luminárias, sempre acesa (a loja está aberta), sem sombra
  const nl = Math.max(1, Math.round(w / 11)), filas = d > 6 ? [0.3, 0.72] : [0.5];
  for (const f of filas) for (let i = 0; i < nl; i++) {
    const p = new THREE.PointLight(0xf3f8ff, 0, Math.max(10, d * 1.4), 1.6);
    p.position.set(x0 + w * (i + 0.5) / nl, teto - (alto ? 1.2 : 0.5), z0 - d * f); p.userData.base = alto ? 38 : 16;
    g.add(p); INT_DENTRO.push(p);
  }
  // luzes do esquema de iluminação (acendem em "Fim de tarde" e "Noite"): pontos quentes sob a marquise / na frente do vidro
  for (const [x, y, z] of o.luzes || []) {
    const p = new THREE.PointLight(0xffdcaa, 0, 0, 2); p.position.set(x, y, z); p.visible = false; g.add(p); INT_PONTOS.push(p);
  }
  g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  lojaLuz(luzModo);
  return g;
}

// ---------- esquema de iluminação da loja: Dia / Fim de tarde / Noite ----------
// Muda o sol (força e cor), a luz ambiente, o brilho do interior, as luminárias da marquise e acende pontos de luz quentes.
const INT_PONTOS = [], INT_DENTRO = [];
const LUZ_LOJA = {
  dia:   { nome: 'Dia',                    sol: 1.00, solCor: 0xffffff, env: 1.00, dentro: 1.0, luzDentro: 1.0, teto: 1.5, pontos: 0 },
  tarde: { nome: 'Fim de tarde',           sol: 0.55, solCor: 0xffb877, env: 0.55, dentro: 1.15, luzDentro: 1.1, teto: 3.5, pontos: 0.3 },
  nublado: { nome: 'Nublado',               sol: 0.40, solCor: 0xe4eaf2, env: 0.85, dentro: 1.05, luzDentro: 1.0, teto: 2.0, pontos: 0 },
  noite: { nome: 'Noite · luzes acesas',   sol: 0.06, solCor: 0x8ea4ff, env: 0.2, dentro: 1.3, luzDentro: 1.25, teto: 6.0, pontos: 0.8 },
};
let luzModo = 'dia', luzSolBase = null;
function lojaLuz(modo) {
  const L = LUZ_LOJA[modo] || LUZ_LOJA.dia; luzModo = LUZ_LOJA[modo] ? modo : 'dia';
  if (!luzSolBase) luzSolBase = { i: sun.intensity, c: sun.color.clone() };
  sun.intensity = luzSolBase.i * L.sol; sun.color.copy(luzSolBase.c).multiply(new THREE.Color(L.solCor));
  // luz ambiente (reflexo do ambiente) de cada material da loja: scene.environmentIntensity não existe no three r160
  const vistos = new Set();
  lojaRoot.traverse(o => { if (!o.isMesh) return; for (const m of [].concat(o.material)) {
    if (!m || vistos.has(m) || m.envMapIntensity === undefined) continue; vistos.add(m);
    if (m.userData.env0 === undefined) m.userData.env0 = m.envMapIntensity;
    m.envMapIntensity = m.userData.env0 * L.env;
  } });
  for (const m of INT_MATS) m.emissiveIntensity = Math.min(0.62, m.userData.k0 * L.dentro);
  for (const m of lojaMatCache.values()) if (m && m.name === 'ATC_Luz') m.emissiveIntensity = L.teto;
  for (const p of INT_PONTOS) { p.intensity = 70 * L.pontos; p.visible = L.pontos > 0; }
  for (const p of INT_DENTRO) p.intensity = p.userData.base * L.luzDentro;
  for (const id of ['lj-luz', 'luz-amb']) { const sel = document.getElementById(id); if (sel && sel.value !== luzModo) sel.value = luzModo; }
  thKey = '';
}
document.getElementById('lj-luz')?.addEventListener('change', e => lojaLuz(e.target.value));
