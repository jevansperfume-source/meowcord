import definePlugin from "@utils/types";
import type { RenderModalProps } from "@vencord/discord-types";
import { Modal, openModal, React, Text, UserStore } from "@webpack/common";

let shown = false;

function Cat() {
    return (
        <svg width="96" height="96" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M15 45 L18 10 L42 27 H58 L82 10 L85 45 Q90 88 50 88 Q10 88 15 45Z" fill="#8b5cf6" />
            <circle cx="36" cy="52" r="7" fill="#fff" />
            <circle cx="64" cy="52" r="7" fill="#fff" />
            <path d="M42 68 Q46 74 50 68 Q54 74 58 68" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
    );
}

function showPopup() {
    if (shown || !UserStore.getCurrentUser()) return;
    shown = true;
    openModal((props: RenderModalProps) => (
        <Modal
            {...props}
            size="sm"
            title="Lecord is in beta 🐱"
            actions={[{ text: "Got it!", variant: "primary", onClick: props.onClose }]}
        >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, textAlign: "center" }}>
                <Cat />
                <Text variant="text-md/normal">
                    Welcome to Lecord! We're still testing, so you may find bugs. Thanks for trying it out!
                </Text>
            </div>
        </Modal>
    ));
}

export default definePlugin({
    name: "LecordBeta",
    description: "Shows the Lecord beta notice after login.",
    authors: [{ name: "Lecord", id: 0n }],
    required: true,
    start: showPopup,
    flux: { CONNECTION_OPEN: showPopup },
});
