import React from "react";
// external_edit/fixtures/F42/upstream/App.js
import { useReducer } from "react";

// external_edit/fixtures/F42/upstream/AddTask.js
import { useState } from "react";
function AddTask({ onAddTask }) {
  const [text, setText] = useState("");
  return <section data-spec="task-controls">
      <input data-spec="task-input"
    placeholder="Add task"
    value={text}
    onChange={(e) => setText(e.target.value)}
  />
      <button data-spec="add-task"
    onClick={() => {
      setText("");
      onAddTask(text);
    }}
  >
        Add
      </button>
    </section>;
}

// external_edit/fixtures/F42/upstream/TaskList.js
import { useState as useState2 } from "react";
function TaskList({ tasks, onChangeTask, onDeleteTask }) {
  return <ul data-spec="task-list">
      {tasks.map((task) => <li key={task.id}>
          <Task task={task} onChange={onChangeTask} onDelete={onDeleteTask} />
        </li>)}
    </ul>;
}
function Task({ task, onChange, onDelete }) {
  const [isEditing, setIsEditing] = useState2(false);
  let taskContent;
  if (isEditing) {
    taskContent = <>
        <input
      value={task.text}
      onChange={(e) => {
        onChange({
          ...task,
          text: e.target.value
        });
      }}
    />
        <button onClick={() => setIsEditing(false)}>Save</button>
      </>;
  } else {
    taskContent = <>
        {task.text}
        <button onClick={() => setIsEditing(true)}>Edit</button>
      </>;
  }
  return <label>
      <input
    type="checkbox"
    checked={task.done}
    onChange={(e) => {
      onChange({
        ...task,
        done: e.target.checked
      });
    }}
  />
      {taskContent}
      <button onClick={() => onDelete(task.id)}>Delete</button>
    </label>;
}

// external_edit/fixtures/F42/upstream/tasksReducer.js
function tasksReducer(tasks, action) {
  switch (action.type) {
    case "added": {
      return [
        ...tasks,
        {
          id: action.id,
          text: action.text,
          done: false
        }
      ];
    }
    case "changed": {
      return tasks.map((t) => {
        if (t.id === action.task.id) {
          return action.task;
        } else {
          return t;
        }
      });
    }
    case "deleted": {
      return tasks.filter((t) => t.id !== action.id);
    }
    default: {
      throw Error("Unknown action: " + action.type);
    }
  }
}

// external_edit/fixtures/F42/upstream/App.js
function TaskApp() {
  const [tasks, dispatch] = useReducer(tasksReducer, initialTasks);
  function handleAddTask(text) {
    dispatch({
      type: "added",
      id: nextId++,
      text
    });
  }
  function handleChangeTask(task) {
    dispatch({
      type: "changed",
      task
    });
  }
  function handleDeleteTask(taskId) {
    dispatch({
      type: "deleted",
      id: taskId
    });
  }
  return <>
      <h1 data-spec="task-heading">Prague itinerary</h1>
      <AddTask onAddTask={handleAddTask} />
      <TaskList
    tasks={tasks}
    onChangeTask={handleChangeTask}
    onDeleteTask={handleDeleteTask}
  />
    </>;
}
var nextId = 3;
var initialTasks = [
  { id: 0, text: "Visit Kafka Museum", done: true },
  { id: 1, text: "Watch a puppet show", done: false },
  { id: 2, text: "Lennon Wall pic", done: false }
];
export {
  TaskApp as default
};
