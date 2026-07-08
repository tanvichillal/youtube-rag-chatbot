import os
from dotenv import load_dotenv
from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.prompts import PromptTemplate

from utils.ingestion import get_transcript , extract_video_id
from utils.text_splitter import split_text
from utils.embeddings import embed
from utils.rag_chain import create_prompt , format_docs , create_chain
from langchain_google_genai import ChatGoogleGenerativeAI


load_dotenv()

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0
)
model = llm

url = input("Enter the URL LINK : ")  # "J5_-l7WIO_w"  
video_id = extract_video_id(url)

if video_id is None:
  print("Invalid Youtube URL")
  exit()

language = input("Enter the language of the video : ") # hi - hindi , en - english

transcript = get_transcript(video_id , language)
docs = split_text(transcript)
vector_store = embed(docs)

retriever = vector_store.as_retriever(search_type = "similarity" , search_kwargs = {"k" : 4})

ques = input("Enter the question : ")

chain = create_chain(retriever , llm)
ans = chain.invoke(ques)

print(ans)