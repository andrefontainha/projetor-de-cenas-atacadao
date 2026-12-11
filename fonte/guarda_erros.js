/* Mostra na tela o PRIMEIRO erro da página (DIRECIONAMENTO 6.2-I), para o colega ver a causa
   em vez de "não acontece nada". Fica num script próprio, antes do principal. */
(function () {
  var mostrado = false;
  function mostrar(msg) {
    if (mostrado) return; mostrado = true;
    function pinta() {
      if (!document.body) { setTimeout(pinta, 50); return; }
      var el = document.createElement('div');
      el.id = 'erro-pagina';
      el.setAttribute('role', 'alert');
      el.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99999;max-width:min(720px,92vw);' +
        'background:#FDE7E7;color:#6B0F0F;border:1px solid #E08A8A;border-radius:10px;padding:9px 34px 9px 12px;' +
        'font:13px/1.4 system-ui,-apple-system,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.15)';
      el.textContent = 'Erro: ' + msg + ' (abra o Console do navegador para detalhes)';
      var x = document.createElement('button');
      x.textContent = '×'; x.setAttribute('aria-label', 'Fechar');
      x.style.cssText = 'position:absolute;right:6px;top:4px;border:0;background:none;font-size:16px;cursor:pointer;color:inherit';
      x.onclick = function () { el.remove(); };
      el.appendChild(x);
      document.body.appendChild(el);
    }
    pinta();
  }
  window.addEventListener('error', function (e) { mostrar(e.message || 'falha ao carregar um recurso'); });
  window.addEventListener('unhandledrejection', function (e) { mostrar(String(e.reason && e.reason.message || e.reason)); });
})();
