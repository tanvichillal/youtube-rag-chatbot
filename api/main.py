from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware

from fastapi import FastAPI
from pydantic import BaseModel

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI

from utils.ingestion import extract_video_id, get_transcript
from utils.text_splitter import split_text
from utils.embeddings import embed
from utils.rag_chain import create_chain
from typing import Optional


load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "chrome-extension://bgigcdogaonekcdmbmdibkdmkpedpcpa",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0
)

vector_store = None

@app.get("/")
def home():
  return {"message": "YouTube Chatbot API Running 🚀"}


class ChatRequest(BaseModel):
  url : str
  language : str
  question : str



class VideoRequest(BaseModel):
  url: str
  language: Optional[str] = None

@app.post("/load_video") 

def load_video( req : VideoRequest):
  print("Loading video...");
  global vector_store
  video_id = extract_video_id(req.url)

  transcript = get_transcript(video_id , req.language)
  chunks = split_text(transcript)

  vector_store = embed(chunks)
  return {
    "message" : "Video loaded successfully"
  }


class QuestionRequest(BaseModel) :
  question : str 

@app.post("/ask")
def ask(req : QuestionRequest):
  global vector_store

  if vector_store is None : 
    return  {
      'message' : "Load a video first"
    }
  
  retriever = vector_store.as_retriever(
    search_type = "similarity" , 
    search_kwargs = {"k" : 4}
  )

  chain = create_chain(retriever , llm)

  answer = chain.invoke(req.question)
  return {
    "answer" : answer
  }

