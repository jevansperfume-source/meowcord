import * as DataStore from "@api/DataStore";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, React, RestAPI, Text, UserStore } from "@webpack/common";

type News = { id: string; date: string; title: string; text: string; image?: string };
let busy = false;

async function check() {
    const me = UserStore.getCurrentUser();
    if (!me || busy) return;
    busy = true;
    try {
        const { body } = await RestAPI.get({ url: "/lecord-news" });
        const key = `lecord-news-${me.id}`;
        const seen: string[] = (await DataStore.get(key)) ?? [];
        const fresh: News[] = body.news.filter((n: News) => !seen.includes(n.id));
        if (!fresh.length) return;
        await DataStore.set(key, body.news.map((n: News) => n.id));

        openModal((props: RenderModalProps) => (
            <Modal {...props} size="md" title="What's New" actions={[{ text: "Got it", variant: "primary", onClick: props.onClose }]}>
                {fresh.map(n => (
                    <div key={n.id} style={{ marginBottom: 32 }}>
                        {n.image && <img src={n.image} alt="" style={{ width: "100%", borderRadius: 12, marginBottom: 16 }} />}
                        <Text variant="heading-xl/bold">{n.title}</Text>
                        <Text variant="text-xs/semibold" color="text-muted">{n.date}</Text>
                        <Text variant="text-md/normal" style={{ whiteSpace: "pre-wrap" }}>{n.text}</Text>
                    </div>
                ))}
            </Modal>
        ));
    } catch (e) {
        console.error("[LecordNews]", e);
    } finally {
        busy = false;
    }
}

export default definePlugin({
    name: "LecordNews",
    description: "Shows unread Lecord news after login.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    start: check,
    flux: { CONNECTION_OPEN: check },
});
