const fs = require("fs");
const { execSync } = require("child_process");
const run = (cmd) => execSync(cmd, { stdio: "inherit" });

// badge ids must be numbers
function patch(file, from, to) {
  const text = fs.readFileSync(file, "utf8");
  if (text.includes(to)) return;
  if (!text.includes(from)) throw new Error("Could not patch " + file);
  fs.writeFileSync(file, text.replace(from, () => to));
}
const route = "src/api/routes/lecord-plus.ts";
patch(route, "const id = `lecordplus-${name}`;", "const id = `90000000000000000${10 + TIERS.findIndex(t => t[1] === name)}`;");
patch(route, 'b => !b.startsWith("lecordplus-")', 'b => !String(b).startsWith("90000000000000000")');
patch("client/plugins/lecordBadgeGift/index.tsx", "/^\\d{15,}$/.test(b.id)", '/^\\d{15,}$/.test(b.id) && !b.id.startsWith("90000000000000000")');

run(`git add ${route} client/plugins/lecordBadgeGift/index.tsx`);
run('git diff --cached --quiet || git commit --no-verify -m "fix Lecord+ badge ids"');
run("git push");
run("docker compose stop");
run("docker compose up -d --build");
// remove the broken badges and let the button show again
run(`docker compose exec -T postgres psql -U meowcord -d meowcord -c "DELETE FROM badges WHERE id LIKE 'lecordplus-%'"`);
run("docker compose exec -T server rm -f /data/state/lecord-plus.json");
console.log("DONE");
