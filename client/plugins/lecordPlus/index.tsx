import SettingsPlugin from "@plugins/_core/settings";
import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Button, Modal, openModal, React, RestAPI, showToast, Text, useState } from "@webpack/common";

const TIERS: [string, number, string][] = [
    ["Starter", 0, ""], ["Bronze", 1, "1 month"], ["Silver", 3, "3 months"],
    ["Gold", 6, "6 months"], ["Platinum", 12, "1 year"], ["Diamond", 24, "2 years"],
    ["Emerald", 36, "3 years"], ["Ruby", 60, "5 years"], ["Opal", 72, "6+ years"],
];
const icon = (name: string) => `/badge-icons/lecordplus_${name.toLowerCase()}.png`;

let observer: MutationObserver | null = null;
let row: HTMLElement | null = null;

const AdminPage = () => <Button onClick={() => window.location.assign("/admin")}>Open Admin Panel</Button>;
const AdminIcon = (props: { width?: number; height?: number }) => (
    <svg {...props} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z" /></svg>
);

function PlusModal({ start, ...props }: RenderModalProps & { start?: number }) {
    const [since, setSince] = useState(start);
    const months = since ? Math.floor((Date.now() - since) / (30 * 86400000)) : -1;
    const current = TIERS.filter(t => months >= t[1]).length - 1;
    const tier = TIERS[Math.max(current, 0)];
    const next = TIERS[current + 1];
    const progress = since && next ? Math.min(100, ((months - tier[1]) / (next[1] - tier[1])) * 100) : 100;

    const claim = () => RestAPI.post({ url: "/lecord-plus", body: {} })
        .then(() => setSince(Date.now()))
        .catch(() => showToast("Couldn't claim, try again", "failure"));

    return (
        <Modal {...props} size="md" title="Lecord+" actions={[since
            ? { text: "Done", variant: "primary", onClick: props.onClose }
            : { text: "Get free Lecord+", variant: "primary", onClick: claim }]}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, textAlign: "center" }}>
                <img src={icon(tier[0])} width={112} height={112} alt="" />
                <Text variant="heading-xl/bold">Lecord+ {tier[0]}</Text>
                <Text variant="text-sm/normal" color="text-muted">
                    {since ? `Member since ${new Date(since).toLocaleDateString()}` : "Claim it for free. Your badge levels up over time."}
                </Text>
            </div>

            {since && next && (
                <div style={{ margin: "16px 0" }}>
                    <Text variant="text-sm/semibold">{next[1] - months} more month(s) until {next[0]}</Text>
                    <div style={{ height: 8, borderRadius: 4, marginTop: 8, background: "var(--background-mod-strong)" }}>
                        <div style={{ width: `${progress}%`, height: 8, borderRadius: 4, background: "#5865f2" }} />
                    </div>
                </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginTop: 16, textAlign: "center" }}>
                {TIERS.map(([name, , label], i) => (
                    <div key={name}>
                        <img src={icon(name)} width={48} height={48} alt="" style={{ opacity: i <= current ? 1 : 0.4 }} />
                        <Text variant="text-sm/semibold">{name}</Text>
                        <Text variant="text-xs/normal" color="text-muted">{i > current ? "🔒 " : ""}{label}</Text>
                    </div>
                ))}
            </div>
        </Modal>
    );
}

async function openPlus() {
    try {
        const { body } = await RestAPI.get({ url: "/lecord-plus" });
        if (body.admin && !SettingsPlugin.customEntries.some(e => e.key === "lecord_admin"))
            SettingsPlugin.customEntries.push({ key: "lecord_admin", title: "Admin Panel", Component: AdminPage, Icon: AdminIcon });
        openModal(props => <PlusModal {...props} start={body.since} />);
    } catch {
        showToast("Couldn't load Lecord+", "failure");
    }
}

// copies the Shop row, so it looks like the rest of the sidebar
function addRow() {
    if (row?.isConnected) return;
    const shop = document.querySelector('a[href="/shop"], a[href="/store"]')?.closest("li");
    if (!shop) return;

    row = shop.cloneNode(true) as HTMLElement;
    const link = row.querySelector("a")!;
    link.removeAttribute("href");
    link.removeAttribute("aria-current");
    link.removeAttribute("data-list-item-id");
    link.style.cursor = "pointer";
    link.onclick = e => { e.preventDefault(); openPlus(); };

    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    let first = true;
    while (walker.nextNode()) {
        if (!walker.currentNode.textContent?.trim()) continue;
        walker.currentNode.textContent = first ? "Lecord+" : "";
        first = false;
    }
    const svg = row.querySelector("svg");
    if (svg) {
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.innerHTML = '<path fill="currentColor" d="M3 4l5 4h8l5-4v10c0 9-18 9-18 0z"/>';
    }
    shop.after(row);
}

export default definePlugin({
    name: "LecordPlus",
    description: "Lecord+ ranks and an admin shortcut.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    start() {
        observer = new MutationObserver(addRow);
        observer.observe(document.body, { childList: true, subtree: true });
        addRow();
    },
    stop() {
        observer?.disconnect();
        row?.remove();
    },
    flux: {
        CONNECTION_OPEN: () => {
            RestAPI.get({ url: "/lecord-plus" }).then(({ body }) => {
                if (body.admin && !SettingsPlugin.customEntries.some(e => e.key === "lecord_admin"))
                    SettingsPlugin.customEntries.push({ key: "lecord_admin", title: "Admin Panel", Component: AdminPage, Icon: AdminIcon });
            }).catch(() => { });
        },
    },
});
