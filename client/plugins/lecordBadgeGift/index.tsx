import * as DataStore from "@api/DataStore";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, React, RestAPI, Text, UserStore } from "@webpack/common";

type Badge = { id: string; description: string; icon: string };
let busy = false;

async function check() {
    const me = UserStore.getCurrentUser();
    if (!me || busy) return;
    busy = true;
    try {
        const { body } = await RestAPI.get({ url: `/users/${me.id}/profile` });
        // only badges made in the admin panel have long number ids
        const badges: Badge[] = (body.badges ?? []).filter((b: Badge) => /^\d{15,}$/.test(b.id) && !b.id.startsWith("90000000000000000"));
        const key = `lecord-badges-${me.id}`;
        const seen: string[] = (await DataStore.get(key)) ?? [];
        const fresh = badges.filter(b => !seen.includes(b.id));
        if (!fresh.length) return;
        await DataStore.set(key, [...seen, ...fresh.map(b => b.id)]);

        openModal((props: RenderModalProps) => (
            <Modal {...props} size="sm" title="🎉 You got a new badge!" actions={[{ text: "Awesome!", variant: "primary", onClick: props.onClose }]}>
                {fresh.map(b => (
                    <div key={b.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 12, textAlign: "center" }}>
                        <img src={`/badge-icons/${b.icon}.png`} width={80} height={80} alt="" />
                        <Text variant="text-md/normal">An admin gave you the <b>{b.description}</b> badge</Text>
                    </div>
                ))}
            </Modal>
        ));
    } catch (e) {
        console.error("[LecordBadgeGift]", e);
    } finally {
        busy = false;
    }
}

export default definePlugin({
    name: "LecordBadgeGift",
    description: "Tells people when an admin gives them a badge.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    start: check,
    flux: { CONNECTION_OPEN: check },
});
