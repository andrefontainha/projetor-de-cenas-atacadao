# Projetor de Cenas — Atacadão (instruções para o Claude)

- Responda em português do Brasil.
- O produto final é **um único HTML offline**: sem `type="module"`, importmap, CDN, `fetch` local, Worker ou Google Fonts. O `fonte/offline.py` recusa gravar se sobrar algo assim.
- Edite os módulos em `fonte/projetor/*.js` e rode `./montar.sh`. Não edite `Projetor_de_Cenas_Atacadao.html` à mão.
- A lista de módulos fica em `montar.sh` (variável `MODULOS`); módulo novo precisa entrar lá.
- Ao final do `montar.sh` há uma cópia para uma pasta local de visualização que só existe no Mac do autor; se falhar, ignore.
- Exportação de PNG: `grabPNG()` renderiza e faz `toDataURL` na mesma tarefa; os wrappers se encadeiam (guia amarela, chão, hdri, ajustes, compartilhavel).
- Cenas prontas ficam em `COMPOS` (`fonte/projetor/cenas_prontas.js`). A Fachada Filmes e a vertical foram encaixadas por otimização de câmera contra imagens de referência; o texto do logo da Filmes é esticado de propósito (1,444 × 1,097).
- Testes: `cd testes && node cdp.mjs <html> <pasta-de-saida-existente> <teste.js>` (Chrome headless).
- Antes de entregar, abra o HTML por `file://` e confira que não há erros no console.

## Versões (obrigatório a cada alteração entregue)
- Depois de `./montar.sh` e de conferir que o app abre sem erros, rode `./salvar_versao.sh "Nome de quem alterou" "o que mudou"`.
- Ele cria `versoes/projetor-de-cenas-atacadao_DD_MM_AA_Alterado_Nome/` com o HTML montado e um `NOTAS.md`. Nunca apague nem sobrescreva versões antigas.
- Pergunte o nome da pessoa na primeira alteração da sessão e reutilize nas seguintes.
- O histórico completo do código continua no Git (`git log`); `versoes/` é o atalho fácil para abrir cada build.
