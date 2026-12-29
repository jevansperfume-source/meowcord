import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, React, RestAPI, Text, TextInput, useState } from "@webpack/common";

let observer: MutationObserver | null = null;
let row: HTMLElement | null = null;

function RedeemModal(props: RenderModalProps) {
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [reward, setReward] = useState<{ name: string; icon: string } | null>(null);

    const redeem = () => RestAPI.post({ url: "/lecord-codes/redeem", body: { code } })
        .then(({ body }) => setReward(body))
        .catch(e => setError(e?.body?.message ?? "Couldn't redeem, try again"));

    return (
        <Modal {...props} size="sm" title={reward ? "Congrats! 🎉" : "Redeem a code"} actions={[reward
            ? { text: "Awesome!", variant: "primary", onClick: props.onClose }
            : { text: "Redeem", variant: "primary", onClick: redeem }]}>
            {reward ? (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                    <img src={`/badge-icons/${reward.icon}.png`} width={112} height={112} alt="" />
                    <Text variant="heading-lg/bold">You got {reward.name}</Text>
                </div>
            ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <TextInput placeholder="LC-XXXXXXXX-XXXXXXXX" value={code} onChange={(v: string) => { setCode(v); setError(""); }} />
                    {error && <Text variant="text-sm/normal" color="text-danger">{error}</Text>}
                </div>
            )}
        </Modal>
    );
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
    link.onclick = e => { e.preventDefault(); openModal(props => <RedeemModal {...props} />); };

    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    let first = true;
    while (walker.nextNode()) {
        if (!walker.currentNode.textContent?.trim()) continue;
        walker.currentNode.textContent = first ? "Redeem code" : "";
        first = false;
    }
    const svg = row.querySelector("svg");
    if (svg) {
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.innerHTML = '<path fill="currentColor" d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/>';
    }
    shop.after(row);
}

export default definePlugin({
    name: "LecordCodes",
    description: "Redeem codes for rewards.",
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
});
