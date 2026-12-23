#!/usr/bin/env bash
# Gera a versão web (teste por link) e publica no GitHub Pages, branch gh-pages.
# Endereço: https://thayy29.github.io/app-rumo/
set -euo pipefail
raiz="$(pwd)"

# Travas para não perder o progresso de quem já usa o link (ADR-022).
if [ -n "$(git status --porcelain)" ]; then echo "Há mudanças sem commit. Faça o commit antes de publicar." >&2; exit 1; fi
npx tsc --noEmit
npx jest --ci
MIGRACOES="$(node -p "JSON.stringify(require('./drizzle/meta/_journal.json').entries.map((e) => e.tag))")"
git fetch -q origin gh-pages
# O link é um só: uma branch sem uma mudança de banco que já está no ar não pode ir por cima dela.
git show FETCH_HEAD:versao.json | node -e '
  const noAr = JSON.parse(require("fs").readFileSync(0, "utf8")).migracoes ?? [];
  const daqui = JSON.parse(process.argv[1]);
  const faltam = noAr.filter((t) => !daqui.includes(t));
  if (faltam.length) { console.error("Esta branch não tem mudanças de banco que já estão no ar: " + faltam.join(", ") + ". Traga-as antes de publicar."); process.exit(1); }
' "$MIGRACOES"

saida="$(mktemp -d)"
# Versão visível no rodapé do Hoje: confirma no celular que a atualização chegou.
export EXPO_PUBLIC_VERSAO="$(TZ=America/Sao_Paulo date +%d/%m\ %Hh%M) · $(git rev-parse --short HEAD)"
EXPO_OFFLINE=1 CI=1 npx expo export --platform web --output-dir "$saida"
# Toda tela tem de caber nos iPhones mais usados, sem rolar.
RAPIDO=1 node scripts/conferir-telas.js "$saida"
printf '{"versao":"%s","migracoes":%s}\n' "$EXPO_PUBLIC_VERSAO" "$MIGRACOES" > "$saida/versao.json"   # o app compara com a própria versão
cp "$saida/index.html" "$saida/404.html"   # abrir direto numa rota (ex.: /hoje) também funciona
touch "$saida/.nojekyll"                   # o GitHub Pages não pode esconder a pasta _expo
cd "$saida"
git init -q -b gh-pages
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -q -m "Versão web de teste"
git -c push.negotiate=true push -q -f "$(git -C "$raiz" remote get-url origin)" gh-pages
echo "Publicado em https://thayy29.github.io/app-rumo/"
