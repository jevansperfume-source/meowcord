if [ ! -f .env ]; then
cp .env.example .env
sed -i "s|^DOMAIN=.*|DOMAIN=https://$CODESPACE_NAME-3001.app.github.dev|" .env
sed -i "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|" .env
sed -i "s|^WRTC_PUBLIC_IP=.*|WRTC_PUBLIC_IP=127.0.0.1|" .env
sed -i "s|^COMPOSE_PROFILES=.*|COMPOSE_PROFILES=|" .env
fi
docker compose up -d --build
