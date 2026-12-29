const fs = require("fs");
const { execSync } = require("child_process");
const T = [["starter","#8791b5","#3f4766"],["bronze","#e8833a","#6e2a0c"],["silver","#c3ced6","#4b5a68"],["gold","#ffcc4d","#7a4a00"],["platinum","#5cc8ff","#0b3a66"],["diamond","#c59bff","#3b1a78"],["emerald","#7be04a","#0f4d22"],["ruby","#ff6d94","#6b0b2a"],["opal","#9ff3ff","#2b2a6b"]];

fs.mkdirSync("assets/badge-icons", { recursive: true });
T.forEach(([n, c, d], i) => {
  const big = i >= 6;
  const ring = i === 8 ? "url(#o)" : c;
  const gem = (x, y, r) => `<path fill="#fff" stroke="${d}" d="M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z"/>`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="o" x2="1" y2="1"><stop stop-color="#9ff3ff"/><stop offset=".5" stop-color="#c59bff"/><stop offset="1" stop-color="#ffa6d5"/></linearGradient></defs>`;
  if (big) s += `<path fill="${ring}" d="M14 18 1 14l5 9-4 2 6 7-3 3 11 6zM50 18l13-4-5 9 4 2-6 7 3 3-11 6z"/>`;
  s += `<circle cx="32" cy="32" r="${big ? 23 : 28}" fill="${ring}"/><circle cx="32" cy="32" r="${big ? 18 : 22}" fill="${d}"/>`;
  if (i >= 2) s += `<circle cx="32" cy="32" r="${big ? 20.5 : 25}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="10 6"/>`;
  s += `<path fill="${ring}" d="M20 19l8 6h8l8-6v17c0 14-24 14-24 0z"/><circle cx="27" cy="33" r="3" fill="${d}"/><circle cx="37" cy="33" r="3" fill="${d}"/><path d="M28 40q2 3 4 0q2 3 4 0" fill="none" stroke="${d}" stroke-width="1.8" stroke-linecap="round"/>`;
  if (i >= 4) s += gem(32, big ? 10 : 6, 5);
  if (i >= 5) s += gem(32, big ? 54 : 58, 4);
  if (i >= 7) s += gem(11, 32, 3.5) + gem(53, 32, 3.5);
  fs.writeFileSync(`assets/badge-icons/lecordplus_${n}.svg`, s + "</svg>");
});

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
run("git add assets/badge-icons/lecordplus_*.svg");
run('git diff --cached --quiet || git commit -m "add Lecord+ badges"');
run("git push");
run("docker compose up -d --build");
