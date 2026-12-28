sed -i 's|this instance is running <a href="https://github.com/meowcorded/meowcord">meowcord</a>!|<a href="https://github.com/jevansperfume-source/meowcord">Source code</a>|' assets/public/index.html src/bundle/ClientHtml.ts
git commit -m "Lecord footer" assets/public/index.html src/bundle/ClientHtml.ts
git push
docker compose up -d --build
