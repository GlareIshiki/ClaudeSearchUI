export interface ChatMessage {
  sender: string;
  text: string;
}

export interface Conversation {
  uuid: string;
  name: string;
  createdAt: string | null;
  updatedAt: string | null;
  messageCount: number;
  preview: string;
  fullText: string;
  messages: ChatMessage[];
  isFavorite?: boolean;
}

export interface ParsedData {
  conversations: Conversation[];
  stats: {
    totalConversations: number;
    totalMessages: number;
    dateRange: {
      earliest: string | null;
      latest: string | null;
    };
  };
}
