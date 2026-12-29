import Tasks from "./Tasks";
import Notes from "./Notes";
import Chat from "./Chat";
import { useState } from "react";

function App() {
  // changing this number makes the task list reload
  const [refresh, setRefresh] = useState(0);
  return (
    <main className="page">
      <header className="top">
        <svg className="logo" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="24" fill="currentColor" />
          <path
            d="M15 24.5l6.5 6.5L34 18"
            fill="none"
            stroke="#191919"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <h1>My Workflow Assistant</h1>
      </header>

      <div className="layout">
        <div className="column">
          <Tasks refresh={refresh} />
          <Notes />
        </div>

        <Chat onAnswer={() => setRefresh(refresh + 1)} />
      </div>
    </main>
  );
}

export default App;
