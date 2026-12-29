import { useState } from "react";

const API = "http://localhost:5001";

function Chat({ onAnswer }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [big, setBig] = useState(false);

  async function sendMessage(event) {
    event.preventDefault();
    // the ai has no memory so send the whole chat every time
    const newMessages = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setText("");
    setWaiting(true);

    try {
      const response = await fetch(`${API}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await response.json();

      setMessages([...newMessages, { role: "assistant", content: data.answer }]);
      // tells the app to reload the tasks
      onAnswer();
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "Something went wrong. Try again." },
      ]);
    }
    setWaiting(false);
  }

  return (
    <aside className={big ? "chat big" : "chat"}>
      <h2>Assistant</h2>
      <button className="small-button chat-size" onClick={() => setBig(!big)}>
        {big ? "Close" : "Full screen"}
      </button>
      <div className="chat-scroll">
        {messages.length === 0 && (
          <p className="empty">Add a task, change one, or ask about your notes.</p>
        )}
        <ul className="messages" aria-live="polite">
          {messages.map((message, index) => (
            <li className={`message ${message.role}`} key={index}>
              {message.content}
            </li>
          ))}
          {waiting && <li className="message waiting">Thinking...</li>}
        </ul>
      </div>
      <form className="chat-form" onSubmit={sendMessage}>
        <input
          placeholder="Type a message"
          aria-label="Message"
          value={text}
          onChange={(event) => setText(event.target.value)}
          required
        />
        <button className="main-button" disabled={waiting}>
          Send
        </button>
      </form>
    </aside>
  );
}

export default Chat;
