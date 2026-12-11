// ---------- Versão compartilhável (DIRECIONAMENTO_Ferramenta_Cenarios_3D) ----------
// Só acrescenta; não muda layout nem comportamento do Projetor.
// 6.2-E: o PNG nunca passa do limite da placa de vídeo (senão sai preto ou perde o contexto WebGL).
// 6.2-D: no iPhone/iPad, "Salvar" usa o menu Compartilhar (o download de blob: costuma abrir numa aba).
{
  const _gl = renderer.getContext();
  const limiteGPU = () => {
    const v = _gl.getParameter(_gl.MAX_VIEWPORT_DIMS);
    return Math.min(_gl.getParameter(_gl.MAX_RENDERBUFFER_SIZE), _gl.getParameter(_gl.MAX_TEXTURE_SIZE), v[0], v[1]);
  };
  window.__limitePNG = null;     // último corte aplicado (para conferência)
  const _g = grabPNG;
  grabPNG = function () {
    const lim = limiteGPU(), ss = renderer.setSize;
    renderer.setSize = function (w, h, u) {
      const k = Math.min(1, lim / Math.max(w, h));
      if (k < 1) window.__limitePNG = { pedido: [w, h], limite: lim };
      return ss.call(this, Math.floor(w * k), Math.floor(h * k), u);
    };
    try { return _g.apply(this, arguments); } finally { renderer.setSize = ss; }
  };
}
{
  const ehIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const _b = shotBaixar;
  shotBaixar = async function (blob, name) {
    if (ehIOS() && navigator.canShare) {
      try {
        const f = new File([blob], name, { type: 'image/png' });
        if (navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], title: name });
          return 'Imagem enviada pelo menu Compartilhar (escolha "Salvar imagem").';
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return 'Compartilhamento cancelado.';
      }
    }
    return _b.apply(this, arguments);
  };
}
