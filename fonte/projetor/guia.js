// ---------- Guia próprio da Lumi (sem Claude): entende frases por palavras e sinônimos, tolera erros de digitação,
// faz várias ações numa frase só ("cena família de cima com lente 85") e responde sobre tudo o que o app faz ----------
{
  const A = () => window.lumiAcoes || {};
  const $ = s => document.querySelector(s);
  const clica = sel => { const b = typeof sel === 'string' ? $(sel) : sel; if (!b) return false; b.click(); return true; };
  const porTexto = (sel, re) => [...document.querySelectorAll(sel)].find(b => re.test(b.textContent.trim()));
  const escolhe = (sel, v) => { const s = $(sel); if (!s || ![...s.options].some(o => o.value === v)) return false; s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); return true; };
  const ligado = b => b && b.getAttribute('aria-pressed') === 'true';
  const garante = (b, on) => { if (!b) return false; if (ligado(b) !== on) b.click(); return true; };

  // ---- texto: minúsculas, sem acento, sem pontuação; números por extenso viram dígitos
  const NUM = { um: 1, uma: 1, dois: 2, duas: 2, tres: 3, quatro: 4, cinco: 5, seis: 6 };
  const norm = q => ' ' + String(q).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9/ ]+/g, ' ')
    .split(/\s+/).filter(Boolean).map(w => NUM[w] != null && w.length > 2 ? String(NUM[w]) : w).join(' ') + ' ';
  const lev = (a, b) => { if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length]; };
  // uma palavra-chave casa se aparece no texto; palavras longas aceitam 1 erro (2 se tiver 8+ letras)
  const exato = (q, k) => q.includes(' ' + k);
  const casa = (q, k) => { if (exato(q, k)) return true; if (k.includes(' ') || k.length < 6) return false;
    const tol = k.length >= 8 ? 2 : 1; return q.split(' ').some(w => w.length >= 4 && lev(w, k) <= tol); };
  const tem = (q, ...ks) => ks.some(k => casa(q, k));
  const PEDE = ['poe', 'por ', 'coloca', 'coloque', 'colocar', 'adiciona', 'adicione', 'adicionar', 'bota', 'boto', 'insere', 'insira', 'inclui', 'mete', 'quero', 'queria', 'preciso',
    'faz ', 'faca', 'fazer', 'aplica', 'aplique', 'aplicar', 'usa ', 'use ', 'usar', 'muda', 'mude', 'mudar', 'troca', 'troque', 'trocar', 'deixa', 'deixe', 'liga ', 'ligue', 'ligar', 'ativa', 'ative',
    'desliga', 'desligue', 'desativa', 'tira', 'tire', 'tirar', 'esconde', 'esconda', 'mostra', 'mostre', 'exporta', 'exporte', 'exportar', 'gera ', 'gere', 'gerar', 'salva', 'salve', 'baixa', 'baixe',
    'abre', 'abra', 'abrir', 'vira', 'vire', 'gira', 'gire', 'manda', 'bota', 'me da', 'cria', 'crie', 'monta', 'monte', 'volta', 'volte', 'desfaz', 'desfaca', 'refaz'];
  const pediu = q => PEDE.some(p => q.includes(' ' + p.trim() + ' ') || q.includes(' ' + p));
  const negou = q => tem(q, 'tira', 'tire', 'tirar', 'esconde', 'esconda', 'desliga', 'desligue', 'desativa', 'sem ', 'remove', 'oculta');

  // ---- o que dá para FAZER (pode haver várias na mesma frase)
  const CENAS = [
    ['familia', ['familia', 'pais e filhos', 'pai mae']], ['heroi', ['vista de verme', 'heroi', 'heroico', 'poderoso']], ['retrato', ['retrato']],
    ['selfie', ['selfie', 'dupla']], ['drone', ['drone', 'acenando']], ['topo', ['top down', 'grupo visto de cima']], ['rente', ['nivel do chao', 'altura das criancas']],
    ['ratinho', ['ratinho', 'boteco', 'merchan']], ['ratinho2', ['ratinho em pe', 'merchan em pe']], ['estudio', ['estudio infinito', 'fundo infinito']],
    ['comemora', ['comemoracao', 'piso radial']], ['manequins', ['manequins', 'manequim']], ['sala', ['sala de aula', 'escola', 'manga']], ['corredor', ['corredor', 'andando']],
    ['quarto', ['quarto']], ['campo', ['campo', 'correndo', 'storyboard']],
  ];
  const ANG = [[/de frente|frontal|frente/, 'Frontal'], [/3\/4 traseir|tras.*3\/4/, '3/4 traseira dir'], [/3\/4 esq/, '3/4 esquerda'], [/3\/4|tres quartos/, '3/4 direita'],
    [/lateral esq|lado esq/, 'Lateral esquerda'], [/lateral|de lado|perfil/, 'Lateral direita'], [/traseira|de tras|por tras|costas/, 'Traseira'],
    [/contra ?plong|de baixo|debaixo|olhando pra cima|olhando para cima/, 'Contra-plongée'], [/plong|de cima inclinad|um pouco de cima/, 'Plongée'],
    [/top view|vista de cima|de cima|aerea|planta|superior|zenital/, 'Top view'], [/como a foto|igual a foto|da referencia/, 'Como a foto']];
  const HDRI = [['estudio', /estudio/], ['ceu', /\bceu\b|ar livre|dia claro/], ['por', /por do sol|entardecer|golden|dourad/], ['loja', /hdri.*loja|luz de loja|mercado/], ['noite', /noite|noturn/]];

  function fazer(q) {
    const feito = [], a = A();
    // pessoas, com quantidade ("duas mulheres", "3 criancas")
    const P = [['c4', /(\d)? ?(crianca|crianc|bebe|menin[oa]|filh[oa]|garot[oa]|pequen[oa])s?\b[^.]*?(4 anos|pequen|bebe|novinh)/], ['c4', /(\d)? ?(crianca|menin[oa]|filh[oa])s? de 4/],
      ['c8', /(\d)? ?(criancas?|meninos?|meninas?|filhos?|filhas?|garotos?|garotas?)\b/], ['mulher', /(\d)? ?(mulher|mulheres|moca|mocas|senhora|senhoras|mae|garota adulta)\b/],
      ['homem', /(\d)? ?(homem|homens|rapaz|rapazes|moco|mocos|senhor|senhores|pai|cara|adulto)\b/]];
    const usados = new Set();
    if (pediu(q) && !negou(q)) for (const [tipo, re] of P) {
      if (usados.has(tipo === 'c4' ? 'c' : tipo === 'c8' ? 'c' : tipo)) continue;
      const m = q.match(re); if (!m) continue;
      usados.add(tipo === 'c4' || tipo === 'c8' ? 'c' : tipo);
      const n = Math.min(4, +(m[1] || (/(oes|res|as|os|es)\b/.test(m[2]) && !/(\d)/.test(m[1] || '') ? 2 : 1)));
      let ok = 0; for (let i = 0; i < n; i++) if (a.adicionar_pessoa?.({ tipo }) === 'ok: pessoa adicionada') ok++;
      if (ok) feito.push(`${ok > 1 ? ok + ' ' : ''}${{ homem: ok > 1 ? 'homens' : 'homem', mulher: ok > 1 ? 'mulheres' : 'mulher', c8: ok > 1 ? 'crianças de 8 anos' : 'criança de 8 anos', c4: ok > 1 ? 'crianças de 4 anos' : 'criança de 4 anos' }[tipo]}`);
    }
    // cena pronta
    if (tem(q, 'cena', 'aplica', 'aplique', 'monta', 'monte') || tem(q, 'familia', 'ratinho', 'boteco', 'manequins', 'drone', 'selfie')) {
      const emPe = /em pe/.test(q);
      for (const [id, ks] of CENAS) if (ks.some(k => casa(q, k))) { const alvo = id === 'ratinho' && emPe ? 'ratinho2' : id; if (a.aplicar_cena_pronta?.({ id: alvo }) === 'ok: cena aplicada') { feito.push('cena pronta ' + ($('#cp-sel option[value="' + alvo + '"]')?.textContent.trim() || alvo)); break; } }
    }
    // carrinhos e objetos
    if (pediu(q) && !negou(q)) {
      const O = [['dois_carrinhos', /dois carrinhos|2 carrinhos|os dois/], ['b2b', /prancha|b2b/], ['b2c', /atacadista|b2c|cesta/], ['piscina', /piscina/],
        ['sacola_barco', /sacola.{0,12}barco|barco.{0,6}sacola/], ['alcas', /alcas? caid|alcas? abaixad/], ['sacola', /sacola|bolsa|ecobag/], ['carteira', /carteira|mesa escolar/],
        ['barco', /barco de papel|barquinho|barco/], ['base', /base 3d|\bbase\b/], ['loja', /fachada|loja/]];
      for (const [tipo, re] of O) if (re.test(q) && !(tipo === 'loja' && /hdri|luz de loja/.test(q))) { if (a.adicionar_objeto?.({ tipo })?.startsWith('ok')) feito.push({ dois_carrinhos: 'os dois carrinhos', b2b: 'Carrinho Prancha - B2B', b2c: 'Carrinho Atacadista - B2C', piscina: 'Sacola Atacadão - Piscina', sacola_barco: 'Sacola Atacadão - Barco', alcas: 'sacola com alças caídas', sacola: 'Sacola Atacadão', carteira: 'carteira escolar', barco: 'barco de papel', base: 'base 3D', loja: 'loja Atacadão' }[tipo]);
        if (/sacola|barco|carrinho/.test(tipo) || tipo === 'alcas' || tipo === 'dois_carrinhos' || tipo === 'b2b' || tipo === 'b2c') { /* um objeto por frase basta */ } }
    }
    // ângulo
    if (tem(q, 'angulo', 'vista', 'camera', 'visao', 'ver ', 'olhar', 'mostra') || /de cima|de frente|de lado|de tras|3\/4|plong|frontal|lateral|traseira|top view/.test(q)) {
      for (const [re, nome] of ANG) if (re.test(q)) { if (a.escolher_angulo?.({ nome })?.startsWith('ok')) { feito.push('ângulo ' + nome); break; } }
    }
    // lente
    const mm = q.match(/\b(14|18|24|28|30|35|50|85|135)\s?(mm|milimetros)?\b/);
    if (mm && (mm[2] || tem(q, 'lente', 'objetiva'))) { const v = +mm[1] === 18 ? 14 : +mm[1] === 28 ? 30 : +mm[1]; if (a.escolher_lente?.({ mm: v })?.startsWith('ok')) feito.push('lente ' + v + ' mm'); }
    else if (pediu(q) && tem(q, 'olho de peixe', 'fisheye')) { if (clica('button[data-lens="0"]')) feito.push('lente olho de peixe'); }
    else if (pediu(q) && tem(q, 'grande angular', 'angular')) { if (a.escolher_lente?.({ mm: 24 })?.startsWith('ok')) feito.push('lente 24 mm (grande angular)'); }
    else if (pediu(q) && tem(q, 'teleobjetiva', 'tele ')) { if (a.escolher_lente?.({ mm: 135 })?.startsWith('ok')) feito.push('lente 135 mm (tele)'); }
    // HDRI
    if (tem(q, 'hdri', 'iluminacao', 'luz')) for (const [v, re] of HDRI) if (re.test(q) && escolhe('#hd-pronto', v)) { feito.push('HDRI ' + $('#hd-pronto option[value="' + v + '"]')?.textContent.trim()); break; }
    // chão, fundo, tema, menus, telinhas, modo leve
    if (/\bchao\b/.test(q) && (pediu(q) || negou(q)) && !/nivel do chao/.test(q)) { if (garante($('#s-chaotela'), !negou(q))) feito.push(negou(q) ? 'chão escondido' : 'chão aparecendo'); }
    if (/transparen/.test(q) && (pediu(q) || negou(q))) { if (garante($('#s-transp'), !negou(q))) feito.push(negou(q) ? 'fundo não transparente' : 'fundo transparente no PNG'); }
    const tema = quer => { const b = porTexto('button', /^Modo (claro|escuro)$/); if (!b) return; if (b.textContent.trim() === 'Modo ' + quer) b.click(); feito.push('modo ' + quer); };
    if (pediu(q) && /modo escuro|tema escuro|escurecer|\bdark\b/.test(q)) tema('escuro');
    if (pediu(q) && /modo claro|tema claro|clarear|\blight\b/.test(q)) tema('claro');
    if (/recolh|fecha.* menus|esconde.* menus/.test(q)) { const b = porTexto('button', /Recolher menus/); if (b) { b.click(); feito.push('menus recolhidos'); } }
    if (/telinha|miniatura/.test(q) && (pediu(q) || negou(q))) { if (garante($('#s-thumbs'), !negou(q))) feito.push(negou(q) ? 'telinhas desligadas' : 'telinhas ligadas'); }
    if (/modo leve|mais leve|ta lento|esta lento|travando|lag/.test(q) && pediu(q) && window.modoLeve) { window.modoLeve(!negou(q)); feito.push(negou(q) ? 'modo leve desligado' : 'modo leve ligado'); }
    if (/desfaz|desfaca|volta.*(atras|anterior)|ctrl z/.test(q) && pediu(q)) { if (clica('#h-undo')) feito.push('desfeito o último passo'); }
    if (/refaz|refaca/.test(q) && pediu(q)) { if (clica('#h-redo')) feito.push('refeito'); }
    // exportar por último (depois de montar a cena)
    if (/export|gera.* png|gerar.* png|salva.* png|baixa.* (png|imagem)|\bpng\b/.test(q) && pediu(q) && !negou(q)) { if (a.exportar_png?.()?.startsWith('ok')) feito.push('exportando o PNG'); }
    return feito;
  }

  // ---- o que dá para RESPONDER (assunto: palavras, resposta, botão opcional)
  const S = (ks, txt, acao) => ({ ks, txt, acao });
  const ASSUNTOS = [
    S(['o que e isso', 'para que serve', 'pra que serve', 'o que faz', 'o que voce faz', 'projetor de cenas', 'como funciona'], 'O Projetor de Cenas monta cenas de referência em 3D (carrinhos, pessoas, sacolas, cenários) para você exportar um PNG e usar como base na geração de imagens com IA: a IA recebe a pose, o ângulo e a lente certos.'),
    S(['comecar', 'comeco', 'inicio', 'primeiro passo', 'por onde', 'tutorial', 'ensina', 'nao sei usar', 'perdido'], 'O jeito mais rápido:\n1. Escolha uma Cena pronta (ícone de estrela, atalho C).\n2. Ajuste pessoas e objetos com a ferramenta Mover (V).\n3. Troque ângulo (A) e lente (L) se quiser.\n4. Clique em Exportar PNG (E).', { t: 'Aplicar a cena Família', go: () => A().aplicar_cena_pronta?.({ id: 'familia' }) }),
    S(['cena pronta', 'cenas prontas', 'predefin', 'preset', 'modelo de cena', 'template'], 'Cenas prontas (ícone de estrela, atalho C) já colocam pessoas, câmera, lente e fundo. Tem Família, Herói, Retrato, Selfie, Drone, Top-down, Nível do chão, Merchan - Ratinho, Estúdio infinito, Sala de aula, Corredor, Quarto, Campo e outras. Diga, por exemplo: "aplica a cena Retrato".'),
    S(['apag', 'apago', 'apagar', 'apague', 'remov', 'remover', 'removo', 'remova', 'exclu', 'excluir', 'delet', 'tirar objeto', 'tirar pessoa', 'tira o', 'tira a'], 'Cada objeto tem "Remover" na barra dele no painel; nas telinhas embaixo da cena, o × fecha a telinha. Errou? Use Desfazer (⌘Z / Ctrl+Z).'),
    S(['pessoa', 'pessoas', 'personagem', 'gente', 'humano', 'boneco', 'homem', 'mulher', 'crianca'], 'Ícone de pessoa na barra da esquerda (atalho P): Homem, Mulher, Criança de 8 anos e Criança de 4 anos. Também dá pelo painel: Modelo › Humanos. Pode pedir aqui: "põe duas mulheres e uma criança".', { t: 'Colocar uma mulher', go: () => A().adicionar_pessoa?.({ tipo: 'mulher' }) }),
    S(['pose', 'poses', 'sentado', 'sentar', 'acenando', 'apontando', 'agachado', 'correndo', 'maos na cintura'], 'Cada pessoa tem o seu menu no painel (com o nome dela, ex.: "Personagem 1"). Lá você escolhe a pose: em pé, sentado, acenando, apontando, agachado, correndo, mãos na cintura e outras, e ajusta altura e giro.'),
    S(['objeto', 'objetos', 'sacola', 'carteira', 'piscina', 'barco', 'base 3d', 'produto'], 'Ícone de sacola na barra da esquerda (atalho O): Sacola Atacadão, alças caídas, Piscina, Sacola-barco, carteira escolar, base 3D e barco de papel. No painel: Modelo › Objetos e Veículos e brinquedos.', { t: 'Colocar uma sacola', go: () => A().adicionar_objeto?.({ tipo: 'sacola' }) }),
    S(['carrinho', 'carrinhos', 'prancha', 'atacadista', 'b2b', 'b2c', 'cesta'], 'Os carrinhos ficam em Modelo › Carrinhos: Carrinho Prancha - B2B, Carrinho Atacadista - B2C ou Os dois carrinhos. Cada um tem a sua barra no painel (posição, giro, escala, carga).', { t: 'Mostrar os dois carrinhos', go: () => A().adicionar_objeto?.({ tipo: 'dois_carrinhos' }) }),
    S(['mover', 'mexer', 'arrastar', 'posicao', 'lugar', 'mudar de lugar', 'empurrar'], 'Use a ferramenta Mover (V): arraste o objeto no chão; o scroll gira e a pinça muda o tamanho. Para ajuste fino, use a barra do objeto no painel (Profundidade, Lateral, Giro, Escala).'),
    S(['tamanho', 'escala', 'maior', 'menor', 'altura da pessoa'], 'O tamanho fica na barra do objeto, no painel (Escala). Pessoas também têm altura (1,60 m, 1,75 m, 1,90 m).'),
    S(['camera', 'girar a camera', 'girar camera', 'rodar', 'orbitar', 'navegar'], 'Com a ferramenta Girar a câmera (R), arraste na cena para girar; scroll ou pinça aproximam. O controle redondo no canto da cena também gira, aproxima, sobe e desce. "Como a foto" volta à vista inicial.'),
    S(['zoom', 'aproximar', 'afastar', 'perto', 'longe'], 'Scroll ou pinça aproximam e afastam. Para mudar o enquadramento como numa câmera real, troque a Lente (atalho L): 85 mm aproxima, 24 mm mostra mais cena.'),
    S(['angulo', 'vista', 'visao', 'de cima', 'de frente', 'de lado', 'plongee', 'contra plongee', 'top view'], 'Ângulo (atalho A): Frontal, 3/4, Lateral, Traseira, Top view (de cima), Plongée (um pouco de cima) e Contra-plongée (de baixo, faz parecer maior). Peça: "mostra de cima" ou "ângulo 3/4".', { t: 'Ver de 3/4', go: () => A().escolher_angulo?.({ nome: '3/4 direita' }) }),
    S(['lente', 'mm', 'milimetro', 'objetiva', 'grande angular', 'distorc', 'fisheye', 'olho de peixe'], 'Lente (atalho L): 14–24 mm mostra mais cena e exagera a perspectiva; 35–50 mm é parecido com o olho; 85–135 mm aproxima e achata, bom para retrato. Olho de peixe curva tudo. Peça: "lente 85".'),
    S(['grid', 'perspectiva', 'ponto de fuga', 'linhas', 'enquadramento', 'travar camera', 'travar a camera'], 'Grid de perspectiva (atalho G) desenha as linhas de fuga e pode travar a câmera num enquadramento pronto (vista de verme, drone, retrato, topo…). Para soltar, escolha "Sem grid" ou "Girar a câmera" (R).'),
    S(['chao', 'piso', 'sombra'], 'O chão preenchido aparece só na tela, para você se localizar. Liga e desliga no ícone de chão (atalho H). No PNG ele só entra com "Chão no PNG". As sombras dos objetos saem no PNG.'),
    S(['hdri', 'luz', 'iluminacao', 'fundo 360', 'ceu', 'por do sol'], 'HDRI é uma foto 360° que ilumina os objetos e pode virar o fundo. Ícone de sol (atalho I): anexe um .hdr/.jpg ou use os prontos (estúdio, céu, pôr do sol, loja, noite). "Apoiar no chão" encaixa o chão da foto na cena e "Girar" muda de onde vem a luz.', { t: 'Testar o pôr do sol', go: () => escolhe('#hd-pronto', 'por') }),
    S(['kv', 'referencia', 'arte', 'layout', 'peca'], 'KV de referência (atalho K): anexe a arte da peça e veja se a cena encaixa. Pode ficar atrás ou sobre a cena, com opacidade, e a câmera segue o corte do KV.'),
    S(['proporcao', 'formato', '16:9', '9:16', '4:5', '1:1', 'stories', 'feed', 'vertical', 'horizontal', 'tamanho da imagem'], 'Proporção fica no menu Imagem: Livre, 16:9, 9:16 (stories), 3:4, 4:3, 5:4, 4:5 (feed) e 1:1. O PNG sai com pelo menos 3000 px no lado maior.'),
    S(['png', 'exportar', 'salvar imagem', 'salvar como', 'pasta', 'baixar', 'download', 'resolucao', 'qualidade'], 'Exportar PNG (botão no canto da cena ou atalho E): sai em 3000 px, com fundo transparente. Na janela da imagem: Salvar como… escolhe a pasta e o nome; Salvar grava direto na última pasta usada. Chão, grid, KV e HDRI só entram se você ligar a opção "no PNG" de cada um. "PNG de cada objeto" salva um arquivo por objeto.', { t: 'Exportar agora', go: () => A().exportar_png?.() }),
    S(['transparente', 'sem fundo', 'fundo branco', 'fundo'], '"Fundo transparente" fica no menu Imagem (ligado por padrão). Desligado, o PNG sai com a cor de fundo da cena.'),
    S(['telinha', 'telinhas', 'miniatura'], 'As telinhas embaixo da cena mostram cada objeto sozinho, no mesmo ângulo. Liga e desliga em "Telinhas", no menu Imagem; o × fecha uma só.'),
    S(['desfazer', 'refazer', 'errei', 'voltar', 'ctrl z'], 'Use "Desfazer" no topo (⌘Z / Ctrl+Z) e "Refazer" (⇧⌘Z / Ctrl+Y).'),
    S(['salvar cena', 'salvar a cena', 'salvar projeto', 'salvar o projeto', 'projeto', 'guardar', 'continuar depois', 'perdi'], 'O navegador lembra algumas escolhas (tema, grid, menus abertos), mas a cena não fica salva como projeto. Para guardar o resultado, exporte o PNG. Quer que a cena seja salva? Mande pelo "Sugerir uma melhoria".'),
    S(['atalho', 'atalhos', 'teclado', 'tecla'], 'Atalhos: V Mover · R Girar a câmera · P Pessoa · O Objeto · C Cenas prontas · A Ângulo · L Lente · G Grid · H Chão · I HDRI · K KV · E Exportar PNG · ? Ajuda · ⌘Z Desfazer · Esc fecha menus.'),
    S(['modo escuro', 'modo claro', 'tema', 'escuro', 'claro'], 'O botão "Modo claro / Modo escuro" fica no topo da página.'),
    S(['menus', 'painel', 'recolher', 'organizar'], 'O painel é dividido em 5 partes (Cena, Objetos, Câmera, Imagem, Projetos especiais). "Recolher menus", no topo, fecha todos; clique no nome de um menu para abrir só ele.'),
    S(['lento', 'travando', 'pesado', 'lag', 'devagar', 'computador fraco'], 'Se estiver lento, ligue o modo leve: a tela fica mais simples (o PNG continua completo). Ele também liga sozinho quando o computador não dá conta.', { t: 'Ligar o modo leve', go: () => window.modoLeve?.(true) }),
    S(['tela preta', 'sumiu', 'nao aparece', 'branco', 'bug', 'erro', 'quebrou'], 'Se a cena ficar preta, a placa de vídeo reiniciou: espere alguns segundos ou recarregue a página. Se algo não funcionar, conte em "Sugerir uma melhoria", com o que você fez.', { t: 'Relatar o problema', go: () => window.lumiSugerir?.() }),
    S(['celular', 'tablet', 'touch', 'toque'], 'No celular, as ferramentas e o Exportar PNG ficam logo abaixo da cena. Um dedo gira, dois dedos aproximam.'),
    S(['lancha', 'verao', 'festival', 'jet ski', 'especial'], 'A lancha é um projeto especial (Festival de Verão): fica no fim do painel, em "Projetos especiais".', { t: 'Abrir esse menu', go: () => A().abrir_menu?.({ nome: 'verão' }) }),
    S(['ratinho', 'merchan', 'boteco', 'estudio de tv', 'sbt'], 'Merchan - Ratinho é um estúdio de TV com mesinha de boteco. Tem duas cenas prontas: sentados à mesa (igual à referência) e em pé.', { t: 'Aplicar o Merchan sentado', go: () => A().aplicar_cena_pronta?.({ id: 'ratinho' }) }),
    S(['cenario', 'cenarios', 'ambiente', 'loja atacadao', 'fachada', 'estudio'], 'Cenários 3D ficam em Modelo › Locais: estúdio infinito, piso radial, caixa, sala de aula, corredor, quarto, campo, estúdio do Ratinho, e a fachada da Loja Atacadão em tamanho real.'),
    S(['mola', 'carga', 'caixas', 'produtos no carrinho'], 'Mola da prancha e Carga ficam no painel: a carga põe caixas ou produtos no carrinho, e "Sortear produtos" troca a arrumação.'),
    S(['ia', 'midjourney', 'magnific', 'nano banana', 'prompt', 'gerar imagem'], 'Exporte o PNG e use como imagem de referência (pose, ângulo e composição) na IA. Fundo transparente ajuda a IA a criar o cenário; com HDRI no PNG, a luz já vai junto.'),
    S(['sugest', 'ideia', 'melhoria', 'feedback', 'reclamacao', 'opiniao'], 'Adoraria saber! Clique na lâmpada no topo da Lumi ou no botão abaixo.', { t: 'Sugerir uma melhoria', go: () => window.lumiSugerir?.() }),
    S(['quem fez', 'quem criou', 'autor', 'criador', 'credito'], 'O Projetor de Cenas foi criado por André Fontainha, César Augusto Silva e Carlos Yamakawa (os nomes estão no rodapé, com link para o LinkedIn).'),
    S(['lumi', 'quem e voce', 'voce e', 'seu nome'], 'Sou a Lumi, a assistente do Projetor de Cenas. Explico os botões e também faço por você: "põe duas mulheres", "aplica a cena Retrato", "mostra de cima com lente 85", "exporta o PNG".'),
    S(['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'e ai'], 'Oi! Em que posso ajudar? Você pode perguntar ou pedir, por exemplo: "coloca uma criança" ou "como exporto o PNG?".'),
    S(['obrigad', 'valeu', 'show', 'perfeito', 'top'], 'De nada! Se precisar, é só chamar.'),
  ];
  const nota = (q, s) => s.ks.reduce((n, k) => n + (exato(q, k) ? (k.includes(' ') ? 4 : 3) : casa(q, k) ? 1 : 0), 0);

  window.lumiGuia = function (texto) {
    const q = norm(texto);
    const pergunta = /\b(como|onde|qual|quais|o que|pra que|para que|por que|porque|da pra|consigo|tem como|existe)\b/.test(q) || /\?/.test(texto);
    const feito = pergunta && !/\b(pode|consegue|da pra|tem como)\b.*\b(por|colocar|aplicar|mudar|mostrar|exportar|ligar)/.test(q) ? [] : fazer(q);
    if (feito.length) return [`Pronto! Fiz: ${feito.join(', ')}.\nPara ajustar, use a ferramenta Mover (V) ou o menu de cada objeto no painel.`];
    const rank = ASSUNTOS.map(s => [nota(q, s), s]).filter(([n]) => n > 0).sort((x, y) => y[0] - x[0]);
    if (rank.length) {
      const [, s] = rank[0];
      const extra = rank.slice(1, 3).filter(([n]) => n >= rank[0][0] - 1).map(([, o]) => '• ' + o.txt.split(/[.:\n]/)[0]);
      return [s.txt + (extra.length ? '\n\nTalvez também ajude:\n' + extra.join('\n') : ''), s.acao];
    }
    return ['Não entendi bem. Tente com outras palavras, por exemplo:\n• "como começo?"\n• "põe uma mulher e uma criança"\n• "mostra de cima com lente 85"\n• "como exporto o PNG?"\nSe for uma ideia ou problema, conte em "Sugerir uma melhoria".', { t: 'Sugerir uma melhoria', go: () => window.lumiSugerir?.() }];
  };
}
