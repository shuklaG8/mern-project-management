# TaskFlow Pro 🚀
> A Production-Ready, Role-Based Project Management System

TaskFlow Pro is a comprehensive Project Management System designed to streamline collaboration, task planning, and project organization within team environments. Built with the robust **MERN stack**, TaskFlow Pro implements secure token-based authentication, Role-Based Access Control (RBAC), drag-and-drop status workflows, custom dashboard analytics, and file attachment storage.

---

## 🔗 Live Demo
* **Frontend Web Application**: [Live Demo Link Placeholder](https://taskflow-pro-demo.vercel.app)
* **Postman API Collection**: [Link to Postman Collection Workspace](#)

---

## 🛠️ Tech Stack

### Frontend
* **Core Framework**: React (Vite-powered for lightning-fast HMR)
* **State Management**: Redux Toolkit (RTK)
* **Styling**: Tailwind CSS (with clean styling tokens)
* **Form & Validation**: React Hook Form + Zod
* **Icons**: Lucide React
* **Build Tool**: Vite

### Backend
* **Runtime**: Node.js
* **Framework**: Express.js
* **Database**: MongoDB (Object Data Modeling via Mongoose)
* **Authentication**: JSON Web Token (JWT) with secure Access & Refresh token rotation
* **File Uploads**: Multer (configured with local disk caching and optional Cloudinary fallback integration)
* **Real-time Engine**: Socket.io (push notifications for assignees/admins on status and update triggers)

---

## ✨ Features

* **🛡️ Secure Auth & Session Handling**: Advanced JWT strategy storing refresh tokens in local storage/HTTP-only cookies with silent refresh capability.
* **🔑 Role-Based Access Control (RBAC)**: Distinct permissions for `Admin` and `User` roles.
* **📂 Project Management (CRUD)**: Create, update, assign, and delete projects. Only Admins can modify core details, while assigned users update status.
* **📎 Multer Multipart Uploads**: Supports up to 3 attachments (Images and PDFs only) per project, checking total attachment count across creation and edit steps.
* **📊 Dashboard Analytics**: Mongoose aggregation analytics calculating project state distribution, system-wide counts, and urgent deadlines (within 7 days).
* **🔔 Real-time Socket Alerts**: Automated push notifications alerting team members immediately upon new assignments or project status updates.

---

## 📋 Prerequisites

Ensure you have the following installed on your local machine:
* [Node.js](https://nodejs.org/) (v16.x or higher recommended)
* [npm](https://www.npmjs.com/) (v8.x or higher)
* [MongoDB](https://www.mongodb.com/try/download/community) (Local instance running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

---

## ⚙️ Environment Variables (`.env`)

Before booting up the applications, create a `.env` file in both the `/backend` and `/frontend` root directories with the keys below.

### Backend Environment Variables (`backend/.env`)
```ini
PORT=
NODE_ENV=
MONGO_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRY=
JWT_REFRESH_EXPIRY=
CORS_ORIGIN=

# Optional Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend Environment Variables (`frontend/.env`)
```ini
VITE_API_URL=
VITE_SOCKET_URL=
```

---

## 🚀 Local Setup & Installation

### Step 1: Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository_url>
cd troology-interview

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Step 2: Running the Applications

#### Start Backend Server (runs on Port `5000` by default)
```bash
cd backend
npm run dev
```

#### Start Frontend Dev Server (runs on Port `5173` by default)
```bash
cd frontend
npm run dev
```

Open your browser and navigate to `http://localhost:5173`.

---

## 🔑 Demo Credentials

Upon initial launch, the database seeder will automatically create the following test accounts:

* **System Administrator (Admin)**
  * **Email**: `admin@example.com`
  * **Password**: `adminpassword123`
* **Standard User (User)**
  * **Email**: `user@example.com`
  * **Password**: `userpassword123`

---

## 🛰️ API Overview

All routes are prefixed with `/api/v1`.

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Public | Register a new user |
| **POST** | `/auth/login` | Public | Login and obtain JWT access/refresh tokens |
| **GET** | `/dashboard` | Protected (Admin/User) | Get analytics, projects breakdown, and deadlines |
| **GET** | `/projects` | Protected (Admin/User) | Retrieve filtered/paginated projects list |
| **POST** | `/projects` | Admin | Create a new project (Accepts files up to 3) |
| **PUT** | `/projects/:id` | Admin | Update project metadata and files |
| **DELETE**| `/projects/:id` | Admin | Delete a project and associated files |
| **PATCH** | `/projects/:id/status` | Protected (Admin/User) | Update status of a project |
| **POST** | `/users` | Admin | Add a new user under Admin control |
| **DELETE**| `/users/:id` | Admin | Remove user accounts from the database |

---

## 📂 Folder Structure

```
taskflow-pro/
├── backend/
│   ├── src/
│   │   ├── config/       # DB connection, Cloudinary, Socket configurations
│   │   ├── controllers/  # API Request handlers / controllers
│   │   ├── middleware/   # Custom Auth, RBAC, Multer, Validations, and Error Handlers
│   │   ├── models/       # Mongoose schemas (User, Project, AuditLog)
│   │   ├── routes/       # Express route definitions
│   │   ├── services/     # Core business logic layer
│   │   ├── utils/        # Generic helper functions and responses
│   │   └── app.js        # Express application assembly
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI elements (Inputs, Loaders, Modals)
│   │   ├── hooks/        # React hooks (useAuth, useSocket)
│   │   ├── layouts/      # Dashboard and Page layout wrappers
│   │   ├── pages/        # Login, Dashboard, Project details pages
│   │   ├── services/     # Axios client configuration (API.js)
│   │   ├── store/        # Redux Toolkit config and feature slices
│   │   ├── App.jsx       # Route registry and app entry point
│   │   └── index.css     # Global style rules and Tailwind directives
│   ├── package.json
│   └── .env.example
└── README.md
```
