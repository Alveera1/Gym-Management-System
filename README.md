# 🏋️ Gym Management System

## 📌 Overview

The Gym Management System is a full-stack web application designed to manage gym operations such as member management, authentication, and data handling.

This project is built using modern technologies like React, Node.js, and PostgreSQL, following a structured and scalable monorepo architecture.

---

## 🧱 System Architecture

This project follows a **3-tier architecture**:

Frontend (React) → Backend (Express API) → Database (PostgreSQL)

### 🔄 Workflow:

1. User interacts with frontend
2. Request is sent to backend API
3. Backend processes logic and interacts with database
4. Response is returned to frontend

---

## 🚀 Features

* 👤 User Authentication (JWT-based)
* 🧑‍💼 Admin Login System
* 📋 Member Management
* 🗄️ Database Integration
* 🎨 Modern UI using React + Tailwind

---

## 🛠️ Technologies Used

### Frontend

* React 19
* Vite
* Tailwind CSS
* Radix UI
* React Hook Form

### Backend

* Node.js
* Express.js
* TypeScript
* JWT Authentication

### Database

* PostgreSQL
* Drizzle ORM

### Tools

* VS Code
* pnpm (workspace)
* Git & GitHub
* pgAdmin

---

## 📂 Project Structure

```
artifacts/
   api-server → Backend
   gym-management → Frontend

lib/
   db → Database schema
   api-client-react → API integration
   api-zod → validation

scripts/
   seed → initial data
```

👉 This project uses a **monorepo architecture with pnpm workspace**.

---

## ⚙️ Environment Configuration

Create a `.env` file in root:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/gymdb
JWT_SECRET=mysecret123
```

---

## 🗄️ Database Setup

### Step 1: Create Database

* Install PostgreSQL
* Create database: `gymdb`

### Step 2: Push Schema

```
pnpm --filter @workspace/db run push
```

### Step 3: Seed Data

```
pnpm --filter @workspace/scripts run seed
```

This will create:

* Admin account
* Sample data

---

## ⚙️ Installation & Setup

### 1. Install pnpm

```
npm install -g pnpm
```

### 2. Install Dependencies

```
pnpm install
```

---

## ▶️ Running the Application

### Backend

```
cd artifacts/api-server
pnpm dev
```

Runs on: http://localhost:3000

---

### Frontend

```
cd artifacts/gym-management
pnpm dev
```

Runs on: http://localhost:5173

---

## ⚠️ Issues Faced & Solutions

### ❌ Issue: Tailwind Error

Error: `@tailwindcss/oxide not found`

✅ Solution:

* Deleted `node_modules`
* Deleted `pnpm-lock.yaml`
* Reinstalled dependencies

---

### ❌ Issue: Dependency Conflicts

* Conflict between npm and pnpm

✅ Solution:

* Used pnpm consistently

---

### ❌ Issue: Workspace Confusion

* Difficulty understanding monorepo

✅ Solution:

* Learned pnpm filters (`@workspace/*`)

---

## 🧪 Software Engineering Approach

### 🔹 Waterfall Model (Initial)

* Requirement Analysis
* System Design
* Implementation
* Testing

❗ Problem:

* Difficult to modify requirements later

---

### 🔄 Agile Model (Final Approach)

We switched to Agile for flexibility.

#### Iterations:

* Setup project
* Build authentication
* Develop UI
* Fix bugs

### 🔁 Agile Cycle:

Plan → Develop → Test → Improve → Repeat

---

## 📊 Waterfall vs Agile

| Waterfall    | Agile              |
| ------------ | ------------------ |
| Linear       | Iterative          |
| Rigid        | Flexible           |
| Late testing | Continuous testing |

---

## 📈 Advantages

* Scalable architecture
* Clean modular structure
* Efficient data management
* Easy debugging and updates

---

## 🔮 Future Improvements

* Attendance tracking
* UI/UX improvements
* Cloud deployment
* Notification system

---

## 👨‍💻 Contributors

* Your Name
* Team Members

---

## 📜 License

This project is for educational purposes.

---

## 📌 Conclusion

This project demonstrates a complete full-stack application using modern tools and practices. It also highlights practical implementation of Git, GitHub, and software engineering methodologies.
