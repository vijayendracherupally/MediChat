import { apiRequest } from "./queryClient";
import { type ChatRequest, type ChatResponse } from "@shared/schema";

export const chatApi = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await apiRequest("POST", "/api/chat", request);
    return response.json();
  },

  getMessages: async (sessionId: string) => {
    const response = await apiRequest("GET", `/api/chat/${sessionId}/messages`);
    return response.json();
  },

  checkHealth: async () => {
    const response = await apiRequest("GET", "/api/health");
    return response.json();
  }
};
