# AI-Powered Personal Workflow Assistant

A web app that keeps my tasks and class notes in one place, with an AI assistant that can manage the tasks and answer questions from the notes.

![The app, with tasks and notes on the left and the assistant on the right](docs/screenshot.png)

## What it does

- Add, edit, check off and delete tasks with categories and due dates
- See tasks in Overdue, Today, Upcoming and Completed tabs
- Track total, completed, pending and overdue tasks at a glance
- Save notes by subject and topic
- Upload pictures or PDFs of notes and turn them into text
- Chat with an assistant that can create, find, update and delete tasks
- Ask about your notes in your own words, and have the assistant teach you the topic

## How it works

```mermaid
flowchart TD
    Page["<b>Web page</b><br/>React"] <--> Backend["<b>Backend</b><br/>Flask"]
    Backend -->|saves notes for search| Search[("<b>Note search</b><br/>Chroma")]
    Backend <--> AI["<b>AI assistant</b><br/>LangChain + Gemini"]
    Backend <--> Data[("<b>Tasks and notes</b><br/>PostgreSQL")]
    AI <-->|searches notes| Search
    AI <-->|manages tasks| Data
```

The React page talks to Flask through a REST API: 10 endpoints to create, read, update and delete tasks and notes, plus one for the chat and one for uploads.

The app keeps its data in two places:

- **PostgreSQL** has every task and the full text of every note. The page loads from here.
- **Chroma** has a copy of the notes, split into chunks and stored as embeddings. The assistant searches here, so it can find a note by meaning even if you use different words.

When a note is added, edited or deleted, both are updated.

## AI features

- **AI agent:** picks from five tools, four to create, get, update and delete tasks, and one to search notes
- **Retrieval-augmented generation (RAG):** finds the three most relevant note chunks and answers from them, and is told to say so when the notes don't cover it
- **Semantic search:** uses Hugging Face embeddings to find notes by meaning instead of exact words
- **Document reading:** turns uploaded pictures and PDFs into text, which you check before saving
- **Safety:** the agent is told to ask before deleting a task

### Things you can ask it

- "Add finish Calc 3 homework for tomorrow at 5pm"
- "What do I have due this week?"
- "Move my Calc homework to Friday"
- "What do my notes say about hash tables?"
- "Find my notes on dynamic programming and teach it to me step by step"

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
