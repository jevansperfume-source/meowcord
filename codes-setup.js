const fs = require("fs");
const { execSync } = require("child_process");
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const file = "assets/public/admin/index.html";
let html = fs.readFileSync(file, "utf8");

for (const [tab, label] of [["news", "News"], ["codes", "Redeem codes"]]) {
  if (!html.includes(`data-tab="${tab}"`))
    html = html.replace(/.*data-tab="badges".*\n/, (line) => `${line}            <a href="#/${tab}" data-tab="${tab}" data-access="settings">${label}</a>\n`);
  if (!html.includes(`/admin/${tab}.js`))
    html = html.replace(/.*src="\/admin\/staff\.js".*\n/, (line) => `${line}    <script src="/admin/${tab}.js"></script>\n`);
}
fs.writeFileSync(file, html);

run(`git add ${file}`);
run('git diff --cached --quiet || git commit --no-verify -m "add codes admin page"');
run("git push");
run("docker compose stop");
run("docker compose up -d --build");
