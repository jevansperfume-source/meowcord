import SettingsPlugin from "@plugins/_core/settings";
import definePlugin from "@utils/types";
import { Button, React, RestAPI, showToast } from "@webpack/common";

let claimButton: HTMLButtonElement | null = null;
let checked = false;

const AdminPage = () => <Button onClick={() => window.location.assign("/admin")}>Open Admin Panel</Button>;
const AdminIcon = (props: { width?: number; height?: number }) => (
    <svg {...props} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" /></svg>
);

function showClaim() {
    claimButton = document.createElement("button");
    claimButton.textContent = "✨ Claim free Lecord+";
    claimButton.style.cssText = "position:fixed;top:4px;left:50%;transform:translateX(-50%);z-index:999;border:0;border-radius:999px;padding:6px 16px;font-weight:700;color:#fff;cursor:pointer;background:linear-gradient(90deg,#8b5cf6,#ec4899);box-shadow:0 2px 10px #8b5cf680";
    claimButton.onclick = () => RestAPI.post({ url: "/lecord-plus", body: {} })
        .then(() => {
            claimButton?.remove();
            showToast("🎉 Lecord+ claimed! Check your profile.", "success");
        })
        .catch(() => showToast("Couldn't claim, try again", "failure"));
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
