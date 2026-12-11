(async () => {
  await new Promise(r => setTimeout(r, 6000));
  const err = document.getElementById('erro-pagina');
  return {
    protocolo: location.protocol,
    erroNaTela: err ? err.textContent : null,
    lumi: typeof window.lumiAcoes,
    fontes: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight).slice(0, 20),
    canvas: [...document.querySelectorAll('canvas')].map(c => c.width + 'x' + c.height),
    titulo: document.title
  };
})()
