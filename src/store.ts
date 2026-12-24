import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

const FILE = path.resolve(process.cwd(), "messages.json");
const MAX_MESSAGES = 200;
const MAX_MESSAGE_LENGTH = 500;

export interface StoredMessage {
  id: string;
  text: string;
  createdAt: string;
  userId: string;
}

export interface PublicMessage {
  id: string;
  text: string;
  createdAt: string;
}

export function readMessages(): StoredMessage[] {
  if (!fs.existsSync(FILE)) return [];

  try {
    const raw = fs.readFileSync(FILE, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("messages.json must contain an array");
    }
    return parsed as StoredMessage[];
  } catch (error) {
    console.error("Could not read messages.json:", error);
    throw new Error("The message store is invalid, Check messages.json");
  }
}

function writeMessages(messages: StoredMessage[]): void {
  const temporaryFile = `${FILE}.tmp`;
  fs.writeFileSync(temporaryFile, JSON.stringify(messages, null, 2), "utf8");
  fs.renameSync(temporaryFile, FILE);
}

export function addMessage(text: string, userId: string): StoredMessage {
  const cleanText = text.trim();

  if (!cleanText) throw new Error("Message cannot be empty");
  if (cleanText.length > MAX_MESSAGE_LENGTH) {
    throw new Error(`Message is too long (maximum ${MAX_MESSAGE_LENGTH} characters).`);
  }

  const messages = readMessages();
  const message: StoredMessage = {
    id: randomUUID(),
    text: cleanText,
    createdAt: new Date().toISOString(),
    userId
  };

  messages.push(message);
  writeMessages(messages.slice(-MAX_MESSAGES));
  return message;
}

export function getPublicMessages(): PublicMessage[] {
  return readMessages().map(({ id, text, createdAt }) => ({
    id,
    text,
    createdAt
  }));
}

export function deleteLatestMessageByUser(userId: string): boolean {
  const messages = readMessages();
  const index = messages.map((message) => message.userId).lastIndexOf(userId);

  if (index === -1) return false;

  messages.splice(index, 1);
  writeMessages(messages);
  return true;
}

export const MESSAGE_MAX_LENGTH = MAX_MESSAGE_LENGTH;