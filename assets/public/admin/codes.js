TABS.codes = async function renderCodes(view) {
  view.innerHTML = `
    <div class="page-head"><div><h1>Redeem codes</h1></div></div>
    <div class="card" style="display:grid;gap:12px">
      <label>Reward <select id="code-badge"></select></label>
      <label>How many people can use it <input id="code-uses" type="number" min="1" max="1000" value="1"></label>
      <button class="btn" id="code-make" type="button">Generate code</button>
    </div>
    <div id="code-list"></div>`;
  const get = (id) => view.querySelector(`#code-${id}`);

  for (const badge of await api("/admin/badges"))
    get("badge").append(new Option(badge.description, badge.id));

  const refresh = async () => {
    const { codes } = await api("/lecord-codes");
    get("list").replaceChildren(...codes.map((item) => {
      const card = document.createElement("div");
      card.className = "card";
      const title = document.createElement("h3");
      title.textContent = item.code;
      title.style.userSelect = "all";
      const info = document.createElement("p");
      info.textContent = `${item.name} · used ${item.usedBy.length}/${item.uses}`;
      const remove = document.createElement("button");
      remove.className = "btn ghost small";
      remove.textContent = "Delete";
      remove.onclick = () => act(remove, async () => {
        await api(`/lecord-codes/${item.code}`, { method: "DELETE" });
        await refresh();
      }, "Code deleted");
      card.append(title, info, remove);
      return card;
    }));
  };

  get("make").onclick = () => act(get("make"), async () => {
    await api("/lecord-codes", { method: "POST", body: { badge: get("badge").value, uses: get("uses").value } });
    await refresh();
  }, "Code created");

  await refresh();
};
