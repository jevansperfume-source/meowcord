import { Request, Response, Router } from "express";
import { readFileSync, writeFileSync } from "node:fs";
import { route } from "@spacebar/api/middlewares";
import { Badge, User } from "@spacebar/database";

const router = Router({ mergeParams: true });
const FILE = "lecord-plus.json";
const TIERS = [
    { months: 12, name: "platinum" },
    { months: 6, name: "gold" },
    { months: 3, name: "silver" },
    { months: 0, name: "bronze" },
];

const load = (): Record<string, number> => {
    try {
        return JSON.parse(readFileSync(FILE, "utf8"));
    } catch {
        return {};
    }
};

async function updateBadge(userId: string, since: number) {
    const months = Math.floor((Date.now() - since) / (30 * 86400000));
    const { name } = TIERS.find(t => months >= t.months)!;
    const id = `lecordplus-${name}`;
    if (!(await Badge.findOne({ where: { id } })))
        await Badge.create({ id, description: `Lecord+ ${name[0].toUpperCase()}${name.slice(1)}`, icon: `lecordplus_${name}` }).save();
    const user = await User.findOneOrFail({ where: { id: userId }, select: { id: true, badge_ids: true } });
    const others = (user.badge_ids ?? []).filter(b => !b.startsWith("lecordplus-"));
    await User.update({ id: userId }, { badge_ids: [...others, id] });
}

router.get("/", route({ spacebarOnly: true }), async (req: Request, res: Response) => {
    const since = load()[req.user_id];
    if (since) await updateBadge(req.user_id, since);
    res.json({ claimed: !!since, admin: req.rights.has("OPERATOR") });
});

router.post("/", route({ spacebarOnly: true }), async (req: Request, res: Response) => {
    const claims = load();
    claims[req.user_id] ??= Date.now();
    writeFileSync(FILE, JSON.stringify(claims));
    await updateBadge(req.user_id, claims[req.user_id]);
    res.json({ claimed: true });
});

export default router;
