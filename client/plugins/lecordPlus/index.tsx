import SettingsPlugin from "@plugins/_core/settings";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Button, Modal, openModal, React, RestAPI, showToast, Text } from "@webpack/common";

let claimButton: HTMLButtonElement | null = null;
let checked = false;

const AdminPage = () => <Button onClick={() => window.location.assign("/admin")}>Open Admin Panel</Button>;
const AdminIcon = (props: { width?: number; height?: number }) => (
    <svg {...props} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" /></svg>
);

function claim() {
    RestAPI.post({ url: "/lecord-plus", body: {} })
        .then(({ body }) => {
            claimButton?.remove();
            openModal((props: RenderModalProps) => (
                <Modal {...props} size="sm" title="Welcome to Lecord+" actions={[{ text: "Done", variant: "primary", onClick: props.onClose }]}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                        <img src={`/badge-icons/lecordplus_${body.tier}.png`} width={112} height={112} alt="" />
                        <Text variant="text-md/normal">Your badge levels up the longer you have Lecord+.</Text>
                    </div>
                </Modal>
            ));
        })
        .catch(() => showToast("Couldn't claim, try again", "failure"));
}

function showClaim() {
    claimButton = document.createElement("button");
    claimButton.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h16v3H4zm1 4h6v8H5zm8 0h6v8h-6zM8 3c2 0 3 2 4 4 1-2 2-4 4-4a2.5 2.5 0 0 1 0 5H8a2.5 2.5 0 0 1 0-5Z"/></svg><span>Get free Lecord+</span>';
    claimButton.style.cssText = "position:fixed;top:4px;right:56px;z-index:999;display:flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:8px;border:1px solid var(--border-subtle);background:var(--background-mod-normal);color:var(--text-default,var(--text-normal));font:600 14px var(--font-primary);cursor:pointer";
    claimButton.onmouseenter = () => claimButton!.style.background = "var(--background-mod-strong)";
    claimButton.onmouseleave = () => claimButton!.style.background = "var(--background-mod-normal)";
    claimButton.onclick = claim;
    document.body.appendChild(claimButton);
}

async function check() {
    if (checked) return;
    checked = true;
    try {
        const { body } = await RestAPI.get({ url: "/lecord-plus" });
        if (!body.claimed) showClaim();
        if (body.admin && !SettingsPlugin.customEntries.some(e => e.key === "lecord_admin"))
            SettingsPlugin.customEntries.push({ key: "lecord_admin", title: "Admin Panel", Component: AdminPage, Icon: AdminIcon });
    } catch {
        checked = false;
    }
}

export default definePlugin({
    name: "LecordPlus",
    description: "Free Lecord+ badge and an admin shortcut.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    flux: { CONNECTION_OPEN: check },
});
