import os
from datetime import datetime
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, sessionmaker
from sqlalchemy import create_engine
from dotenv import load_dotenv

load_dotenv()

engine = create_engine(os.environ["DATABASE_URL"])
Session = sessionmaker(engine)


# every class built on this becomes a table
class Base(DeclarativeBase):
    pass


class Task(Base):
    __tablename__ = "tasks"
    id: Mapped[int] = mapped_column(primary_key=True)
    category: Mapped[str] = mapped_column(default="other")
    title: Mapped[str]
    # none means its allowed to be empty
    due_at: Mapped[datetime | None]
    done: Mapped[bool] = mapped_column(default=False)

    # turn a row into a dict so flask can send it as json
    def to_dict(self):
        return {
            "id": self.id,
            "category": self.category,
            "title": self.title,
            "due_at": self.due_at.isoformat() if self.due_at else None,
            "done": self.done,
        }


class Note(Base):
    __tablename__ = "notes"
    id: Mapped[int] = mapped_column(primary_key=True)
    category: Mapped[str] = mapped_column(default="other")
    subject: Mapped[str]
    topic: Mapped[str | None]
    content: Mapped[str]

    def to_dict(self):
        return {
            "id": self.id,
            "category": self.category,
            "subject": self.subject,
            "topic": self.topic,
            "content": self.content,
        }


if __name__ == "__main__":
    Base.metadata.create_all(engine)
