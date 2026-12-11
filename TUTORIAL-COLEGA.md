# Como trabalhar no Projetor de Cenas Atacadão com o Claude

Este guia é para quem vai mexer no projeto usando o Claude. Leva uns 15 minutos na primeira vez.

## O que é o projeto
Um app 3D (three.js) que monta cenas de loja, fachadas, carrinhos e personagens e exporta PNG. O resultado final é **um único arquivo HTML** (`Projetor_de_Cenas_Atacadao.html`) que abre por duplo clique, sem internet e sem login.

**Só para ver o app, sem instalar nada:** baixe o arquivo `Projetor_de_Cenas_Atacadao.html` do repositório (botão "Download raw file") e abra no Chrome, Edge ou Safari.

## O que você precisa ter
1. **Uma conta no Claude com acesso ao Claude Code** (plano pago). Cadastro em claude.ai.
2. **Claude Code instalado.** Pode ser o app de desktop do Claude (aba "Code") ou o programa de terminal. As instruções de instalação ficam em https://claude.com/claude-code.
3. **Git** (para baixar o projeto). Teste no terminal com `git --version`. No Mac, se não tiver, ele oferece instalar. No Windows, instale em https://git-scm.com.
4. **Python 3 e Node.js** (usados para montar o arquivo final). Teste com `python3 --version` e `node --version`. Node vem de https://nodejs.org.

## Passo a passo
### 1. Baixar o projeto
No terminal, numa pasta onde você guarda seus trabalhos:

```bash
git clone https://github.com/andrefontainha/projetor-de-cenas-atacadao.git
```

Sem o Git, dá para usar o botão verde **Code → Download ZIP** na página do repositório e descompactar.

### 2. Abrir a pasta no Claude Code
- No app de desktop: abra uma nova sessão na aba **Code** e escolha a pasta `projetor-de-cenas-atacadao`.
- No terminal: entre na pasta e rode `claude`.

O Claude lê sozinho o arquivo `CLAUDE.md` da pasta, que explica as regras do projeto. Você não precisa explicar tudo de novo.

### 3. Pedir o que você precisa
Escreva em português, como falaria com um colega. Exemplos:
- "Explique como o projeto está organizado."
- "Rode o `./montar.sh` e abra o resultado para eu ver."
- "Mude a cor do carrinho da cena X para vermelho."
- "Adicione uma cena pronta nova com a câmera de cima."

### 4. Montar e testar o arquivo final
Depois de qualquer mudança no código, o arquivo final precisa ser remontado:

```bash
./montar.sh
```

Ele gera um novo `Projetor_de_Cenas_Atacadao.html` e avisa "sintaxe ok" no fim. Abra esse arquivo por duplo clique para conferir. Peça ao Claude para conferir o console do navegador e exportar um PNG de teste.

## Salvar uma versão (sempre que terminar uma alteração)
```bash
./salvar_versao.sh "Seu nome" "o que mudou"
```
Cria a pasta `versoes/projetor-de-cenas-atacadao_DD_MM_AA_Alterado_SeuNome/` com o arquivo montado e um resumo. Assim cada pessoa e cada dia ficam separados, e ninguém perde a versão de outro. O Claude faz isso sozinho se você pedir "salve a versão".

## Regras que valem sempre
- **Edite os módulos em `fonte/projetor/*.js`**, nunca o HTML final à mão. Ele é refeito a cada `./montar.sh`.
- O app **precisa continuar funcionando offline**: sem CDN, sem Google Fonts, sem arquivos externos. O `montar.sh` se recusa a gravar o arquivo se sobrar algo que dependa de internet.
- Módulo novo precisa ser adicionado à lista `MODULOS` dentro do `montar.sh`.
- Mais detalhes, decisões e testes estão no `LEIA-ME.md`.

## Como devolver o seu trabalho
O repositório é do André, e você não consegue enviar mudanças direto para ele. Há dois jeitos:
- **Mais simples:** mande o arquivo final `Projetor_de_Cenas_Atacadao.html` e uma lista curta do que mudou (peça ao Claude: "resuma o que mudamos").
- **Com GitHub:** crie uma conta gratuita, faça um *fork* do repositório (botão **Fork**), trabalhe nele e abra um *Pull Request*. Se o André te adicionar como colaborador, você poderá enviar direto.

## Se algo der errado
- **`./montar.sh: Permission denied`:** rode `chmod +x montar.sh` e tente de novo.
- **`python3: command not found`:** instale o Python 3 (python.org).
- **A tela do app fica em branco:** abra o console do navegador (F12) e mostre o erro ao Claude.
- **O `montar.sh` copia o arquivo para uma pasta de visualização que só existe no Mac do autor:** se aparecer erro nessa última linha, ignore. O arquivo final já foi gerado.

Dúvidas: fale com o André.
