# 🔥 SQLForge: MERN Stack SQL Compiler

An online SQL compiler with an orange-and-white animated UI.
**M**ongoDB · **E**xpress · **R**eact · **N**ode.js, plus a real SQLite engine (sql.js) that runs the queries.

---

## ✨ Features

| Feature | Description |
|---|---|
| ⚡ Real SQL execution | Runs real SQLite and supports JOIN, GROUP BY, subqueries, CTEs, window functions, CREATE/INSERT/UPDATE/DELETE |
| 🧠 Smart editor | Monaco (the VS Code editor) with an orange theme, syntax highlighting, and **autocomplete for your table and column names** |
| ⌨️ Shortcuts | `Ctrl+Enter` runs the query, `Ctrl+Shift+F` formats it. Select some text to run only that part |
| 🗂️ Live schema explorer | Shows every table, column, primary key and row count. Tables you create appear right away |
| 💾 Persistent playground | Tables you create stay between runs (per browser, for 30 min). Click **Reset DB** to restore the sample data |
| 📑 Multiple result tabs | Each statement gets its own tab, with timing per statement |
| 📋 Templates | One-click examples: joins, aggregates, CTEs, window functions and more |
| ⭐ Saved queries | Save, favourite and delete snippets (stored in MongoDB) |
| 🕘 History | Every run is recorded (MongoDB when logged in, localStorage for guests) |
| 🏆 Challenges | 8 graded SQL problems (Easy → Hard) with points, hints, expected-vs-yours output, and confetti 🎉 |
| 📥 Export CSV | Download any result set |
| 🔐 Auth | JWT login and register, with bcrypt-hashed passwords |
| 🎨 Animated UI | Framer Motion page transitions, floating SQL keywords, gradient blobs, typing demo, shimmer buttons, shake on error |
| 📱 Responsive | Works on desktop, tablet and mobile |

---

## 📁 Folder Structure (which code goes in which file)

```
sql-forge/
│
├── README.md
├── .gitignore
│
├── server/                          ← BACKEND (Node + Express + MongoDB)
│   ├── package.json                 ← backend dependencies & scripts
│   ├── .env.example                 ← copy to .env (PORT, MONGO_URI, JWT_SECRET)
│   ├── server.js                    ← entry point: starts Express, mounts routes
│   │
│   ├── config/
│   │   └── db.js                    ← MongoDB connection (mongoose)
│   │
│   ├── models/                      ← MongoDB schemas
│   │   ├── User.js                  ← name, email, hashed password, solved challenges
│   │   ├── Query.js                 ← saved SQL snippets
│   │   └── History.js               ← every executed query
│   │
│   ├── middleware/
│   │   └── auth.js                  ← JWT protect() and optionalAuth()
│   │
│   ├── routes/                      ← REST API endpoints
│   │   ├── auth.js                  ← /api/auth  (register, login, me)
│   │   ├── sql.js                   ← /api/sql   (execute, schema, reset, templates)
│   │   ├── queries.js               ← /api/queries (CRUD saved queries)
│   │   ├── history.js               ← /api/history (list / clear)
│   │   └── challenges.js            ← /api/challenges (list, check answer)
│   │
│   ├── utils/
│   │   └── sqlEngine.js             ← ❤️ the SQL compiler: runs SQLite, sessions, schema
│   │
│   └── data/
│       ├── seed.js                  ← sample database (6 tables) + query templates
│       └── challenges.js            ← challenge questions + solutions
│
└── client/                          ← FRONTEND (React + Vite)
    ├── package.json                 ← frontend dependencies & scripts
    ├── vite.config.js               ← Vite config (port 5173)
    ├── .env.example                 ← VITE_API_URL (optional)
    ├── index.html                   ← HTML shell + Google Fonts
    ├── public/
    │   └── favicon.svg              ← orange database logo
    │
    └── src/
        ├── main.jsx                 ← React entry: Router, AuthProvider, Toaster
        ├── App.jsx                  ← routes + animated page transitions
        ├── index.css                ← 🎨 the whole orange & white animated theme
        │
        ├── api/
        │   └── axios.js             ← axios instance, JWT header, session id
        │
        ├── context/
        │   └── AuthContext.jsx      ← global login state (login/register/logout)
        │
        ├── components/              ← reusable UI pieces
        │   ├── Navbar.jsx           ← sticky animated navbar (mobile menu)
        │   ├── BackgroundBlobs.jsx  ← moving blobs + floating SQL words
        │   ├── SqlEditor.jsx        ← Monaco editor, theme, autocomplete, shortcuts
        │   ├── ResultsPanel.jsx     ← result tabs, errors, timing, CSV export
        │   ├── ResultTable.jsx      ← animated data grid
        │   ├── Sidebar.jsx          ← Schema / History / Saved tabs
        │   ├── SaveModal.jsx        ← popup for saving a query
        │   ├── AuthForm.jsx         ← shared login/register form
        │   └── Confetti.jsx         ← celebration when a challenge is solved
        │
        └── pages/                   ← one file per screen
            ├── Home.jsx             ← landing page with typing SQL demo
            ├── Compiler.jsx         ← ⭐ main SQL compiler screen
            ├── Challenges.jsx       ← practice problems
            ├── Login.jsx
            ├── Register.jsx
            ├── Profile.jsx          ← user stats
            └── NotFound.jsx         ← 404
```

