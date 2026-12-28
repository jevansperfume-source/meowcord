sed -i '/<li style="--feature: var(--color-feature-code)">/,/<\/li>/d' assets/public/index.html
git commit -m "remove open-source block" assets/public/index.html
git push
docker compose up -d --build
