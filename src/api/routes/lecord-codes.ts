import { randomBytes } from "node:crypto";
import { Request, Response, Router } from "express";
import { readFileSync, writeFileSync } from "node:fs";
import { route } from "@spacebar/api/middlewares";
import { Badge, User } from "@spacebar/database";

const router = Router({ mergeParams: true });
const FILE = "lecord-codes.json";
type Code = { code: string; badge: string; name: string; uses: number; usedBy: string[] };
const tries = new Map<string, number[]>();

const load = (): Code[] => {
    try {
        return JSON.parse(readFileSync(FILE, "utf8"));
    } catch {
        return [];
    }
};
const save = (codes: Code[]) => writeFileSync(FILE, JSON.stringify(codes));
const fail = (res: Response, message: string, status = 400) => void res.status(status).json({ message });

router.get("/", route({ right: "OPERATOR", spacebarOnly: true }), async (req: Request, res: Response) => {
    res.json({ codes: load() });
});

router.post("/", route({ right: "OPERATOR", spacebarOnly: true }), async (req: Request, res: Response) => {
    const badge = await Badge.findOne({ where: { id: String(req.body?.badge) } });
    if (!badge) return fail(res, "Pick a badge");
    const uses = Math.min(1000, Math.max(1, Math.floor(Number(req.body?.uses)) || 1));
    const code = `LC-${randomBytes(4).toString("hex")}-${randomBytes(4).toString("hex")}`.toUpperCase();
    save([{ code, badge: badge.id, name: badge.description, uses, usedBy: [] }, ...load()]);
    res.status(201).json({ code });
});

router.delete("/:code", route({ right: "OPERATOR", spacebarOnly: true }), async (req: Request, res: Response) => {
    save(load().filter(c => c.code !== req.params.code));
    res.sendStatus(204);
});

router.post("/redeem", route({ spacebarOnly: true }), async (req: Request, res: Response) => {
    // at most 5 tries a minute, so codes can't be guessed
    const recent = (tries.get(req.user_id) ?? []).filter(t => Date.now() - t < 60000);
    if (recent.length >= 5) return fail(res, "Too many tries, wait a minute", 429);
    tries.set(req.user_id, [...recent, Date.now()]);

    const input = String(req.body?.code ?? "").trim().toUpperCase();
    const found = load().find(c => c.code === input);
    if (!found) return fail(res, "That code doesn't exist");

    const badge = await Badge.findOne({ where: { id: found.badge } });
    if (!badge) return fail(res, "That reward no longer exists");
    const user = await User.findOneOrFail({ where: { id: req.user_id }, select: { id: true, badge_ids: true } });
    const owned = (user.badge_ids ?? []).map(String);
    if (owned.includes(badge.id)) return fail(res, "You already have this badge");

    // read again with no await before saving, so a code can't be used too many times
    const codes = load();
    const entry = codes.find(c => c.code === input);
    if (!entry || entry.usedBy.includes(req.user_id) || entry.usedBy.length >= entry.uses) return fail(res, "That code was already used");
    entry.usedBy.push(req.user_id);
    save(codes);

    await User.update({ id: req.user_id }, { badge_ids: [...owned, badge.id] });
    res.json({ name: badge.description, icon: badge.icon });
});

export default router;
