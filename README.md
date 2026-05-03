# ⚡ TaskFlow – Project Management App

A full-stack project management application with role-based access control, real-time task tracking, and team collaboration.

**Live Demo:** `https://your-app.railway.app` *(update after deployment)*

**GitHub:** `https://github.com/your-username/taskflow` *(update after push)*

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 **Authentication** | JWT-based login/register with bcrypt password hashing |
| 🛡️ **Role-Based Access** | Admin: full control · Member: view + manage own tasks |
| 📁 **Project Management** | Create, view, update, delete projects with team assignment |
| 👥 **Team Management** | Admins add/remove members per project with role assignment |
| ✅ **Task Tracking** | Create, assign, update status (To Do/In Progress/Done/Overdue) |
| 📊 **Dashboard** | Live stats, recent tasks, and overdue alerts |
| 🔗 **REST API** | Fully documented Express REST API |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React.js 18 (Vite), React Router v6, Axios |
| **Backend** | Node.js, Express.js 4 |
| **Database** | MongoDB Atlas (Mongoose ODM) |
| **Auth** | JWT + bcryptjs |
| **Styling** | Vanilla CSS (dark glassmorphism) |
| **Deployment** | Railway (Nixpacks) |

---

## 🗄️ Database Schema

```
User       → name, email, password (hashed), role (ADMIN|MEMBER)
Project    → name, description, status, owner, members[]
Task       → title, description, status, priority, dueDate, assignee, project, createdBy
```

---

## 📡 REST API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register new user |
| `POST` | `/api/auth/login` | Login + receive JWT |
| `GET` | `/api/auth/me` | Get current user (auth required) |

### Projects
| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/api/projects` | All authenticated users |
| `POST` | `/api/projects` | All authenticated users |
| `GET` | `/api/projects/:id` | Project members / Admin |
| `PUT` | `/api/projects/:id` | Project owner / Admin |
| `DELETE` | `/api/projects/:id` | Admin only |
| `POST` | `/api/projects/:id/members` | Admin only |
| `DELETE` | `/api/projects/:id/members/:userId` | Admin only |

### Tasks
| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/api/tasks` | Auth (filtered by membership) |
| `POST` | `/api/tasks` | Auth |
| `GET` | `/api/tasks/:id` | Auth |
| `PUT` | `/api/tasks/:id` | Creator / Assignee / Admin |
| `DELETE` | `/api/tasks/:id` | Creator / Admin |

### Dashboard & Users
| Method | Endpoint | Access |
|---|---|---|
| `GET` | `/api/dashboard` | Auth |
| `GET` | `/api/users` | Auth |
| `PUT` | `/api/users/:id/role` | Admin only |
| `DELETE` | `/api/users/:id` | Admin only |

---

## 🚀 Local Development

### Prerequisites
- Node.js ≥ 18
- MongoDB Atlas account (free) → [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)

### Setup

```bash
git clone https://github.com/your-username/taskflow
cd taskflow

# Copy env file
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET

# Install all dependencies
npm run install:all

# Run servers (in two terminals)
npm run dev:server    # Express on http://localhost:5000
npm run dev:client    # React on http://localhost:5173
```

---

## 🚂 Deploying to Railway

### 1. Create MongoDB Atlas Database (Free)
1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas) → Create free cluster
2. Create a database user with password
3. Get your connection string: `mongodb+srv://user:password@cluster.mongodb.net/taskflow`

### 2. Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit: TaskFlow app"
git remote add origin https://github.com/YOUR_USERNAME/taskflow.git
git push -u origin main
```

### 3. Deploy on Railway
1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repository
3. Add these environment variables in Railway dashboard:

| Variable | Value |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | A random 32+ character string |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | Your Railway app URL (add after first deploy) |

4. Railway will auto-build and deploy using `railway.json` config
5. Copy the live URL from Railway dashboard

### 4. First Login
- Register the first user → they become **Admin** automatically
- Admins can promote/demote other users via the Admin panel

---

## 📁 Project Structure

```
taskflow/
├── server/                 # Express.js backend
│   └── src/
│       ├── index.js        # Entry point
│       ├── config/db.js    # MongoDB connection
│       ├── models/         # Mongoose models (User, Project, Task)
│       ├── middleware/      # Auth + roleCheck
│       ├── routes/         # Express routes
│       └── controllers/    # Business logic
├── client/                 # React.js frontend (Vite)
│   └── src/
│       ├── pages/          # Landing, Login, Register, Dashboard, Projects, Tasks, Admin
│       ├── components/     # Sidebar, Modal, TaskCard, ProjectCard, StatsCard
│       ├── contexts/       # AuthContext
│       └── services/api.js # Axios instance
├── railway.json            # Railway deployment config
└── package.json            # Root scripts
```

---

## 🔒 Role Permissions

| Action | Admin | Member |
|---|---|---|
| Create project | ✅ | ✅ |
| Delete project | ✅ | ❌ |
| Add/remove members | ✅ | ❌ |
| Create/delete any task | ✅ | Own tasks only |
| Update any task status | ✅ | Assigned tasks |
| View all projects | ✅ | Member projects only |
| Admin panel access | ✅ | ❌ |
| Change user roles | ✅ | ❌ |
