import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { chatRequestSchema, type ChatResponse } from "@shared/schema";
import { openaiService } from "./services/openai";
import { CSVProcessor } from "./services/csv-processor";
import cors from "cors";

export async function registerRoutes(app: Express): Promise<Server> {
  // Enable CORS
  app.use(cors({
    origin: true,
    credentials: true
  }));

  // Initialize CSV processor and sample data
  const csvProcessor = new CSVProcessor();
  await csvProcessor.initializeWithSampleData();

  // Health check endpoint
  app.get("/api/health", async (req, res) => {
    try {
      res.json({ 
        status: "healthy", 
        timestamp: new Date().toISOString(),
        recordCount: (await storage.getMedicalRecords()).length 
      });
    } catch (error) {
      res.status(500).json({ 
        status: "unhealthy", 
        error: error instanceof Error ? error.message : "Unknown error" 
      });
    }
  });

  // Chat endpoint
  app.post("/api/chat", async (req, res) => {
    try {
      const validatedData = chatRequestSchema.parse(req.body);
      const { role, query, sessionId } = validatedData;

      // Create or retrieve chat session
      let currentSessionId = sessionId;
      if (!currentSessionId) {
        const newSession = await storage.createChatSession({ role });
        currentSessionId = newSession.id;
      }

      // Store user message
      await storage.createChatMessage({
        sessionId: currentSessionId,
        role: 'user',
        content: query,
        relevantDocs: []
      });

      // Generate AI response using OpenAI and RAG
      const { response, relevantDocs } = await openaiService.generateMedicalResponse(query, role);

      // Store AI response
      await storage.createChatMessage({
        sessionId: currentSessionId,
        role: 'assistant',
        content: response,
        relevantDocs
      });

      const chatResponse: ChatResponse = {
        message: response,
        sessionId: currentSessionId,
        relevantDocs
      };

      res.json(chatResponse);
    } catch (error) {
      console.error("Chat error:", error);
      if (error instanceof Error && error.name === 'ZodError') {
        res.status(400).json({ 
          message: "Invalid request format", 
          details: error.message 
        });
      } else {
        res.status(500).json({ 
          message: "Failed to process chat request. Please try again.",
          error: error instanceof Error ? error.message : "Unknown error"
        });
      }
    }
  });

  // Get chat history
  app.get("/api/chat/:sessionId/messages", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const messages = await storage.getChatMessages(sessionId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching chat messages:", error);
      res.status(500).json({ 
        message: "Failed to fetch chat messages",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Upload CSV endpoint (for future use)
  app.post("/api/upload-csv", async (req, res) => {
    try {
      // This would handle CSV file uploads in a real implementation
      res.json({ message: "CSV upload functionality would be implemented here" });
    } catch (error) {
      console.error("CSV upload error:", error);
      res.status(500).json({ 
        message: "Failed to process CSV upload",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
