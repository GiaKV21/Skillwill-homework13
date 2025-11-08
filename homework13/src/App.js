import React, { useState, useCallback } from "react";
import "./App.css";

function App() {
  console.log("%cApp rendered", "color: #6aa9ff");

  const [task, setTask] = useState("");
  const [todo, setTodo] = useState([]);
  const [completed, setCompleted] = useState([]);

  const addTask = useCallback(() => {
    const text = task.trim();
    if (!text) return;
    const newItem = { id: Date.now(), text };
    setTodo((prev) => [newItem, ...prev]);
    setTask("");
  }, [task]);

  // ✅ no dependency on `todo`
  const completeTask = useCallback((id) => {
    let movedItem = null;

    // remove from todo
    setTodo((prev) => {
      const found = prev.find((t) => t.id === id);
      if (found) {
        movedItem = found;
      }
      return prev.filter((t) => t.id !== id);
    });

    // add to completed
    setCompleted((prev) => {
      // if we didn't find the item above, don't change
      if (!movedItem) return prev;
      if (prev.some((t) => t.id === id)) return prev;
      return [movedItem, ...prev];
    });
  }, []);

  // ✅ no dependency on `completed`
  const moveBackToTodo = useCallback((id) => {
    let movedItem = null;

    // remove from completed
    setCompleted((prev) => {
      const found = prev.find((t) => t.id === id);
      if (found) {
        movedItem = found;
      }
      return prev.filter((t) => t.id !== id);
    });

    // add back to todo
    setTodo((prev) => {
      if (!movedItem) return prev;
      if (prev.some((t) => t.id === id)) return prev;
      return [movedItem, ...prev];
    });
  }, []);

  const deleteTask = useCallback((id) => {
    setCompleted((prevCompleted) => prevCompleted.filter((t) => t.id !== id));
  }, []);

  const handleInputKey = useCallback(
    (e) => {
      if (e.key === "Enter") addTask();
    },
    [addTask]
  );

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="brand">
          <span className="brand-accent">●</span> To-Do Board
        </h1>
        <div className="input-row">
          <input
            className="task-input"
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={handleInputKey}
            placeholder="Add a new task…"
          />
          <button className="btn add" onClick={addTask}>
            Add
          </button>
        </div>
      </header>

      <main className="board">
        <Column
          title="To Do"
          count={todo.length}
          emptyIcon=""
          emptyText="No tasks yet."
        >
          <TaskList
            items={todo}
            renderItem={(item) => (
              <TodoItem key={item.id} item={item} onComplete={completeTask} />
            )}
          />
        </Column>

        <Column
          title="Completed"
          count={completed.length}
          emptyIcon=""
          emptyText="Nothing completed yet."
        >
          <TaskList
            items={completed}
            renderItem={(item) => (
              <CompletedItem
                key={item.id}
                item={item}
                onMoveBack={moveBackToTodo}
                onDelete={deleteTask}
              />
            )}
          />
        </Column>
      </main>
    </div>
  );
}

/* ============ MEMOIZED COMPONENTS ============ */

const Column = React.memo(function Column({
  title,
  count,
  children,
  emptyIcon,
  emptyText,
}) {
  console.log("%cColumn rendered:", "color: #ffcc00", title);
  return (
    <section className="column">
      <div className="column-header">
        <h2>{title}</h2>
        <span className="counter">{count}</span>
      </div>
      {count === 0 ? (
        <EmptyState icon={emptyIcon} text={emptyText} />
      ) : (
        children
      )}
    </section>
  );
});

const TaskList = React.memo(function TaskList({ items, renderItem }) {
  console.log("%cTaskList rendered", "color: #00cc99", "items:", items.length);
  return <ul className="list">{items.map((item) => renderItem(item))}</ul>;
});

const TodoItem = React.memo(function TodoItem({ item, onComplete }) {
  console.log("%cTodoItem rendered:", "color: #ff66cc", item.text);
  return (
    <li className="card">
      <span className="card-text">{item.text}</span>
      <div className="card-actions">
        <button className="btn complete" onClick={() => onComplete(item.id)}>
          ✓ Complete
        </button>
      </div>
    </li>
  );
});

const CompletedItem = React.memo(function CompletedItem({
  item,
  onMoveBack,
  onDelete,
}) {
  console.log("%cCompletedItem rendered:", "color: #66ffff", item.text);
  return (
    <li className="card card-done">
      <span className="card-text">{item.text}</span>
      <div className="card-actions">
        <button className="btn ghost" onClick={() => onMoveBack(item.id)}>
          ↩ To Do
        </button>
        <button className="btn danger" onClick={() => onDelete(item.id)}>
          🗑 Delete
        </button>
      </div>
    </li>
  );
});

const EmptyState = React.memo(function EmptyState({ icon, text }) {
  console.log("%cEmptyState rendered:", "color: gray", text);
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      <p className="empty-text">{text}</p>
    </div>
  );
});

export default App;
