from datetime import datetime
from langchain.tools import tool
from database import Session, Task
from sqlalchemy import select
from search import find_notes
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv
from langchain.agents import create_agent
import base64

load_dotenv()


# tools the ai can use, it reads the description to know when to use each one
@tool
def create_task(title: str, category: str = "other", due_at: str = "") -> str:
    """Add a new task. category is other, coursework, coding project, job application or personal. due_at looks like 2026-12-29T15:00."""
    with Session() as session:
        task = Task(
            title=title,
            category=category,
            due_at=datetime.fromisoformat(due_at) if due_at else None,
        )
        session.add(task)
        session.commit()
        return f"Added task: {task.to_dict()}"


@tool
def get_tasks() -> str:
    """Get all tasks with their ids, categories, due dates and done status."""
    with Session() as session:
        tasks = session.scalars(select(Task).order_by(Task.due_at)).all()
        return str([task.to_dict() for task in tasks])


@tool
def update_task(
    task_id: int, title: str = "", category: str = "", due_at: str = "", done: bool | None = None
) -> str:
    """Change a task. Use get_tasks first to find its id. Only fill in what should change."""
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return "Task not found"
        if title:
            task.title = title
        if category:
            task.category = category
        if due_at:
            task.due_at = datetime.fromisoformat(due_at)
        # false means mark it not done, none means leave it alone
        if done is not None:
            task.done = done
        session.commit()
        return f"Updated task: {task.to_dict()}"


@tool
def delete_task(task_id: int) -> str:
    """Delete a task for good. Use get_tasks first to find its id. Only use this after the user says yes to deleting it."""
    with Session() as session:
        task = session.get(Task, task_id)
        if task is None:
            return "Task not found"
        title = task.title
        session.delete(task)
        session.commit()
        return f"Deleted task: {title}"


@tool
def search_notes(question: str) -> str:
    """Search the user's notes. Use this for any question about their notes or what they studied."""
    return find_notes(question) or "No notes found"


model = ChatGoogleGenerativeAI(model="gemini-3.5-flash-lite", thinking_level="low")

INSTRUCTIONS = """You help the user manage their tasks and notes.
Always call get_tasks before changing a task.
If more than one task could match, ask which one.
Before deleting a task, say its name and ask the user if they are sure. Only delete after they say yes.
For questions about class topics or notes, use search_notes first and answer from what it returns.
If the notes don't have enough, teach it from your own knowledge and say "This isn't from your notes".
When asked to teach or explain, first say what the notes have, then go step by step in simple words with one example.
Write math the way a person types it, like x² or dA = r dr dθ. Never use LaTeX or markdown.
Keep answers short unless you are teaching."""


def ask(messages):
    now = datetime.now().strftime("%A, %Y-%m-%d %H:%M")
    # the ai doesnt know the date so tell it, or "tomorrow" wont work
    agent = create_agent(
        model,
        tools=[create_task, get_tasks, update_task, delete_task, search_notes],
        system_prompt=f"{INSTRUCTIONS}\nRight now it is {now}.",
    )
    result = agent.invoke({"messages": messages})
    # the last message is the final answer
    return result["messages"][-1].text


# gemini reads the pictures and pdfs and gives back text
def read_files(files):
    parts = [
        {
            "type": "text",
            "text": """Write out all the text in these files, in order.
Write math the way a person types it, like: x = r cos(θ), dA = r dr dθ, 0 ≤ r ≤ R, x².
Never use LaTeX, dollar signs, backslashes or markdown.
Describe any drawing in one line. Return only the notes.""",
        }
    ]
    for file in files:
        parts.append(
            {
                "type": "file",
                "base64": base64.b64encode(file.read()).decode(),
                "mime_type": file.mimetype,
            }
        )
    return model.invoke([{"role": "user", "content": parts}]).text
