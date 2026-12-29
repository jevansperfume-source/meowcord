TABS.news = async function renderNews(view) {
  view.innerHTML = `
    <div class="page-head"><div><h1>News</h1></div></div>
    <div class="card" style="display:grid;gap:12px">
      <input id="news-title" placeholder="Title" maxlength="100">
      <textarea id="news-text" placeholder="What's new?" rows="6" maxlength="2000"></textarea>
      <label>Image (optional) <input id="news-image" type="file" accept="image/*"></label>
      <button class="btn" id="news-send" type="button">Publish</button>
    </div>
    <div id="news-list"></div>`;
  const get = (id) => view.querySelector(`#news-${id}`);
  let image = "";

  get("image").onchange = async () => {
    const file = get("image").files[0];
    if (!file) return;
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 900 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width * scale;
    canvas.height = bitmap.height * scale;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    image = canvas.toDataURL("image/jpeg", 0.85);
  };

  const refresh = async () => {
    const { news } = await api("/lecord-news");
    get("list").replaceChildren(...news.map((item) => {
      const card = document.createElement("div");
      card.className = "card";
      const title = document.createElement("h3");
      title.textContent = `${item.title} (${item.date})`;
      const remove = document.createElement("button");
      remove.className = "btn ghost small";
      remove.textContent = "Delete";
      remove.onclick = () => act(remove, async () => {
        await api(`/lecord-news/${item.id}`, { method: "DELETE" });
        await refresh();
      }, "News deleted");
      card.append(title, remove);
      return card;
    }));
  };

  get("send").onclick = () => act(get("send"), async () => {
    await api("/lecord-news", {
      method: "POST",
      body: { title: get("title").value, text: get("text").value, image },
    });
    get("title").value = get("text").value = get("image").value = image = "";
    await refresh();
  }, "News published");

  await refresh();
};
