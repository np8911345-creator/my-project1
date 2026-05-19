# 🚀 LeaveTime: Advanced Leave Management System with AI Auto-Approval

[!\[React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react\&logoColor=white)](https://reactjs.org/)
[!\[Node.js](https://img.shields.io/badge/Node.js-20.x-339933?logo=node.js\&logoColor=white)](https://nodejs.org/)
[!\[MongoDB](https://img.shields.io/badge/MongoDB-Latest-47A248?logo=mongodb\&logoColor=white)](https://www.mongodb.com/)
[!\[TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript\&logoColor=white)](https://www.typescriptlang.org/)
[!\[Tailwind CSS](https://img.shields.io/badge/Tailwind\_CSS-3.4-38B2AC?logo=tailwind-css\&logoColor=white)](https://tailwindcss.com/)
[!\[License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**LeaveTime** is an enterprise-grade, full-stack leave management solution designed to streamline workplace absence tracking. Featuring a robust Node.js/Express backend and a modern React frontend, it leverages an intelligent **AI Auto-Approval engine** to maintain optimal workforce capacity while reducing administrative overhead.

\---

## 📑 Table of Contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [System Architecture](#-system-architecture)
4. [Tech Stack](#-tech-stack)
5. [AI Auto-Approval Logic](#-aiml-logic)
6. [Project Structure](#-project-folder-structure)
7. [Installation Guide](#-installation-guide)
8. [Environment Variables](#-environment-variables)
9. [API Documentation](#-api-documentation)
10. [Security \& Scalability](#-security--scalability)
11. [Troubleshooting](#-troubleshooting)
12. [Future Roadmap](#-future-improvements)

\---

## 🌟 Overview

Traditional leave management is often a bottleneck for HR and managers. **LeaveTime** solves this by categorizing leaves into two workflows:

* **Critical/Manual**: Sick leaves require human oversight for sensitive health-related tracking.
* **Operational/AI**: Casual and Paid leaves are automatically processed by an AI engine that monitors real-time workforce availability.

**Target Users:**

* **Employees**: To apply for leaves and track balances.
* **Managers**: To oversee team capacity and manage employee accounts.

\---

## ✨ Features

### 👤 Core Features

* **Role-Based Dashboards**: Distinct interfaces for Employees and Managers.
* **Leave Balance Tracking**: Real-time tracking of Sick, Casual, and Paid leave days.
* **Request History**: Full audit trail of all leave applications and their outcomes.

### 🤖 AI \& Automation

* **Workforce Capacity Monitoring**: Automatically calculates if a leave request can be granted without dropping below minimum staffing levels.
* **Instant Auto-Approval**: Casual and Paid leaves are approved in milliseconds if criteria are met.
* **Real-Time Notifications**: Instant updates to employees when requests are processed.

### 🛠️ Administrative Features

* **Workforce Management**: Create, edit, and manage employee profiles directly from the dashboard.
* **AI Configuration**: Adjustable "Minimum Present Employees" threshold to suit different team sizes and seasons.

\---

## 🏗 System Architecture

The application follows a modern **MERN-lite** (MongoDB, Express, React, Node) architecture, emphasizing separation of concerns and RESTful principles.

```mermaid
graph TD
    User((User/Employee)) -->|React App| Frontend\[Vite + React 18]
    Manager((Manager)) -->|React App| Frontend
    Frontend -->|REST API + JWT| Backend\[Node.js + Express]
    Backend -->|Mongoose| DB\[(MongoDB Local/Atlas)]
    
    subgraph "Backend Workflows"
    Auth\[JWT Authentication]
    AI\[AI Auto-Approval Engine]
    Leaves\[Leave Logic Service]
    end
    
    Backend --> Auth
    Backend --> AI
    Backend --> Leaves
```

### Workflow

1. **Frontend**: A TypeScript-based SPA (Single Page Application) that manages state using React Hooks and Context API.
2. **Backend**: A modular Express server handling authentication, business logic, and database interactions.
3. **AI Pipeline**: Integrated directly into the `POST /api/leaves` route to provide zero-latency decision-making.

\---

## 💻 Tech Stack

### Frontend

|Technology|Purpose|Version|
|-|-|-|
|**React**|UI Library|18.3.1|
|**TypeScript**|Static Typing|5.5.3|
|**Vite**|Build Tool / Dev Server|5.4.2|
|**Tailwind CSS**|Styling Framework|3.4.1|
|**Lucide React**|Iconography|0.344.0|

### Backend

|Technology|Purpose|Version|
|-|-|-|
|**Node.js**|Runtime Environment|20.x+|
|**Express**|Web Framework|5.2.1|
|**Mongoose**|MongoDB ODM|9.6.2|
|**jsonwebtoken**|Auth Tokens|9.0.3|
|**bcryptjs**|Password Hashing|3.0.3|

\---

## 🤖 AI/ML Logic

The "AI" in LeaveTime is a deterministic, rule-based engine designed for high reliability and transparency.

### Auto-Approval Algorithm

When a non-sick leave is requested, the engine executes the following:

1. **Fetch Settings**: Retrieves the `min\_present\_employees` threshold set by the manager.
2. **Count Total Workforce**: Calculates $N$ (Total users with role 'employee').
3. **Identify Overlaps**: Queries the database for all `approved` leaves where:

   * `start\_date` $\\le$ `requested\_end\_date`
   * `end\_date` $\\ge$ `requested\_start\_date`
4. **Calculate Availability**: $Available = N - OverlappingApprovedLeaves$.
5. **Decision**:

   * If $Available > Threshold$: **AUTO-APPROVE**.
   * If $Available \\le Threshold$: **MARK PENDING** (for manager review).

\---

## 📂 Project Folder Structure

```text
leavetime-main/
├── server/                 # Node.js Backend
│   ├── middleware/         # Auth \& Role-based guards
│   ├── models/             # Mongoose Schemas (User, Leave, Settings)
│   ├── routes/             # API Endpoints (Auth, Leaves, Balances)
│   ├── index.js            # Entry Point
│   └── .env                # Backend Configuration
├── src/                    # React Frontend
│   ├── api/                # API Config, Types, and Services
│   ├── components/         # UI Dashboards \& Auth Views
│   ├── contexts/           # AuthContext (State Management)
│   ├── App.tsx             # Routing \& Root Logic
│   └── main.tsx            # React Entry Point
├── package.json            # Project Dependencies
└── README.md               # Documentation
```

\---

## 🚀 Installation Guide

### Prerequisites

* **Node.js**: v18.0 or higher
* **MongoDB**: v6.0 or higher (Running locally on port 27017)
* **NPM**: v9.0 or higher

### Step 1: Clone and Install Dependencies

```bash
# Install Frontend dependencies
npm install

# Install Backend dependencies
cd server
npm install
```

### Step 2: Configure Environment

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGODB\_URI=mongodb://localhost:27017/leavetime
JWT\_SECRET=your\_super\_secret\_jwt\_key\_123
```

### Step 3: Run the Application

**Terminal 1 (Backend):**

```bash
cd server
npm run dev
```

**Terminal 2 (Frontend):**

```bash
npm run dev
```

\---

## 🔌 API Documentation

|Method|Endpoint|Description|Auth|
|-|-|-|-|
|`POST`|`/api/auth/register`|Create new user|None|
|`POST`|`/api/auth/login`|Login \& get JWT|None|
|`GET`|`/api/leaves`|Get leave requests|JWT|
|`POST`|`/api/leaves`|Submit new leave|JWT|
|`PATCH`|`/api/leaves/:id`|Approve/Reject (Sick Only)|Manager|
|`GET`|`/api/settings`|Get AI threshold|JWT|
|`PATCH`|`/api/settings`|Update AI threshold|Manager|

\---

## 🔒 Security \& Scalability

### Security Measures

* **Password Hashing**: Uses `bcryptjs` with a salt factor of 10.
* **JWT Protection**: All sensitive routes require a valid Bearer token.
* **RBAC**: Middleware prevents Employees from accessing Manager-only endpoints (`managerAuth.js`).
* **NoSQL Injection**: Mongoose schemas enforce strict data typing.

### Scalability

* **Stateless Auth**: JWT allows the backend to scale horizontally across multiple instances.
* **Indexing**: Database indexes on `user\_id` and `email` ensure fast queries as the user base grows.
* **Modular Routes**: Easy to add new features (e.g., Department-specific AI logic) without refactoring.

\---

## ❓ Troubleshooting

|Issue|Solution|
|-|-|
|**"Registration failed"**|Ensure MongoDB is running and the `MONGODB\_URI` in `.env` is correct.|
|**"Access Denied"**|You need the `manager` role. Run `node promote-manager.js your@email.com` in the server folder.|
|**"Next is not a function"**|Ensure you are using the updated Mongoose `pre-save` hooks without the `next` callback.|
|**CORS Errors**|Verify the `PORT` in backend `.env` matches the API URL in `src/api/config.ts`.|

\---

## 🗺 Future Improvements

* \[ ] **Advanced AI**: Integrate Machine Learning to predict "High Leave Seasons" based on historical data.
* \[ ] **Calendar Integration**: Export approved leaves to Google/Outlook calendars.
* \[ ] **Mobile App**: Cross-platform mobile version using React Native.
* \[ ] **Email Integration**: Send formal email notifications for leave approvals.

\---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

\---

## 🙌 Credits

* **Icons**: [Lucide React](https://lucide.dev/)
* **Styling**: [Tailwind CSS](https://tailwindcss.com/)
* **Database**: [MongoDB](https://www.mongodb.com/)

\---

**Developed with ❤️ for efficient workplaces.**

