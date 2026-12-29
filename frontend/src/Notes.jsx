import { useEffect, useState } from "react";

const API = "http://localhost:5001";

function Notes() {
  const [notes, setNotes] = useState([]);
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("other");
  const [editingId, setEditingId] = useState(null);
  const [reading, setReading] = useState(false);

  useEffect(() => {
    async function loadNotes() {
      const response = await fetch(`${API}/notes`);
      const data = await response.json();
      setNotes(data);
    }
    loadNotes();
  }, []);

  async function addNote(event) {
    event.preventDefault();
    const response = await fetch(`${API}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, topic, content, category }),
    });
    const newNote = await response.json();
    setNotes([...notes, newNote]);
    setSubject("");
    setTopic("");
    setContent("");
  }

  async function deleteNote(note) {
    await fetch(`${API}/notes/${note.id}`, { method: "DELETE" });
    setNotes(notes.filter((n) => n.id !== note.id));
  }

  function startEdit(note) {
    setEditingId(note.id);
    setSubject(note.subject);
    setTopic(note.topic || "");
    setContent(note.content);
    setCategory(note.category);
  }

  async function saveEdit(event) {
    event.preventDefault();
    const response = await fetch(`${API}/notes/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, topic, content, category }),
    });
    const updatedNote = await response.json();
    setNotes(notes.map((n) => (n.id === updatedNote.id ? updatedNote : n)));
    setEditingId(null);
    setSubject("");
    setTopic("");
    setContent("");
  }

  // sends the files to gemini and puts the text in the note box
  async function uploadFiles(event) {
    const form = new FormData();
    for (const file of event.target.files) {
      form.append("files", file);
    }
    setReading(true);
    try {
      const response = await fetch(`${API}/read-files`, { method: "POST", body: form });
      const data = await response.json();
      // if theres already text in the box, add the new text under it
      setContent((old) => (old ? old + "\n\n" + data.text : data.text));
    } catch {
      alert("Couldn't read those files. Try again.");
    }
    setReading(false);
  }

  return (
    <section>
      <h2>Notes</h2>
      <form
        className={editingId ? "note-form editing" : "note-form"}
        onSubmit={editingId ? saveEdit : addNote}
      >
        <input
          placeholder="Subject, like Calc 3"
          aria-label="Subject"
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          required
        />
        <input
          placeholder="Topic, like 16.5"
          aria-label="Topic"
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        />
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="other">Other</option>
          <option value="coursework">Coursework</option>
          <option value="coding project">Coding project</option>
          <option value="job application">Job application</option>
          <option value="personal">Personal</option>
        </select>
        <textarea
          placeholder="Write your note"
          aria-label="Note"
          rows="4"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
        />
        <label className={reading ? "upload busy" : "upload"}>
          {reading ? "Reading your files..." : "Upload pictures or PDFs"}
          <input
            type="file"
            accept="image/*,.heic,.pdf"
            multiple
            disabled={reading}
            onClick={(event) => (event.target.value = "")}
            onChange={uploadFiles}
          />
        </label>
        <button className="main-button">{editingId ? "Save" : "Add"}</button>
      </form>
      <ul className="list notes">
        {notes.map((note) => (
          <li key={note.id}>
            <details>
              <summary>
                <span className="name">{note.subject}</span>
                {note.topic && <span className="topic">{note.topic}</span>}
                {note.category !== "other" && (
                  <span className="tag" data-category={note.category}>
                    {note.category}
                  </span>
                )}
              </summary>
              <p className="content">{note.content}</p>
            </details>
            <span className="actions">
              <button className="small-button" onClick={() => startEdit(note)}>
                Edit
              </button>
              <button className="small-button delete" onClick={() => deleteNote(note)}>
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
      {notes.length === 0 && <p className="empty">No notes yet. Add your first one above.</p>}
    </section>
  );
}

export default Notes;
