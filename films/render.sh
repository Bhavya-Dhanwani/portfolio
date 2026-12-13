#!/bin/sh
# Renders the films into public/work: one wide for desktops, one tall for phones. "sh render.sh duevora" does just that one.
cd "$(dirname "$0")" || exit 1
for film in ${@:-sasta-docker hateable katitor knowhere duevora}; do
  sed 's/data-width="1920" data-height="1080"/data-width="1080" data-height="1920"/' "$film.html" > "$film-tall.html"
  for f in "$film" "$film-tall"; do
    npx hyperframes render . -c "$f.html" -o "renders/$f.mp4" --quiet || exit 1
    case $f in *-tall) size=720:1280 ;; *) size=1600:900 ;; esac
    ffmpeg -y -v error -i "renders/$f.mp4" -an -vf "scale=$size:flags=lanczos" -c:v libx264 -preset veryslow -crf 25 -pix_fmt yuv420p -movflags +faststart "../public/work/$f.mp4"
  done
  rm "$film-tall.html"
done
