# TubeChat AI 🎥✨

Chat with any YouTube video using AI. TubeChat AI is a Chrome extension that loads a video's transcript, builds a RAG (Retrieval-Augmented Generation) pipeline over it, and lets you ask questions, get summaries, generate quizzes, and take notes — all without leaving the video.

---

## Features

- 🔗 **Paste any YouTube URL** and load its transcript automatically
- 🌍 **Auto language detection** — no need to manually pick a transcript language
- 💬 **Ask anything** about the video's content, powered by Gemini + RAG
- ⚡ **Quick actions** — Summarize, Explain, Key Points, Quiz Me, Notes
- 🎨 **Dark/light theme toggle**
- 📌 **Chrome Side Panel** — stays open while you browse other tabs, unlike a regular popup
- 🟣 **Live backend status indicator** — see at a glance if the AI backend is reachable

---

## Tech Stack

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) — REST API server
- [LangChain](https://www.langchain.com/) — RAG orchestration
- [Google Gemini](https://ai.google.dev/) (`gemini-2.5-flash`) — LLM for answering questions
- [FAISS](https://github.com/facebookresearch/faiss) — vector similarity search
- [Sentence-Transformers](https://www.sbert.net/) (`all-MiniLM-L6-v2`) — local embeddings
- [youtube-transcript-api](https://pypi.org/project/youtube-transcript-api/) — transcript extraction

**Frontend**
- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/) — build tooling
- [Tailwind CSS v4](https://tailwindcss.com/) — styling
- [shadcn/ui](https://ui.shadcn.com/) — component primitives
- Chrome Extension **Manifest V3** with the **Side Panel API**

---

## Project Structure

```
youtube-rag-chatbot/
├── api/
│   └── main.py              # FastAPI app — /load_video and /ask endpoints
├── config/
│   └── config.py            # App configuration
├── utils/
│   ├── ingestion.py         # YouTube transcript extraction + language detection
│   ├── text_splitter.py     # Chunking transcripts for embedding
│   ├── embeddings.py        # Embedding model + FAISS vector store creation
│   ├── rag_chain.py         # RAG prompt + chain construction
│   └── vector_store.py
├── extension/
│   └── frontend/
│       ├── src/
│       │   ├── app/App.tsx  # Main UI
│       │   ├── lib/prompts.ts
│       │   └── styles/      # Tailwind + theme CSS
│       ├── manifest.json    # Chrome extension manifest
│       ├── background.js    # Service worker (opens side panel)
│       └── icons/
├── requirements.txt         # Python backend dependencies
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- A [Google AI Studio](https://aistudio.google.com/) API key (for Gemini)

### 1. Backend setup

```bash
# from the repo root
pip install -r requirements.txt
```

Create a `.env` file in the repo root:
```
GOOGLE_API_KEY=your_gemini_api_key_here
```

Run the backend:
```bash
uvicorn api.main:app --reload --port 8000
```

The API will be available at `http://127.0.0.1:8000`.

### 2. Frontend setup

```bash
cd extension/frontend
npm install
npm run dev
```

This runs the app at `http://localhost:5173` for regular browser testing.

### 3. Build and load as a Chrome extension

```bash
npm run build
```

This produces a `dist/` folder containing the built extension (including `manifest.json`, `background.js`, and icons).

To load it in Chrome:
1. Go to `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `extension/frontend/dist` folder
5. Click the extension icon in your toolbar — it opens as a side panel

---

## API Endpoints

| Method | Endpoint       | Description                                      |
|--------|----------------|---------------------------------------------------|
| GET    | `/`            | Health check                                       |
| POST   | `/load_video`  | Loads a YouTube video's transcript into the vector store |
| POST   | `/ask`         | Asks a question about the currently loaded video   |

