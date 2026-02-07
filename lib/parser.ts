import { Conversation, ChatMessage, ParsedData } from "@/types/conversation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type JsonValue = any;

export function parseExportFile(jsonContent: string): ParsedData {
  const data = JSON.parse(jsonContent);
  const items = extractConversationArray(data);

  const conversations: Conversation[] = [];
  let totalMessages = 0;
  let earliest: string | null = null;
  let latest: string | null = null;

  for (const item of items) {
    const conv = parseConversation(item);
    if (conv) {
      conversations.push(conv);
      totalMessages += conv.messageCount;

      if (conv.createdAt) {
        if (!earliest || conv.createdAt < earliest) earliest = conv.createdAt;
        if (!latest || conv.createdAt > latest) latest = conv.createdAt;
      }
    }
  }

  // 日付の降順でソート
  conversations.sort((a, b) => {
    const dateA = a.updatedAt || a.createdAt || "";
    const dateB = b.updatedAt || b.createdAt || "";
    return dateB.localeCompare(dateA);
  });

  return {
    conversations,
    stats: {
      totalConversations: conversations.length,
      totalMessages,
      dateRange: { earliest, latest },
    },
  };
}

function extractConversationArray(data: JsonValue): JsonValue[] {
  if (Array.isArray(data)) {
    return data;
  }

  if (typeof data === "object" && data !== null) {
    for (const key of ["conversations", "chats", "data", "items"]) {
      if (Array.isArray(data[key])) {
        return data[key];
      }
    }
    return [data];
  }

  throw new Error("Unknown JSON structure");
}

function parseConversation(item: JsonValue): Conversation | null {
  const uuid = extractString(item, ["uuid", "id", "conversation_id"]);
  if (!uuid) return null;

  const name = extractString(item, ["name", "title"]) || "Untitled";
  const createdAt = extractString(item, ["created_at", "createdAt", "create_time"]);
  const updatedAt = extractString(item, ["updated_at", "updatedAt", "update_time"]);

  const messages = extractMessages(item);
  const preview = messages.length > 0 ? messages[0].text.slice(0, 200) : "";
  const fullText = [name, ...messages.map(m => m.text)].join("\n");

  return {
    uuid,
    name,
    createdAt,
    updatedAt,
    messageCount: messages.length,
    preview,
    fullText,
    messages,
  };
}

function extractString(obj: JsonValue, keys: string[]): string | null {
  for (const key of keys) {
    if (obj && typeof obj[key] === "string") {
      return obj[key];
    }
  }
  return null;
}

function extractMessages(conv: JsonValue): ChatMessage[] {
  const messages: ChatMessage[] = [];

  for (const key of ["chat_messages", "messages", "content"]) {
    if (conv && Array.isArray(conv[key])) {
      for (const msg of conv[key]) {
        const sender = extractString(msg, ["sender", "role"]) || "unknown";
        const text = extractMessageText(msg);
        if (text) {
          messages.push({ sender, text });
        }
      }
      break;
    }
  }

  return messages;
}

function extractMessageText(msg: JsonValue): string {
  for (const key of ["text", "content", "message"]) {
    if (!msg || !(key in msg)) continue;

    const val = msg[key];

    if (typeof val === "string") {
      return val;
    }

    if (Array.isArray(val)) {
      const parts: string[] = [];
      for (const item of val) {
        if (typeof item === "string") {
          parts.push(item);
        } else if (item && typeof item.text === "string") {
          parts.push(item.text);
        }
      }
      return parts.join("\n");
    }
  }

  return "";
}
