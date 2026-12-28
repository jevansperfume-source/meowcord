import * as DataStore from "@api/DataStore";
import { addServerListElement, removeServerListElement, ServerListRenderPosition } from "@api/ServerList";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, React, Text, useEffect, useState } from "@webpack/common";

// Add new items at the TOP
const NEWS = [
    { date: "28 Dec", title: "What's New", text: "You can now read Lecord news here." },
    { date: "28 Dec", title: "Lecord Beta", text: "Lecord is open for testing. Expect some bugs!" },
];

const KEY = "lecord-news-seen";
const latest = String(NEWS.length);

function openNews() {
    openModal((props: RenderModalProps) => (
        <Modal {...props} size="sm" title="📣 What's New" actions={[{ text: "Close", variant: "primary", onClick: props.onClose }]}>
            {NEWS.map(item => (
                <div key={item.title} style={{ padding: "12px 0" }}>
                    <Text variant="text-xs/normal" color="text-muted">{item.date}</Text>
                    <Text variant="text-md/bold">{item.title}</Text>
                    <Text variant="text-sm/normal">{item.text}</Text>
                </div>
            ))}
        </Modal>
    ));
}

function NewsButton() {
    const [unread, setUnread] = useState(false);
    useEffect(() => {
        DataStore.get(KEY).then(seen => setUnread(seen !== latest));
    }, []);

    return (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
            <button
                aria-label="What's New"
                title="What's New"
                onClick={() => { setUnread(false); DataStore.set(KEY, latest); openNews(); }}
                style={{ position: "relative", width: 40, height: 40, borderRadius: 12, border: 0, cursor: "pointer", fontSize: 20, background: "linear-gradient(135deg, #8b5cf6, #ec4899)" }}
            >
                📣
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
