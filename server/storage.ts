import { type User, type InsertUser, type MedicalRecord, type InsertMedicalRecord, type ChatSession, type InsertChatSession, type ChatMessage, type InsertChatMessage, type MedicalRole } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Medical records methods
  getMedicalRecords(): Promise<MedicalRecord[]>;
  getMedicalRecordsByRole(role: MedicalRole): Promise<MedicalRecord[]>;
  createMedicalRecord(record: InsertMedicalRecord): Promise<MedicalRecord>;
  updateMedicalRecordEmbedding(id: string, embedding: string): Promise<void>;
  
  // Chat methods
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getChatMessages(sessionId: string): Promise<ChatMessage[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private medicalRecords: Map<string, MedicalRecord>;
  private chatSessions: Map<string, ChatSession>;
  private chatMessages: Map<string, ChatMessage>;

  constructor() {
    this.users = new Map();
    this.medicalRecords = new Map();
    this.chatSessions = new Map();
    this.chatMessages = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getMedicalRecords(): Promise<MedicalRecord[]> {
    return Array.from(this.medicalRecords.values());
  }

  async getMedicalRecordsByRole(role: MedicalRole): Promise<MedicalRecord[]> {
    // For now, return all records as role-specific filtering will be handled by RAG
    return Array.from(this.medicalRecords.values());
  }

  async createMedicalRecord(insertRecord: InsertMedicalRecord): Promise<MedicalRecord> {
    const id = randomUUID();
    const record: MedicalRecord = {
      id,
      description: insertRecord.description,
      doctor: insertRecord.doctor || null,
      patient: insertRecord.patient || null,
      status: insertRecord.status || null,
      embedding: null,
      createdAt: new Date(),
    };
    this.medicalRecords.set(id, record);
    return record;
  }

  async updateMedicalRecordEmbedding(id: string, embedding: string): Promise<void> {
    const record = this.medicalRecords.get(id);
    if (record) {
      record.embedding = embedding;
      this.medicalRecords.set(id, record);
    }
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = {
      ...insertSession,
      id,
      createdAt: new Date(),
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      id,
      role: insertMessage.role,
      content: insertMessage.content,
      sessionId: insertMessage.sessionId || null,
      relevantDocs: insertMessage.relevantDocs as string[] | null,
      timestamp: new Date(),
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async getChatMessages(sessionId: string): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.sessionId === sessionId)
      .sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
  }
}

export const storage = new MemStorage();
