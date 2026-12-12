#!/bin/bash
# Espera o GitHub Pages publicar os d.json que estão no repositório (o app só mostra o show novo depois disso).
# Notificação só sai quando o artista, ao abrir o app, já vê os detalhes. Máximo 8 min; depois segue mesmo assim.
U=https://dromentretenimento.com/sistema
for i in $(seq 1 48); do
  F=0
  for a in */d.json dev/*/d.json; do
    [ -f "$a" ] || continue
    l=$(sha1sum "$a" | cut -c1-40); r=$(curl -fsL --max-time 20 -H 'Cache-Control: no-cache' "$U/$a" | sha1sum | cut -c1-40)
    [ "$l" = "$r" ] || { F=1; echo "aguardando $a"; break; }
  done
  [ $F = 0 ] && { echo "Pages publicado ($((i*10-10))s)"; exit 0; }
  sleep 10
done
echo "Pages não confirmou em 8 min; seguindo"
