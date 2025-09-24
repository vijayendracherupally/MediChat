import { storage } from "../storage";
import { type InsertMedicalRecord } from "@shared/schema";
// import { createEmbedding } from "./rag"; // Commented out until model is synced

export interface CSVMedicalRecord {
  Description: string;
  Doctor: string;
  Patient: string;
  Status: string;
}

export class CSVProcessor {
  async processCSVData(csvData: string): Promise<void> {
    const lines = csvData.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      
      if (values.length >= 4) {
        const record: InsertMedicalRecord = {
          description: values[0] || '',
          doctor: values[1] || '',
          patient: values[2] || '',
          status: values[3] || '',
        };

        try {
          const createdRecord = await storage.createMedicalRecord(record);
          
          // TODO: Generate and store embedding once model is synced
          // const combinedText = `${record.description} ${record.doctor} ${record.patient} ${record.status}`;
          // const embedding = await createEmbedding(combinedText);
          // await storage.updateMedicalRecordEmbedding(createdRecord.id, JSON.stringify(embedding));
          
          console.log(`Processed medical record: ${createdRecord.id}`);
        } catch (error) {
          console.error(`Error processing record ${i}:`, error);
        }
      }
    }
  }

  async initializeWithSampleData(): Promise<void> {
    // Initialize with some sample medical records for demonstration
    const sampleRecords: InsertMedicalRecord[] = [
      {
        description: "Patient presents with persistent headaches lasting 7 days, worsening in afternoon hours. No fever, visual disturbances, or neck stiffness reported.",
        doctor: "Neurologist evaluation recommended. Consider tension headaches vs migraine. Rule out secondary causes if symptoms persist.",
        patient: "45-year-old female with history of stress and prolonged computer use. Reports adequate sleep and hydration.",
        status: "Under observation, lifestyle modifications advised"
      },
      {
        description: "Chest pain episodes lasting 2-3 minutes, occurring during physical exertion. Patient reports shortness of breath and fatigue.",
        doctor: "EKG performed showing normal sinus rhythm. Stress test recommended. Consider cardiac evaluation for stable angina.",
        patient: "58-year-old male with hypertension and family history of cardiac disease. Non-smoker, occasional alcohol use.",
        status: "Scheduled for cardiac stress test, prescribed sublingual nitroglycerin"
      },
      {
        description: "Chronic lower back pain radiating to left leg, worse with sitting and forward flexion. Duration: 3 months.",
        doctor: "MRI lumbar spine shows L4-L5 disc herniation with nerve root compression. Physical therapy recommended.",
        patient: "35-year-old construction worker, lifting heavy materials daily. Previous episodes of back strain.",
        status: "Physical therapy initiated, work modifications implemented"
      },
      {
        description: "Type 2 diabetes mellitus, HbA1c 8.5%. Patient reports frequent urination, increased thirst, and fatigue.",
        doctor: "Metformin increased to 1000mg BID. Dietary counseling provided. Endocrinology referral if no improvement in 3 months.",
        patient: "52-year-old with BMI 32, sedentary lifestyle. Family history of diabetes mellitus.",
        status: "Medication adjusted, lifestyle counseling provided, follow-up in 6 weeks"
      },
      {
        description: "Pediatric patient with recurrent ear infections, third episode in 6 months. Fever and ear pain present.",
        doctor: "Acute otitis media diagnosed. Amoxicillin prescribed. Consider ENT referral if recurrent infections continue.",
        patient: "4-year-old child attending daycare. No known allergies. Up-to-date on vaccinations.",
        status: "Antibiotic treatment started, ENT consultation pending"
      }
    ];

    for (const record of sampleRecords) {
      try {
        const createdRecord = await storage.createMedicalRecord(record);
        
        // TODO: Generate and store embedding once model is synced
        // const combinedText = `${record.description} ${record.doctor} ${record.patient} ${record.status}`;
        // const embedding = await createEmbedding(combinedText);
        // await storage.updateMedicalRecordEmbedding(createdRecord.id, JSON.stringify(embedding));
        
        console.log(`Initialized sample record: ${createdRecord.id}`);
      } catch (error) {
        console.error("Error initializing sample record:", error);
      }
    }
  }
}
