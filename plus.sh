mkdir -p assets/badge-icons
for t in bronze:cd7f32 silver:9ca3af gold:f5b301 platinum:38bdf8; do
echo "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='11' fill='#${t#*:}'/><path fill='#fff' d='M6 6l4 3h4l4-3v8c0 6-12 6-12 0z'/><circle cx='9.5' cy='13' r='1.3' fill='#${t#*:}'/><circle cx='14.5' cy='13' r='1.3' fill='#${t#*:}'/></svg>" > assets/badge-icons/lecordplus_${t%:*}.svg
done
git add assets/badge-icons/lecordplus_*.svg
git commit -m "add Lecord+ badges"
git push
docker compose up -d --build
