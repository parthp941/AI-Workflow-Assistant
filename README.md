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

The React page talks to Flask through a REST API: 10 endpoints to create, read, update and delete tasks and notes, plus one for the chat and one for uploads.

The app keeps its data in two places:

- **PostgreSQL** has every task and the full text of every note. The page loads from here.
- **Chroma** has a copy of the notes, split into chunks and stored as embeddings. The assistant searches here, so it can find a note by meaning even if you use different words.

When a note is added, edited or deleted, both are updated. When you ask about your notes, the agent finds the 3 closest chunks in Chroma and answers from them. If the notes don't cover it, it is told to say so.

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
