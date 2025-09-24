pip install faiss-cpu sentence-transformers transformers datasets torch



import faiss
from sentence_transformers import SentenceTransformer
from transformers import AutoModelForCausalLM, AutoTokenizer
import torch
from datasets import load_dataset


pip install accelerate   # install accelerate if not already

from transformers import AutoTokenizer, AutoModelForCausalLM

model_name = "emrecanacikgoz/hippomistral"

tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    torch_dtype="auto"  # let HF pick best dtype
    # no device_map
)





# -------------------------------
# Step 1: User selects role
# -------------------------------
roles = [
    "Patient",
    "Student",
    "Doctor",
    "Nurse / Paramedic",
    "Researcher",
    "Pharmacist",
    "Administrator",
    "Lab Reports"
]

print("Select your category:")
for i, r in enumerate(roles):
    print(f"{i+1}. {r}")

role_choice = int(input("Enter the number corresponding to your category: "))
user_role = roles[role_choice - 1]
print(f"\nYou selected: {user_role}\n")

# -------------------------------
# Step 2: Load role-specific dataset from Hugging Face
# -------------------------------


def load_role_dataset(role):

    if role in ["Patient", "Nurse / Paramedic"]:
        dataset = load_dataset("mahfoos/Patient-Doctor-Conversation", split="train[:500]")
        # Check dataset keys
        print("Columns in dataset:", dataset.column_names)
        
        # Example: if columns are 'Patient' and 'Doctor', combine them
        if 'Patient' in dataset.column_names and 'Doctor' in dataset.column_names:
            texts = [f"Patient: {item['Patient']} Doctor: {item['Doctor']}" for item in dataset
                     if item['Patient'].strip() or item['Doctor'].strip()]
        elif 'conversation' in dataset.column_names:
            texts = [item['conversation'] for item in dataset if item['conversation'].strip()]
        else:
            # fallback
            texts = ["General medical info."]

    elif role == "Student":
        dataset = load_dataset("openlifescienceai/medmcqa", split="train[:500]")
        texts = [item['question'] + " Answer: " + item['answer'] for item in dataset]

    elif role in ["Doctor", "Researcher"]:
        dataset = load_dataset("ncbi/pubmed", split="train[:500]")
        texts = [item['abstract'] for item in dataset if item['abstract'] is not None]

    elif role == "Pharmacist":
        dataset = load_dataset("allenai/drug-combo-extraction", split="train[:500]")
        texts = [item['text'] for item in dataset]

    else:
        texts = ["General medical info."]

    return texts




# Step 2: Load role-specific dataset
user_role = "Patient"  # or "Doctor", "Pharmacist", etc.
role_texts = load_role_dataset(user_role)  # <- this must run first
print(f"Loaded {len(role_texts)} documents for {user_role}")

# Step 3: Build embeddings & FAISS index
from sentence_transformers import SentenceTransformer
import faiss
import torch

embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
role_embeddings = embedding_model.encode(role_texts, convert_to_tensor=True).cpu().detach().numpy()

d = role_embeddings.shape[1]
index = faiss.IndexFlatL2(d)
index.add(role_embeddings)


# -------------------------------

d = role_embeddings.shape[1]
index = faiss.IndexFlatL2(d)
index.add(role_embeddings)

# -------------------------------
# Step 4: Load LLM (Hippomistral)
# -------------------------------

# Make sure these packages are installed:
# pip install sentencepiece protobuf transformers

from transformers import AutoTokenizer, AutoModelForCausalLM
import torch

model_name = "emrecanacikgoz/hippomistral"

# Load tokenizer & model
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForCausalLM.from_pretrained(
    model_name,
    device_map="auto",       # automatically selects GPU/CPU
    torch_dtype=torch.float16  # use half precision for GPU
)

# -------------------------------
# Step 5: Chatbot query function
# -------------------------------

def chatbot(query, top_k=3):
    # Encode query
    q_emb = embedding_model.encode([query], convert_to_tensor=True).cpu().detach().numpy()
    
    # Retrieve top-k similar documents
    D, I = index.search(q_emb, top_k)
    retrieved_texts = [role_texts[i] for i in I[0]]
    
    # Create prompt
    prompt = f"""
You are a helpful {user_role} assistant.
Use the following context to answer the question:

Context:
{retrieved_texts}

Question:
{query}

Answer in a clear, helpful, and safe way.
"""
    # Tokenize & move to GPU
    inputs = tokenizer(prompt, return_tensors="pt").to("cuda")
    
    # Generate response
    output_ids = model.generate(**inputs, max_new_tokens=200)
    answer = tokenizer.decode(output_ids[0], skip_special_tokens=True)
    
    return answer

# -------------------------------
# Step 6: Chat loop
# -------------------------------
print("\nChatbot is ready! Type 'exit' to quit.\n")
while True:
    user_input = input(f"({user_role}) Ask your question: ")
    if user_input.lower() in ["exit", "quit"]:
        print("Chatbot session ended.")
        break
    response = chatbot(user_input)
    print(f"Answer: {response}\n")
