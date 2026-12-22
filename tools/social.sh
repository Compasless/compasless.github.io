#!/usr/bin/env bash
# Run from the repository root with librsvg, ImageMagick, Manrope and Noto Sans Mono.
set -euo pipefail
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cat > "$work/social.svg" <<SVG
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="630">
  <rect width="1200" height="630" fill="#08090a"/>
  <image xlink:href="data:image/webp;base64,$(base64 -w0 assets/arati/hero.webp)" x="389" y="29" width="822" height="587"/>
  <image xlink:href="data:image/png;base64,$(base64 -w0 assets/compasless-mark.png)" x="44" y="44" width="62" height="62"/>
  <g fill="#f6f5f1" font-family="Manrope, sans-serif">
    <text x="114" y="88" font-size="37" font-weight="800" letter-spacing="-1.6">Compasless</text>
    <text x="44" y="359" font-size="176" font-weight="800" letter-spacing="-11">Arati</text>
    <text x="54" y="417" font-size="28" font-weight="500" letter-spacing="-.9">Open-source robotics</text>
    <text x="54" y="454" font-size="28" font-weight="500" letter-spacing="-.9">from Dhaka.</text>
  </g>
  <path d="M54 557H1146" stroke="#454548" stroke-width="2"/><path d="M54 557H145" stroke="#ff4935" stroke-width="4"/>
</svg>
SVG
rsvg-convert "$work/social.svg" | magick png:- -sampling-factor 4:4:4 -quality 94 assets/arati-social.jpg
