# Projetor de Cenas: versão compartilhável (Cenários 3D Atacadão)

Atualizado em 11/12/2026, às 12h45. O projeto foi refeito a pedido do André: **o app é o mesmo Projetor de Cenas do projeto antigo** (`Personagens 3D Atacadão`), com o mesmo layout e as mesmas funções, agora num arquivo único que **qualquer pessoa abre sem o Claude e sem internet**. A versão "do zero" anterior ficou guardada em `_v0-do-zero/`.

## Arquivo para compartilhar
`Projetor_de_Cenas_Atacadao.html` (~12,8 MB)
- Abre por duplo clique (`file://`) no Chrome, Edge e Safari, sem servidor e sem internet.
- Dá para mandar por e-mail, WeTransfer ou Drive. Quem recebe precisa **baixar o arquivo e abrir no navegador**, porque a pré-visualização do Drive, Teams ou e-mail bloqueia downloads. Se for aberto assim mesmo, o app mostra a imagem com a instrução de salvar.
- Também pode ser hospedado como site estático (Netlify Drop, GitHub Pages). Só publicar com o OK do André.
- **Sem o Claude:** a Lumi responde pelo guia local. O envio de sugestões ao Google Forms só funciona com internet.

## O que mudou em relação ao arquivo único antigo
- **Sai:** importmap, `<script type="module">` e three.js por CDN. **Entram:** three r160, OrbitControls, GLTFLoader, RoomEnvironment, RoundedBoxGeometry, RGBELoader e GroundProjectedSkybox, embutidos num script clássico (`fonte/vendor/`). Os `import()` dinâmicos viram o addon já embutido.
- **Fontes:** Archivo, Inter, Bricolage Grotesque, Manrope, Space Mono e Instrument Serif vão em woff2 base64 (`fonte/fontes/fontes.css`), no lugar do Google Fonts.
- **Erro visível:** um script de guarda mostra na tela o primeiro erro da página (`fonte/guarda_erros.js`).
- **`compartilhavel.js`:** limita o PNG ao tamanho máximo da placa de vídeo e, no iPhone/iPad, salva pelo menu Compartilhar.
- **Já existiam no Projetor e continuam:**
  - render e PNG na mesma tarefa;
  - plano B do iframe (imagem com "botão direito > Salvar imagem");
  - Copiar com plano B e Ver texto no Descritivo;
  - aviso de contexto WebGL perdido;
  - menus Luz e Descritivo para IA;
  - formatos 16:9, 9:16, 4:5, 1:1 etc.

## Como montar
```bash
./montar.sh
```
1. `fonte/projetor/patch2.py` monta o app como no projeto antigo: `base/` + os módulos de `fonte/projetor/` + `compartilhavel.js`.
2. `fonte/offline.py` converte para o arquivo único offline e **recusa gravar** se sobrar módulo, importmap, CDN, fonte web, CSP, Worker, `fetch` (fora o das sugestões) ou listener faltando.
3. `node --check` confere a sintaxe.
4. A cópia vai para o visualizador (`cenarios-3d`, localhost:8140).

**Trazer novidades do projeto antigo:** copie `fonte/*.js` de lá para `fonte/projetor/` (sem apagar `compartilhavel.js`) e rode `./montar.sh`. Se aparecer um módulo novo na lista do `montar.sh` antigo, inclua-o também na lista daqui.

## Testes (11/12/2026, 12h40, Chrome 158 headless, file://)
- Abre sem erros no console, com todas as fontes carregadas e a Lumi ativa.
- Cena "Loja": o PNG sai em 16:9 (3840 × 2160), 4:5 (2400 × 3000) e 1:1 (3000 × 3000), com o interior visível pelo vidro.
- **Falta testar à mão:** Safari no Mac e no iPhone, e Edge; abrir por duplo clique com o Wi-Fi desligado.

