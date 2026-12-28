ID=$(docker compose exec -T postgres psql -U meowcord -d meowcord -Atc "select id from users where not bot and email is not null order by created_at desc limit 1")
echo "Conta: $ID"
docker compose exec -T server bun scripts/ops/operator.mjs grant "$ID"
