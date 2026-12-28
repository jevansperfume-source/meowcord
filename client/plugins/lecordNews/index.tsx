import * as DataStore from "@api/DataStore";
import { addServerListElement, removeServerListElement, ServerListRenderPosition } from "@api/ServerList";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Button, Modal, openModal, React, RestAPI, showToast, Text, TextInput, useEffect, useState } from "@webpack/common";

const URL = "/lecord-news";
const KEY = "lecord-news-seen";
type News = { id: string; date: string; title: string; text: string };

const load = async () => (await RestAPI.get({ url: URL })).body as { news: News[]; canPost: boolean };

function NewsModal(props: RenderModalProps) {
    const [news, setNews] = useState<News[]>([]);
    const [canPost, setCanPost] = useState(false);
    const [title, setTitle] = useState("");
    const [text, setText] = useState("");

    const refresh = () => load().then(data => {
        setNews(data.news);
        setCanPost(data.canPost);
        DataStore.set(KEY, data.news[0]?.id);
    }).catch(() => showToast("Couldn't load the news", "failure"));

    useEffect(() => { refresh(); }, []);

    const publish = () => RestAPI.post({ url: URL, body: { title, text } })
        .then(() => { setTitle(""); setText(""); refresh(); })
        .catch(() => showToast("Couldn't publish", "failure"));

    return (
        <Modal {...props} size="md" title="📣 What's New" actions={[{ text: "Close", variant: "primary", onClick: props.onClose }]}>
            {canPost && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                    <TextInput placeholder="Title" value={title} onChange={setTitle} />
                    <TextInput placeholder="What's new?" value={text} onChange={setText} />
                    <Button disabled={!title.trim() || !text.trim()} onClick={publish}>Publish</Button>
                </div>
            )}
            {!news.length && <Text variant="text-sm/normal" color="text-muted">No news yet.</Text>}
            {news.map(item => (
                <div key={item.id} style={{ padding: "12px 0" }}>
                    <Text variant="text-xs/normal" color="text-muted">{item.date}</Text>
                    <Text variant="text-md/bold">{item.title}</Text>
                    <Text variant="text-sm/normal">{item.text}</Text>
                    {canPost && (
                        <Button size={Button.Sizes.MIN} look={Button.Looks.LINK} onClick={() => RestAPI.del({ url: `${URL}/${item.id}` }).then(refresh)}>
                            Delete
                        </Button>
                    )}
                </div>
            ))}
        </Modal>
    );
}

function NewsButton() {
    const [unread, setUnread] = useState(false);
    const [hover, setHover] = useState(false);

    useEffect(() => {
        Promise.all([load(), DataStore.get(KEY)])
            .then(([data, seen]) => setUnread(!!data.news[0] && data.news[0].id !== seen))
            .catch(() => { });
    }, []);

    return (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <button
                aria-label="What's New"
                title="What's New"
                onMouseEnter={() => setHover(true)}
                onMouseLeave={() => setHover(false)}
                onClick={() => { setUnread(false); openModal(props => <NewsModal {...props} />); }}
                style={{
                    position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
                    width: 40, height: 40, padding: 0, border: 0, borderRadius: 12, cursor: "pointer",
                    background: hover ? "#5865f2" : "var(--background-mod-normal)",
                    color: hover ? "#fff" : "var(--interactive-normal, #80848e)",
                    transition: "background .15s, color .15s",
                }}
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3 9 8H4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1l1.5 6H10l-1.3-6H9l10 5a1 1 0 0 0 1.5-.9V3.9A1 1 0 0 0 19 3Z" />
                </svg>
                {unread && <span style={{ position: "absolute", top: -3, right: -3, width: 12, height: 12, borderRadius: "50%", background: "#f23f43" }} />}
            </button>
        </div>
    );
}

export default definePlugin({
    name: "LecordNews",
    description: "Adds a What's New button to the server list.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    dependencies: ["ServerListAPI"],
    start: () => addServerListElement(ServerListRenderPosition.In, NewsButton),
    stop: () => removeServerListElement(ServerListRenderPosition.In, NewsButton),
});
