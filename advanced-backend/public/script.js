const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");

let tasks = [];

async function request(url, options = {}) {
  const response = await fetch(url, options);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({
      message: "Помилка запиту."
    }));

    throw new Error(errorData.message || "Помилка запиту.");
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

async function loadTasks() {
  try {
    tasks = await request("/api/tasks");
    renderTasks();
  } catch (error) {
    alert(error.message);
  }
}

async function addTask(text) {
  try {
    const newTask = await request("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    tasks.push(newTask);
    renderTasks();
  } catch (error) {
    alert(error.message);
  }
}

async function toggleTask(taskId, completed) {
  try {
    const updatedTask = await request(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ completed })
    });

    tasks = tasks.map((task) =>
      task.id === taskId ? updatedTask : task
    );

    renderTasks();
  } catch (error) {
    alert(error.message);
    await loadTasks();
  }
}

async function deleteTask(taskId) {
  try {
    await request(`/api/tasks/${taskId}`, {
      method: "DELETE"
    });

    tasks = tasks.filter((task) => task.id !== taskId);
    renderTasks();
  } catch (error) {
    alert(error.message);
  }
}

function renderTasks() {
  taskList.innerHTML = "";
  emptyMessage.classList.toggle("hidden", tasks.length > 0);

  tasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = "task-item";

    if (task.completed) {
      listItem.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Позначити завдання виконаним");
    checkbox.addEventListener("change", () => {
      toggleTask(task.id, checkbox.checked);
    });

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Видалити";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    listItem.append(checkbox, taskText, deleteButton);
    taskList.append(listItem);
  });
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();

  if (!text) {
    return;
  }

  await addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

loadTasks();
