import { storage } from "../storage";
import { type MedicalRecord, type MedicalRole } from "@shared/schema";

// Simple embedding function using text similarity
export async function createEmbedding(text: string): Promise<number[]> {
  // In a production environment, this would use a proper embedding model
  // For now, we'll create a simple vector based on text characteristics
  const words = text.toLowerCase().split(/\s+/);
  const embedding = new Array(384).fill(0); // MiniLM-L6-v2 dimension
  
  // Create a simple hash-based embedding
  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    for (let j = 0; j < word.length; j++) {
      const charCode = word.charCodeAt(j);
      const index = (charCode + i + j) % embedding.length;
      embedding[index] += 1 / (Math.sqrt(words.length) + 1);
    }
  }
  
  // Normalize the vector
  const magnitude = Math.sqrt(embedding.reduce((sum, val) => sum + val * val, 0));
  return embedding.map(val => magnitude > 0 ? val / magnitude : 0);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);
  
  if (normA === 0 || normB === 0) return 0;
  
  return dotProduct / (normA * normB);
}

export class RAGService {
  async retrieveRelevantDocuments(query: string, role: MedicalRole, limit: number = 3): Promise<MedicalRecord[]> {
    const queryEmbedding = await createEmbedding(query);
    const allRecords = await storage.getMedicalRecords();
    
    // Calculate similarities and sort by relevance
    const recordsWithSimilarity = allRecords
      .filter(record => record.embedding) // Only include records with embeddings
      .map(record => {
        const recordEmbedding = JSON.parse(record.embedding!);
        const similarity = cosineSimilarity(queryEmbedding, recordEmbedding);
        return { record, similarity };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, limit);

    return recordsWithSimilarity.map(item => item.record);
  }

  createRoleSpecificContext(documents: MedicalRecord[], role: MedicalRole): string {
    const roleContexts = {
      'Patient': 'patient-friendly explanations and general health information',
      'Doctor': 'clinical decision support and diagnostic considerations',
      'Researcher': 'research insights, statistical analysis, and evidence-based information',
      'Student': 'educational content with learning objectives and explanations',
      'Pharmacist': 'drug information, interactions, and pharmaceutical considerations',
      'Nurse': 'patient care guidance and nursing considerations',
      'Insurance Agent': 'coverage information and medical necessity criteria',
      'Caregiver': 'caregiving support and practical guidance'
    };

    const context = `Role-specific context for ${role}: Focus on ${roleContexts[role]}.

Relevant medical records:
${documents.map((doc, index) => `
Record ${index + 1}:
Description: ${doc.description}
Doctor Notes: ${doc.doctor || 'N/A'}
Patient Info: ${doc.patient || 'N/A'}
Status: ${doc.status || 'N/A'}
`).join('\n')}`;

    return context;
  }
}

export const ragService = new RAGService();
