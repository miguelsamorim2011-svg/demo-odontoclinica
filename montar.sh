#!/usr/bin/env bash
# As 12 horas contam a partir do último commit. Um novo commit reinicia o teste.
set -euo pipefail
prazo=$(( $(git log -1 --format=%ct) + 12*3600 ))
publicar=sim
rm -rf saida; mkdir saida
if [ "$(date +%s)" -ge "$prazo" ]; then
  cp encerrado.html saida/index.html
  if curl -fsSL "${URL:-}/" 2>/dev/null | grep -q teste-encerrado; then publicar=nao; fi
else
  sed "s/__PRAZO__/$prazo/" index.html > saida/index.html
  cp -r fotos assets saida/
  # versão nos arquivos, para o navegador não misturar com os antigos
  sed -i "s/__V__/$(git log -1 --format=%h)/g" saida/index.html saida/assets/estilo.css saida/assets/site.js
  if [ "${EVENTO:-push}" = schedule ]; then publicar=nao; fi
fi
echo "publicar=$publicar" >> "${GITHUB_OUTPUT:-/dev/stdout}"
