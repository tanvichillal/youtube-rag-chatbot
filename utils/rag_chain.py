from langchain_core.prompts import PromptTemplate
from langchain_core.runnables import RunnableParallel , RunnablePassthrough , RunnableLambda
from langchain_core.output_parsers import StrOutputParser

def create_prompt(  ):
  return  PromptTemplate(
    template="""
  You are a helpful AI assistant.

  Use ONLY the provided transcript context to answer.

  If the answer is not present in the context, respond exactly:
  "I could not find this information in the video."

  Context:{context}

  Question:{question}

  Answer:
""",
    input_variables=["context", "question"]
)

def format_docs(docs):
  context_text = "\n\n".join(doc.page_content for doc in docs)
  return context_text

parser = StrOutputParser()

def create_chain(retriever , llm):

  prompt = create_prompt()

  parallel_chain = RunnableParallel({
  'context' : retriever | RunnableLambda(format_docs),
  'question' : RunnablePassthrough()
      }) 
  
  main_chain  = parallel_chain | prompt | llm | parser

  return main_chain