#!/usr/bin/env bash
# Converte as imagens-fonte (PNG em alta) em AVIF + WebP responsivos para public/img.
# Uso: scripts/optimize-images.sh            (requer ffmpeg com libaom-av1 e libwebp)
#
# Cada linha de IMAGES: <arquivo-fonte em design/raw> <nome de saida> <larguras separadas por virgula>
# O componente <Picture> espera exatamente os arquivos <nome>-<largura>.{avif,webp}.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/design/raw"
OUT="$ROOT/public/img"
AVIF_CRF="${AVIF_CRF:-34}"      # menor = mais qualidade; 30-38 e o ponto bom para ilustracao
WEBP_Q="${WEBP_Q:-72}"

IMAGES=(
  "hero.png hero 360,480,640,800"
)

command -v ffmpeg >/dev/null || { echo "ffmpeg nao encontrado" >&2; exit 1; }
mkdir -p "$OUT"

for entry in "${IMAGES[@]}"; do
  read -r file name widths <<<"$entry"
  [[ -f "$SRC/$file" ]] || { echo "fonte ausente: $SRC/$file" >&2; exit 1; }
  IFS=',' read -ra ws <<<"$widths"
  for w in "${ws[@]}"; do
    scale="scale=${w}:-2:flags=lanczos"
    ffmpeg -loglevel error -y -i "$SRC/$file" -vf "$scale" \
      -c:v libaom-av1 -still-picture 1 -crf "$AVIF_CRF" -cpu-used 4 -pix_fmt yuv420p "$OUT/$name-$w.avif"
    ffmpeg -loglevel error -y -i "$SRC/$file" -vf "$scale" \
      -c:v libwebp -quality "$WEBP_Q" -compression_level 6 "$OUT/$name-$w.webp"
  done
done

du -ch "$OUT"/* | tail -1
ls -la "$OUT"
