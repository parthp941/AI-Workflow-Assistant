import os
from dotenv import load_dotenv
from flask_cors import CORS
from datetime import datetime
from flask import Flask, request
from database import Session, Task, Note
from sqlalchemy import select
from search import index_note, remove_note
from agent import ask, read_files

load_dotenv()

app = Flask(__name__)
# lets the react page talk to flask
CORS(app, origins=["http://localhost:5173"])


# quick check that the backend is up and found the .env
@app.route("/health")
def health():
    return {"status": "ok", "database_url_found": "DATABASE_URL" in os.environ}


# task routes
@app.route("/tasks", methods=["POST"])
def add_task():
    data = request.get_json()
    due_at = data.get("due_at")

    task = Task(
        title=data["title"],
        category=data.get("category", "other"),
        due_at=datetime.fromisoformat(due_at) if due_at else None,
    )
    with Session() as session:
        session.add(task)
        session.commit()
        return task.to_dict(), 201


@app.route("/tasks")
def get_tasks():
    with Session() as session:
        tasks = session.scalars(select(Task).order_by(Task.due_at)).all()
        return [task.to_dict() for task in tasks]


@app.route("/tasks/<int:task_id>")
def get_task(task_id):
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return {"error": "Task not found"}, 404
        return task.to_dict()


@app.route("/tasks/<int:task_id>", methods=["PATCH"])
def update_task(task_id):
    data = request.get_json()
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return {"error": "Task not found"}, 404
        # only change what react sent
        if "title" in data:
            task.title = data["title"]
        if "category" in data:
            task.category = data["category"]
        if "due_at" in data:
            due_at = data["due_at"]
            task.due_at = datetime.fromisoformat(due_at) if due_at else None
        if "done" in data:
            task.done = data["done"]
        session.commit()
        return task.to_dict()


@app.route("/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return {"error": "Task not found"}, 404
        session.delete(task)
        session.commit()
        return "", 204


# note routes, these also keep chroma updated
@app.route("/notes", methods=["POST"])
def add_note():
    data = request.get_json()
    note = Note(
        category=data.get("category", "other"),
        subject=data["subject"],
        topic=data.get("topic"),
        content=data["content"],
    )
    with Session() as session:
        session.add(note)
        session.commit()
        # save a copy in chroma so the ai can search it
        index_note(note.to_dict())
        return note.to_dict(), 201


@app.route("/notes")
def get_notes():
    with Session() as session:
        notes = session.scalars(select(Note).order_by(Note.subject)).all()
        return [note.to_dict() for note in notes]


@app.route("/notes/<int:note_id>")
def get_note(note_id):
    with Session() as session:
        note = session.get(Note, note_id)
        if note is None:
            return {"error": "Note not found"}, 404
        return note.to_dict()


@app.route("/notes/<int:note_id>", methods=["PATCH"])
def update_note(note_id):
    data = request.get_json()
    with Session() as session:
        note = session.get(Note, note_id)
        if note is None:
            return {"error": "Note not found"}, 404
        if "category" in data:
            note.category = data["category"]
        if "subject" in data:
            note.subject = data["subject"]
        if "topic" in data:
            note.topic = data["topic"]
        if "content" in data:
            note.content = data["content"]
        session.commit()
        index_note(note.to_dict())
        return note.to_dict()


@app.route("/notes/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    with Session() as session:
        note = session.get(Note, note_id)
        if note is None:
            return {"error": "Note not found"}, 404
        session.delete(note)
        session.commit()
        # delete the chroma copy too or the ai can still find it
        remove_note(note_id)
        return "", 204


# sends the whole chat to the ai
@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json()
    return {"answer": ask(data["messages"])}


# turns uploaded pictures and pdfs into text, doesnt save anything
@app.route("/read-files", methods=["POST"])
def read_uploads():
    files = request.files.getlist("files")
    return {"text": read_files(files)}


if __name__ == "__main__":
    app.run(debug=True, port=5001)
