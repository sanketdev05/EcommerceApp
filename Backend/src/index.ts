import express from "express"
import cors from "cors"
import "dotenv/config"

import path from "node:path"
import fs from "node:fs"

import { clerkMiddleware } from '@clerk/express'
import { clerkWebhookHandler } from "./webhooks/clerk"
import { polarWebhookHandler } from "./webhooks/polar"
import { getEnv } from "./lib/env"
// import job from "./lib/cron"
import { sentryClerkUserMiddleware } from "./middleware/sentryClerkUser";


import meRouter from "./routes/meRouter"
import productRouter from "./routes/productRouter"
import streamRouter from "./routes/streamRouter"
import checkoutRouter from "./routes/checkoutRouter"
import adminRouter from "./routes/adminRouter"
import orderRouter from "./routes/orderRouter"

const env = getEnv()
const app = express()

// it's important that you don't parse the webhook event data, it should be in the raw format
const rawJson = express.raw({ type: "application/json", limit: "1mb" })

app.post("/webhook/clerk", rawJson, async (req, res, next) => {
    try {
        await clerkWebhookHandler(req, res)
    } catch (error) {
        next(error);
    }
})

app.post("/webhooks/polar", rawJson, async (req, res, next) => {
    try {
        await polarWebhookHandler(req, res)
    } catch (error) {
        next(error);
    }
})

app.use(express.json())
app.use(cors())
app.use(clerkMiddleware())
app.use(sentryClerkUserMiddleware);

app.get("/health", (_req, res) => {
    res.send({ ok: true })
})

app.use("/api/me", meRouter)
app.use("/api/products", productRouter)
app.use("/api/stream", streamRouter)
app.use("/api/checkout", checkoutRouter)
app.use("/api/admin", adminRouter)
app.use("/api/order", orderRouter)

const publicDir = path.join(process.cwd(), "public");
if (fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));

    app.get("/{*any}", (req, res, next) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
            next();
            return;
        }

        if (req.path.startsWith("/api") || req.path.startsWith("/webhooks")) {
            next();
            return;
        }

        res.sendFile(path.join(publicDir, "index.html"), (err) => next(err));
    });
}

// sentry will be attached to the response object
app.use(
    (_err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        const sentryId = (res as express.Response & { sentry?: string }).sentry;

        res.status(500).json({
            error: "Internal server error",
            ...(sentryId !== undefined && { sentryId }),
        });
    },
);


app.listen(env.PORT, () => {
    console.log("listening on port:", env.PORT)

    // This will keep deployement alive by sending get request every 14 minutes.
    // if (env.NODE_ENV === "production") {
    //     job.start()
    // }

})
