const REFRESH_INTERVAL = 5000;

const wall = document.querySelector("#message-wall");
const statusText = document.querySelector("#status");
const messageCount = document.querySelector("#message-count");

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleString();
}

function createMessageCard(message) {
  const card = document.createElement("article");
  card.className = "message-card";

  const text = document.createElement("p");
  text.className = "message-text";
  text.textContent = message.text ?? "";

  const date = document.createElement("time");
  date.className = "message-date";
  date.dateTime = message.createdAt ?? "";
  date.textContent = formatDate(message.createdAt);

  card.append(text, date);
  return card;
}

async function loadMessages() {
  try {
    const response = await fetch("/api/messages", { cache: "no-store" });
    if (!response.ok) throw new Error(`Request failed: ${response.status}`);

    const messages = await response.json();
    if (!Array.isArray(messages)) throw new Error("Messages API did not return a list.");

    const newestFirst = [...messages].reverse();
    wall.replaceChildren();

    if (newestFirst.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No messages yet. Send the first one in Slack!";
      wall.append(empty);
    } else {
      for (const message of newestFirst) {
        wall.append(createMessageCard(message));
      }
    }

    messageCount.textContent =
      `${messages.length} message${messages.length === 1 ? "" : "s"}`;
    statusText.textContent = "";
  } catch (error) {
    console.error("Could not load Snowmail messages:", error);
    statusText.textContent = "Could not load messages. Check that the server is running.";
  }
}

loadMessages();
setInterval(loadMessages, REFRESH_INTERVAL);