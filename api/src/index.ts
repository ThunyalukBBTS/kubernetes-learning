import express, { Request, Response, NextFunction } from "express";

const app = express();
const port = process.env.PORT || 3000;
const yourName = process.env.YOUR_NAME || "404";
app.use(
    (req: Request, res: Response, next: NextFunction) => {
        const ip =
            req.headers["x-forwarded-for"] ||
            req.socket.remoteAddress ||
            "unknown";
        console.log(`[${new Date().toISOString()}] Request from IP: ${ip}`);
        next();
    }
);

app.get("/", (req: Request, res: Response) => {
    res.send(`Hello world, TypeScript + Express!: ${yourName}`);
});

app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
});
