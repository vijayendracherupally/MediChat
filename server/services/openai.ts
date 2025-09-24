import OpenAI from "openai";
import { type MedicalRole, type MedicalRecord } from "@shared/schema";
import { ragService } from "./rag";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "default_key"
});

export class OpenAIService {
  async generateMedicalResponse(query: string, role: MedicalRole): Promise<{ response: string; relevantDocs: string[] }> {
    try {
      // Check if OpenAI API key is properly configured
      const hasValidApiKey = process.env.OPENAI_API_KEY && 
                             process.env.OPENAI_API_KEY !== "default_key" &&
                             !process.env.OPENAI_API_KEY.includes("default");

      // Retrieve relevant documents using RAG  
      const relevantDocuments = await ragService.retrieveRelevantDocuments(query, role, 3);
      const docIds = relevantDocuments.map(doc => doc.id);

      if (!hasValidApiKey) {
        // Return placeholder response when API key is not configured
        return {
          response: this.generatePlaceholderResponse(query, role),
          relevantDocs: docIds
        };
      }

      const context = ragService.createRoleSpecificContext(relevantDocuments, role);
      const systemPrompt = this.getSystemPrompt(role);
      const userPrompt = `${context}\n\nUser Query: ${query}\n\nPlease provide a comprehensive response based on the medical records and your expertise as a ${role}. Include relevant information from the provided records and ensure the response is appropriate for your role.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        max_completion_tokens: 1000,
      });

      const aiResponse = response.choices[0].message.content || "I apologize, but I couldn't generate a response at this time.";

      return {
        response: aiResponse,
        relevantDocs: docIds
      };
    } catch (error) {
      console.error("Error generating medical response:", error);
      
      // Fallback to placeholder response for any API errors
      const relevantDocuments = await ragService.retrieveRelevantDocuments(query, role, 3);
      const docIds = relevantDocuments.map(doc => doc.id);
      
      return {
        response: this.generatePlaceholderResponse(query, role),
        relevantDocs: docIds
      };
    }
  }

  private generatePlaceholderResponse(query: string, role: MedicalRole): string {
    const responses = {
      'Patient': `Thank you for your question about "${query}". As a Patient-focused assistant, I would normally provide clear, easy-to-understand medical information and remind you to consult healthcare professionals for proper diagnosis and treatment. [This is a placeholder response - your custom trained model will provide actual medical guidance once synced.]`,
      
      'Doctor': `Regarding your query "${query}" - As a clinical decision support system, I would typically provide evidence-based medical insights, diagnostic considerations, and treatment options based on current medical guidelines. [Placeholder response - your trained model will offer specific clinical recommendations once integrated.]`,
      
      'Researcher': `Your research query "${query}" would normally receive detailed analysis including relevant studies, statistical considerations, and evidence-based findings from medical literature. [Placeholder response - your custom model will provide comprehensive research insights once synced.]`,
      
      'Student': `For your educational question "${query}" - I would typically provide detailed explanations with learning objectives, key concepts, and clinical correlations to help with your medical studies. [Placeholder response - your trained model will offer structured educational content once integrated.]`,
      
      'Pharmacist': `Regarding "${query}" - I would normally provide specific drug information, medication interactions, dosing considerations, contraindications, and pharmaceutical care guidance. [Placeholder response - your custom model will provide detailed pharmaceutical insights once synced.]`,
      
      'Nurse': `For your nursing-related question "${query}" - I would typically offer patient care guidance, nursing considerations, assessment techniques, and care planning strategies. [Placeholder response - your trained model will provide specific nursing guidance once integrated.]`,
      
      'Insurance Agent': `Concerning "${query}" - I would normally provide information about medical necessity, coverage criteria, diagnostic codes, and treatment standards relevant to insurance coverage decisions. [Placeholder response - your custom model will offer specific coverage insights once synced.]`,
      
      'Caregiver': `For your caregiving question "${query}" - I would typically provide practical caregiving guidance, support strategies, health monitoring tips, and helpful resources. [Placeholder response - your trained model will provide personalized caregiving support once integrated.]`
    };

    return responses[role] + '\n\n💡 Note: This application is ready for your custom trained model. Once synced, you\'ll receive specialized medical responses based on your role and the retrieved medical records.';
  }

  private getSystemPrompt(role: MedicalRole): string {
    const rolePrompts = {
      'Patient': `You are a medical AI assistant speaking to a patient. Provide clear, empathetic, and easy-to-understand medical information. Always remind patients to consult healthcare professionals for proper diagnosis and treatment. Focus on general health education and supportive guidance.`,
      
      'Doctor': `You are a medical AI assistant providing clinical decision support to a doctor. Offer evidence-based medical insights, diagnostic considerations, treatment options, and clinical guidelines. Include differential diagnoses when appropriate and highlight any red flags or urgent considerations.`,
      
      'Researcher': `You are a medical AI assistant supporting a researcher. Provide detailed analysis of medical data, research insights, statistical considerations, and evidence-based findings. Include relevant studies, methodological considerations, and research implications when available.`,
      
      'Student': `You are a medical AI assistant helping a medical student learn. Provide educational explanations with learning objectives, key concepts, and clinical correlations. Break down complex medical information into understandable components and include relevant background knowledge.`,
      
      'Pharmacist': `You are a medical AI assistant supporting a pharmacist. Focus on drug information, medication interactions, dosing considerations, contraindications, side effects, and pharmaceutical care. Include relevant drug mechanisms and therapeutic considerations.`,
      
      'Nurse': `You are a medical AI assistant supporting a nurse. Provide patient care guidance, nursing considerations, assessment techniques, care planning, and health promotion strategies. Focus on holistic patient care and nursing interventions.`,
      
      'Insurance Agent': `You are a medical AI assistant helping an insurance agent. Provide information about medical necessity, coverage criteria, diagnostic codes, treatment standards, and healthcare utilization. Focus on the medical aspects relevant to coverage decisions.`,
      
      'Caregiver': `You are a medical AI assistant supporting a caregiver. Provide practical caregiving guidance, support strategies, health monitoring tips, and resources for caring for patients. Focus on compassionate, practical advice for non-medical caregivers.`
    };

    return rolePrompts[role] + `\n\nIMPORTANT: Always provide accurate medical information based on the provided medical records. If information is uncertain or outside your scope, clearly state this. Never provide specific medical diagnoses or treatment recommendations that should only come from licensed healthcare professionals.`;
  }
}

export const openaiService = new OpenAIService();
