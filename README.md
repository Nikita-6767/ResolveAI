# AI-Based Online Complaint Management System
React + Spring Boot + MySQL + Grok AI (xAI)

## Install
- JDK 17
- Maven 3.9+
- Node.js 20+
- MySQL Server 8 + MySQL Workbench
- VS Code and Eclipse/IntelliJ (optional)
- Grok API key from https://console.x.ai/

## Database
Run `database/schema.sql` in MySQL Workbench.
Then edit `backend/src/main/resources/application.properties`:
- set your MySQL password
- set `xai.api.key` to your xAI API key
Never upload your API key to GitHub.

## Run backend
Open terminal in `backend`:
`mvn spring-boot:run`
Backend: http://localhost:8080

## Run frontend
Open another terminal in `frontend`:
`npm install`
`npm run dev`
Open http://localhost:5173

## Create admin
Register normally in the app, then run:
`UPDATE users SET role='ADMIN' WHERE email='admin@example.com';`
Log out and log back in.

## Flow
User submits complaint -> Spring Boot calls Grok -> AI category/priority/department/summary saved in MySQL -> admin reviews and updates status.

If Grok key is absent or the API is unavailable, complaint submission still works using a basic fallback classifier. AI output is advisory and must be reviewed by admin.

## API
POST /api/auth/register
POST /api/auth/login
POST /api/complaints
GET /api/complaints/my
GET /api/complaints (ADMIN)
PATCH /api/complaints/{id}/status (ADMIN)

Educational MVP only. Before production add email verification, password reset, rate limits, audit trail, secure secret management, tests, file upload scanning/storage, and privacy review.
