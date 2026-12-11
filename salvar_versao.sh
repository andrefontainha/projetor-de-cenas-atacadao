#!/bin/bash
# Salva uma versão do app em versoes/, com data e o nome de quem alterou.
# Uso: ./salvar_versao.sh "Nome de quem alterou" "o que mudou (opcional)"
# Gera: versoes/projetor-de-cenas-atacadao_DD_MM_AA_Alterado_Nome/
set -e
cd "$(dirname "$0")"
QUEM="${1:?Uso: ./salvar_versao.sh \"Seu nome\" \"o que mudou\"}"
NOTA="${2:-(sem descrição)}"
[ -f Projetor_de_Cenas_Atacadao.html ] || { echo "Rode ./montar.sh antes."; exit 1; }
NOME="$(echo "$QUEM" | sed 's/[^[:alnum:]À-ÿ._-]/-/g; s/--*/-/g; s/^-//; s/-$//')"
BASE="projetor-de-cenas-atacadao_$(date +%d_%m_%y)_Alterado_$NOME"
DEST="versoes/$BASE"; N=2
while [ -e "$DEST" ]; do DEST="versoes/${BASE}_$N"; N=$((N+1)); done
mkdir -p "$DEST"
cp Projetor_de_Cenas_Atacadao.html "$DEST/"
cat > "$DEST/NOTAS.md" <<NOTAS
# $(basename "$DEST")

- Alterado por: $QUEM
- Data e hora: $(date '+%d/%m/%Y %Hh%M')
- O que mudou: $NOTA
- Arquivo: Projetor_de_Cenas_Atacadao.html (abre por duplo clique, offline)
NOTAS
echo "Versão salva em: $DEST"