## Luz dentro da loja (11/12/2026, 12h37)
No menu **Luz**, no bloco "Luz dentro da loja": botão **Luzes acesas/apagadas**, **Força** de 0 a 200% e **Cor** de fria a quente. Funciona junto com o esquema Dia, Tarde, Nublado ou Noite e entra no Descritivo para IA. Código em `fonte/projetor/luz_interna.js`. Teste em `testes/luz_interna_acesa_apagada_quente.png`.

## Fachada Filmes refeita (11/12/2026, 17h37)
Pelo rascunho do André (pontos de fuga): fachada de 16,5 x 7 m com faixa de 2,95 m, logo dentro da faixa e parte de baixo como nas outras fachadas. Predefinição de câmera salva em `FACH.F` (`fonte/projetor/fachadas.js`): lente 24 mm, giro de 19,6 graus, 12,4 graus para cima, câmera a 0,16 m do chão e 19,7 m do plano. Ao clicar em "Fachada Filmes" a câmera já vai para esse ângulo. Cálculo em `testes/calcula_camera_fachada_filmes.py`, resultado em `testes/fachada_filmes_nova.png`.

## Cenas prontas de fachada (11/12/2026, 17h44)
No menu Cenas prontas, grupo Cenarios 3D: **Fachada Filmes · logo e faixa (16:9)** e **Fachada vertical · A grande (9:16)**. Cada uma troca a fachada, a proporção e a câmera. A Fachada Filmes passou a ter 30 m de faixa (logo recuado para a ponta esquerda). Definições em `fonte/projetor/cenas_prontas.js` (fachaF, fachaQ; k = distância da câmera) e `fachadas.js`. Parte branca e fundo amarelo das referências ficam para o Photoshop. Teste: `testes/cenas_fachada_16x9_e_9x16.png`.

## Fachada Filmes, ajuste 2 (11/12/2026, 17h48)
Faixa branca desce até o vidro (verga fina de 0,12 m), campo branco com bordas retas e folga em volta do logo (antes tinha bordas inclinadas e cortava o "O"). Código em `fachadas.js` (fx, lint, vao).

## Parede amarela de guia nas cenas de fachada (11/12/2026 17h54)
- Ao escolher "Fachada Filmes (16:9)" ou "Fachada vertical (9:16)" em Cenas prontas, uma parede amarela aparece atrás da fachada só para medir o respiro das bordas.
- Ela **não sai no PNG** (canto exportado fica transparente) e some ao trocar de cena.
- Enquadramentos finais: Filmes k 0.72, vertical k 0.88 (comparação em testes/cenas_fachada_sobre_amarelo.png).

## Encaixe das câmeras pelas referências (11/12/2026 18h15)
- As câmeras das duas cenas de fachada foram achadas por otimização contra as imagens de referência do André (1920×1080 e 1080×1920): testes/t_otim.js e t_otim2.js (gancho window.__fachShot em cenas_prontas.js).
- Vertical: encaixou bem. Horizontal (Filmes): ainda não bate — o texto ATACADÃO da referência é ~30% mais longo que o do logo do app. Pendente: decidir entre esticar o texto ou usar outro arquivo do logo. Também falta o branco mais grosso atrás das letras.

## Fachada Filmes: texto esticado (11/12/2026 18h25)
- A referência do André tem o texto ATACADÃO mais longo que o logo do app (a imagem foi gerada, não há 3D). Decisão do André: deformar. O texto é esticado 1,444× na largura e 1,097× na altura (fachadas.js, `txs`), com base branca mais grossa atrás das letras.
- Câmera da cena "Fachada Filmes 16:9" refeita por otimização (lente 25,8 mm). Sobreposição: testes/fachada_filmes_sobre_referencia.png.

## Atualização 11/12/2026 (noite)
- A parede amarela de guia das cenas de fachada foi **removida** (o encaixe das câmeras já estava feito). Os ganchos de depuração `__fachShot`, `__fachTx` e `__fachDbg` também saíram. As cenas "Fachada Filmes (16:9)" e "Fachada vertical (9:16)" continuam, com o mesmo enquadramento.
