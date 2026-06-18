const express = require("express");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIRECTORY = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIRECTORY, "tasks.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function ensureDataFile() {
  await fs.mkdir(DATA_DIRECTORY, { recursive: true });

  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readTasks() {
  await ensureDataFile();

  const fileContent = await fs.readFile(DATA_FILE, "utf8");

  try {
    const tasks = JSON.parse(fileContent);
    return Array.isArray(tasks) ? tasks : [];
  } catch {
    return [];
  }
}

async function writeTasks(tasks) {
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2), "utf8");
}

app.get("/api/tasks", async (req, res, next) => {
  try {
    const tasks = await readTasks();
    res.json(tasks);
  } catch (error) {
    next(error);
  }
});

app.post("/api/tasks", async (req, res, next) => {
  try {
    const text = String(req.body.text ?? "").trim();

    if (!text) {
      return res.status(400).json({
        message: "Текст завдання не може бути порожнім."
      });
    }

    if (text.length > 100) {
      return res.status(400).json({
        message: "Текст завдання не повинен перевищувати 100 символів."
      });
    }

    const tasks = await readTasks();

    const newTask = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.push(newTask);
    await writeTasks(tasks);

    res.status(201).json(newTask);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/tasks/:id", async (req, res, next) => {
  try {
    const tasks = await readTasks();
    const task = tasks.find((item) => item.id === req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Завдання не знайдено."
      });
    }

    if (typeof req.body.completed !== "boolean") {
      return res.status(400).json({
        message: "Поле completed повинно мати тип boolean."
      });
    }

    task.completed = req.body.completed;
    await writeTasks(tasks);

    res.json(task);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/tasks/:id", async (req, res, next) => {
  try {
    const tasks = await readTasks();
    const updatedTasks = tasks.filter((item) => item.id !== req.params.id);

    if (updatedTasks.length === tasks.length) {
      return res.status(404).json({
        message: "Завдання не знайдено."
      });
    }

    await writeTasks(updatedTasks);
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    message: "Внутрішня помилка сервера."
  });
});

ensureDataFile()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер запущено: http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Не вдалося запустити сервер:", error);
    process.exit(1);
  });
