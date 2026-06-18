# Просунутий ToDo List

Завдання зберігаються у файлі `data/tasks.json` на сервері.

## Потрібне програмне забезпечення

- Node.js
- VS Code

## Запуск

Відкрийте термінал у папці `advanced-backend` і виконайте:

```bash
npm install
npm start
```

Після цього відкрийте:

```text
http://localhost:3000
```

Не відкривайте `public/index.html` напряму, оскільки frontend звертається до API сервера.

## API

- `GET /api/tasks` — отримати всі завдання
- `POST /api/tasks` — створити завдання
- `PATCH /api/tasks/:id` — змінити стан виконання
- `DELETE /api/tasks/:id` — видалити завдання