---

## 🚀 How to Run

### 1. Requirements
- **Node.js 18+**: https://nodejs.org
- **MongoDB**: install locally (https://www.mongodb.com/try/download/community) **or** use a free MongoDB Atlas cluster.
  > The compiler and challenges work even without MongoDB. Only login, saved queries and history need it.

### 2. Start the backend
```bash
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env
# edit .env → set MONGO_URI and JWT_SECRET
npm run dev                 # runs on http://localhost:5000
```
You should see:
```
⚡ SQL engine (SQLite via sql.js) ready
🍃 MongoDB connected: 127.0.0.1
🚀 SQLForge server running on http://localhost:5000
```

### 3. Start the frontend (in a second terminal)
```bash
cd client
npm install
npm run dev                 # opens http://localhost:5173
```

Open **http://localhost:5173** and start writing SQL 🎉

---

## 🔌 API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account |
| POST | `/api/auth/login` | – | Log in, returns a JWT |
| GET | `/api/auth/me` | ✅ | Current user |
| POST | `/api/sql/execute` | optional | Run SQL `{ query, sessionId }` |
| GET | `/api/sql/schema?sessionId=` | – | Tables & columns |
| POST | `/api/sql/reset` | – | Reset playground DB |
| GET | `/api/sql/templates` | – | Example queries |
| GET/POST | `/api/queries` | ✅ | List / save queries |
| PUT/DELETE | `/api/queries/:id` | ✅ | Update / delete query |
| GET/DELETE | `/api/history` | ✅ | List / clear history |
| GET | `/api/challenges` | – | Challenge list |
| POST | `/api/challenges/:id/check` | optional | Check an answer |

---

## 🗄️ Sample Database

`departments`, `employees`, `customers`, `products`, `orders`, `order_items`, all pre-filled with data.

Try:
```sql
SELECT d.name, COUNT(*) AS staff, AVG(e.salary) AS avg_salary
FROM employees e JOIN departments d ON d.id = e.department_id
GROUP BY d.name ORDER BY avg_salary DESC;
```

---

## 🛠️ Tech Stack
- **Frontend:** React 18, Vite, React Router, Framer Motion, Monaco Editor, Axios, React Hot Toast, React Icons, sql-formatter
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs, sql.js (SQLite → WebAssembly)
- **Database:** MongoDB stores users, saved queries and history. SQLite runs the user's SQL.

## 💡 Ideas to extend
- Dark mode toggle
- Share a query by link
- Leaderboard for challenges
- MySQL/PostgreSQL support via Docker containers
