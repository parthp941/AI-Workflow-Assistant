# My Workflow Assistant

A web app that keeps my tasks and class notes in one place, with an AI assistant that can manage the tasks and answer questions from the notes.

![The app, with tasks and notes on the left and the assistant on the right](docs/screenshot.png)

## What it does

- Add, edit, check off and delete tasks with categories and due dates
- Save notes by subject and topic
- Upload pictures or PDFs of notes and turn them into text
- Chat with an assistant that can create, find, update and delete tasks
- Ask about your notes in your own words, and have the assistant teach you the topic

## How it works

```
React page → Flask API → PostgreSQL (tasks and notes)
                 ↓
         LangChain agent + Gemini
                 ↓
         Chroma (search notes by meaning)
```

Notes are saved in PostgreSQL, then split into chunks, turned into embeddings and copied into Chroma. When you ask about your notes, the agent searches Chroma for the 3 closest chunks and answers from them. If the notes don't cover it, it is told to say so.

The agent has five tools: create, get, update and delete tasks, and search notes. It is told to ask before deleting anything.

## Built with

- **Frontend:** React, Vite
- **Backend:** Python, Flask, SQLAlchemy, PostgreSQL
- **AI:** LangChain, Gemini, Hugging Face embeddings (all-MiniLM-L6-v2), Chroma

## Run it yourself

You need Python 3.13, Node, PostgreSQL and a [Gemini API key](https://aistudio.google.com/apikey).

**Backend**

```bash
createdb workflow_assistant
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env      # then add your own key
python database.py        # creates the tables
python app.py             # runs on http://localhost:5001
```

**Frontend**, in a second terminal

```bash
cd frontend
npm install
npm run dev               # runs on http://localhost:5173
```

## API

| Method | Route | What it does |
|---|---|---|
| GET, POST | `/tasks` | Get all tasks, add one |
| GET, PATCH, DELETE | `/tasks/<id>` | Get, edit or delete one task |
| GET, POST | `/notes` | Get all notes, add one |
| GET, PATCH, DELETE | `/notes/<id>` | Get, edit or delete one note |
| POST | `/chat` | Send the chat to the assistant |
| POST | `/read-files` | Turn pictures and PDFs into text |
| GET | `/health` | Check that the backend is running |
