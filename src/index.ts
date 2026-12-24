import "dotenv/config";
import { App } from "@slack/bolt";
import path from "node:path"
import express from "express";
import {
    addMessage,
    deleteLatestMessageByUser,
    getPublicMessages,
    MESSAGE_MAX_LENGTH
} from "./store.js";

const channelId = process.env.SLACK_CHANNEL_ID;
const app = new App({
    token: process.env.SLACK_BOT_TOKEN,
    appToken: process.env.SLACK_APP_TOKEN,
    socketMode: true,
});

app.message(async ({ message, client }) => {
    if (!("text" in message) || typeof message.text !== "string")
        return;
    if (!("channel" in message) || typeof message.channel !== "string")
        return;
    if (!("channel_type" in message))
        return;
    if (message.channel_type !== "channel" && message.channel_type !== "group")
        return;
    if (!("user" in message) || typeof message.user !== "string")
        return;
    if ("subtype" in message && message.subtype)
        return;
    if (message.channel !== channelId)
        return;

    const notifyUser = async (text: string): Promise<void> => {
        try {
            await client.chat.postEphemeral({
                channel: message.channel,
                user: message.user,
                text
            });
        } catch (error) {
            console.warn("Could not send Private Slack message", error);
        }
    };

    const text = message.text.trim();

    if (text.toLowerCase() === "delete") {
        const deleted = deleteLatestMessageByUser(message.user);
        await notifyUser(
            deleted
            ? "Your Message Has Been Removed :["
            : "You Don't Have A Message To Delete"
        );
        return;
    }

    if (!text) {
        await notifyUser("Please Send A Message With Text");
        return;
    }

    if (text.length > MESSAGE_MAX_LENGTH) {
        await notifyUser(`That Message Is Too Long, Please Keep It Under ${MESSAGE_MAX_LENGTH} characters :)`);
        return;
    }

    try {
        addMessage(text, message.user);
        await notifyUser("Your Message Has Been Added To The Website :)")
    } catch (error) {
        console.error("could not saave message:", error);
        await notifyUser("Sorry, I Could Not Save That message, Please Try Again Later");
    }
});

const web = express();
web.use(express.json({ limit: "10kb"}));
web.use(express.static(path.resolve(process.cwd(), "public")));

web.get("/api/messages", (_req, res) => {
    try {
        res.setHeader("Cache-Control", "no-store");
        res.json(getPublicMessages());
    } catch (error) {
        console.error("Could not load messages:", error);
        res.status(500).json({ error: "Could not load messages" });
    }
});

const port = Number(process.env.PORT) || 3001;

async function main(): Promise<void> {
  await app.start();
  console.log(`Slack bot is listening for messages in channel ${channelId}.`);

  web.listen(port, () => {
    console.log(`Website is running at http://localhost:${port}`);
  });
}

main().catch((error) => {
  console.error('Failed to start the app:', error);
  process.exitCode = 1;
});