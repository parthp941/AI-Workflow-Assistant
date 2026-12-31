import { useEffect, useState } from "react";

const API = "http://localhost:5001";

function Tasks({ refresh }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("other");
  const [due_at, setDueAt] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [tab, setTab] = useState("Today");

  // load tasks when the page opens and again after the ai answers
  useEffect(() => {
    async function loadTasks() {
      const response = await fetch(`${API}/tasks`);
      const data = await response.json();
      setTasks(data);
    }
    loadTasks();
  }, [refresh]);

  async function addTask(event) {
    event.preventDefault();
    const response = await fetch(`${API}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, due_at }),
    });
    const newTask = await response.json();
    setTasks([...tasks, newTask]);
    setTitle("");
    setDueAt("");
  }

  // flips the checkbox
  async function markDone(task) {
    const response = await fetch(`${API}/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !task.done }),
    });
    const updatedTask = await response.json();
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  }

  async function deleteTask(task) {
    await fetch(`${API}/tasks/${task.id}`, { method: "DELETE" });
    setTasks(tasks.filter((t) => t.id !== task.id));
  }

  // copy the task into the form, no fetch since its already loaded
  function startEdit(task) {
    setEditingId(task.id);
    setTitle(task.title);
    setCategory(task.category);
    setDueAt(task.due_at || "");
  }

  async function saveEdit(event) {
    event.preventDefault();
    const response = await fetch(`${API}/tasks/${editingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, category, due_at }),
    });
    const updatedTask = await response.json();
    setTasks(tasks.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
    setEditingId(null);
    setTitle("");
    setDueAt("");
  }

  // picks which tab a task goes in
  function getTab(task) {
    if (task.done) return "Completed";
    if (!task.due_at) return "Upcoming";

    const due = new Date(task.due_at);
    const now = new Date();
    if (due < now) return "Overdue";
    if (due.toDateString() === now.toDateString()) return "Today";
    return "Upcoming";
  }

  const shownTasks = tasks.filter((task) => getTab(task) === tab);
  const completed = tasks.filter((task) => task.done).length;
  const overdue = tasks.filter((task) => getTab(task) === "Overdue").length;

  return (
    <section>
      <h2>Tasks</h2>
      <div className="cards">
        <div className="card">
          Total <b>{tasks.length}</b>
        </div>
        <div className="card">
          Completed <b>{completed}</b>
        </div>
        <div className="card">
          Pending <b>{tasks.length - completed}</b>
        </div>
        <div className="card">
          Overdue <b>{overdue}</b>
        </div>
      </div>
      <form
        className={editingId ? "task-form editing" : "task-form"}
        onSubmit={editingId ? saveEdit : addTask}
      >
        <input
          className="wide"
          placeholder="Task name"
          aria-label="Task name"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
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
        <input
          type="datetime-local"
          aria-label="Due date"
          value={due_at}
          onChange={(event) => setDueAt(event.target.value)}
        />
        <button className="main-button">{editingId ? "Save" : "Add"}</button>
      </form>
      <div className="tabs">
        {["Overdue", "Today", "Upcoming", "Completed"].map((name) => (
          <button
            key={name}
            className={tab === name ? "tab active" : "tab"}
            onClick={() => setTab(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="row headings">
        <span></span>
        <span>Task name</span>
        <span>Status</span>
        <span>Category</span>
        <span>Due</span>
      </div>
      <ul className="list">
        {shownTasks.map((task) => (
          <li className="row" key={task.id}>
            <input
              type="checkbox"
              aria-label={`Mark ${task.title} done`}
              checked={task.done}
              onChange={() => markDone(task)}
            />
            <span className="name">{task.title}</span>
            <span>
              <span className={task.done ? "status done" : "status"}>
                {task.done ? "Done" : "Not started"}
              </span>
            </span>
            <span>
              {task.category !== "other" && (
                <span className="tag" data-category={task.category}>
                  {task.category}
                </span>
              )}
            </span>
            <span className="due">
              {task.due_at &&
                new Date(task.due_at).toLocaleString([], {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
            </span>
            <span className="actions">
              <button className="small-button" onClick={() => startEdit(task)}>
                Edit
              </button>
              <button className="small-button delete" onClick={() => deleteTask(task)}>
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
      {shownTasks.length === 0 && <p className="empty">No tasks here.</p>}
    </section>
  );
}

export default Tasks;
