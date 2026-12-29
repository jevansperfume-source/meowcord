F=assets/public/admin/index.html
grep -q 'data-tab="news"' $F || sed -i '/data-tab="badges"/a\            <a href="#/news" data-tab="news" data-access="settings">News</a>' $F
grep -q '/admin/news.js' $F || sed -i '/src="\/admin\/staff.js"/a\    <script src="/admin/news.js"></script>' $F
git commit -m "add news admin page" $F
git push
docker compose up -d --build
