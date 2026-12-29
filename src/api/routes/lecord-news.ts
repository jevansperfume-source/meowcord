import { Request, Response, Router } from "express";
import { readFileSync, writeFileSync } from "node:fs";
import { route } from "@spacebar/api/middlewares";

const router = Router({ mergeParams: true });
const FILE = "lecord-news.json";
type News = { id: string; date: string; title: string; text: string; image?: string };

const load = (): News[] => {
    try {
        return JSON.parse(readFileSync(FILE, "utf8"));
    } catch {
        return [];
    }
};
const save = (news: News[]) => writeFileSync(FILE, JSON.stringify(news));

router.get("/", route({ spacebarOnly: true }), async (req: Request, res: Response) => {
    res.json({ news: load() });
});

router.post("/", route({ right: "OPERATOR", spacebarOnly: true }), async (req: Request, res: Response) => {
    const title = String(req.body?.title ?? "").trim().slice(0, 100);
    const text = String(req.body?.text ?? "").trim().slice(0, 2000);
    const image = String(req.body?.image ?? "");
    if (!title || !text) return void res.status(400).json({ message: "Title and text are required" });
    if (image && (!/^data:image\/(png|jpeg|webp);base64,/.test(image) || image.length > 1_500_000))
        return void res.status(400).json({ message: "Invalid or too large image" });
    const item = { id: String(Date.now()), date: new Date().toISOString().slice(0, 10), title, text, image };
    save([item, ...load()].slice(0, 10));
    res.status(201).json(item);
});

router.delete("/:id", route({ right: "OPERATOR", spacebarOnly: true }), async (req: Request, res: Response) => {
    save(load().filter(item => item.id !== req.params.id));
    res.sendStatus(204);
});

export default router;
