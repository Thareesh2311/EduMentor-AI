# EduMentor AI
### Intelligent Learning & Student Performance Platform

EduMentor AI is a full-stack MERN application with integrated Large Language Model (LLM) capabilities. It helps teachers manage learning materials and assessments while enabling students to study, test their knowledge, identify weak topics, and receive personalized AI-assisted study recommendations.

> **Built as a practical software engineering assessment for Frigga Cloud Labs — Software Developer Intern.**

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Core Features](#core-features)
  - [Authentication and Role-Based Access](#authentication-and-role-based-access)
  - [Teacher Workflow](#teacher-workflow)
  - [Student Workflow](#student-workflow)
  - [Security and Reliability](#security-and-reliability)
- [Screenshots](#screenshots)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Request Lifecycle](#request-lifecycle-example-student-login)
- [Database Design](#database-design)
- [REST API Reference](#rest-api-reference)
- [Setup and Installation](#setup-and-installation)
- [Running the Application](#running-the-application)
- [Testing and Verification](#testing-and-verification)
- [AI-Assisted Development with Code0](#ai-assisted-development-with-code0)
- [Known Limitations](#known-limitations)
- [Architecture and Interview Notes](#architecture-and-interview-notes)
- [Author](#author)

---

## Overview

EduMentor AI brings the teacher and student learning workflows into one application:

1. Role-based content and assessment management for teachers and students.
2. PDF study-material upload, download, and AI-assisted question answering.
3. Server-side quiz evaluation with question-level feedback and topic-wise performance analytics.
4. LLM-assisted quiz generation from uploaded PDFs and personalized study plans.
5. Deterministic local fallbacks for AI features when an external LLM service is unavailable.

## Problem Statement

Students often study from disconnected PDF notes without knowing whether they have understood the concepts or which topics need more attention. Teachers, meanwhile, need a centralized way to distribute study materials, create assessments, and monitor student performance.

**EduMentor AI addresses these challenges** by combining learning-material management, assessments, performance tracking, and AI-assisted study support in a single platform.

---

## Core Features

### Authentication and Role-Based Access

- User registration and login using JWT authentication with the `Bearer` token scheme.
- Password hashing with `bcryptjs` using a cost factor of 12 through a Mongoose pre-save hook.
- Role enforcement for `student` and `teacher` accounts on frontend routes and backend APIs.
- Password excluded from default database queries using `select: false`.
- Sensitive fields removed from JSON responses using a `toJSON` transform.
- Duplicate email errors (`E11000`) mapped to `409 Conflict`.

### Teacher Workflow

- **Dashboard:** View an overview of uploaded materials and created quizzes.
- **Upload study materials:** Upload PDF notes with a title, subject, and description.
  - Maximum file size: 10 MB.
  - PDF MIME type and extension validation through Multer.
- **Manage materials:** View and delete the teacher's own uploaded materials. Deletion also removes the associated local file.
- **Create quizzes:**
  - **Manual builder:** Dynamically add questions, options, and the correct option.
  - **AI-assisted generation:** Generate validated multiple-choice questions (MCQs) from an uploaded PDF.
  - A local cloze-question fallback is available when no LLM key is configured or the provider request fails.
- **View quiz attempts:** Review student attempts, scores, percentages, and submission timestamps.

### Student Workflow

- **Dashboard:** View available materials, quizzes, total attempts, and weak-topic alerts.
- **Study materials:**
  - Search materials by title.
  - Download PDFs through an authenticated endpoint.
  - Ask natural-language questions about an uploaded PDF. Answers are grounded in the extracted PDF text.
- **Quizzes:**
  - Browse available quizzes.
  - Receive sanitized quiz data without the correct answer index.
  - Submit answers for immediate server-side grading.
  - Review selected answers, correct answers, and per-question results.
- **My performance:**
  - View topic-wise average performance grouped by `subject::topic`.
  - See weak topics when the average percentage is below **60%**.
  - Review previous quiz attempts.
  - Generate a personalized AI-assisted study plan based on weak topics, with a deterministic fallback.

### Security and Reliability

- `helmet()` security headers and disabled `x-powered-by`.
- Explicit CORS allowlist configured through `ALLOWED_ORIGINS`.
- Global API rate limiting: **300 requests per 15 minutes**.
- AI endpoint rate limiting: **40 requests per 15 minutes**.
- Request body limit of `1mb` and PDF upload limit of `10mb`.
- Centralized error handling for:
  - Malformed JSON (`400`)
  - Multer errors (`400`)
  - Mongoose validation errors (`400`)
  - Invalid MongoDB object IDs (`400`)
  - Duplicate-key errors (`409`)
  - Unexpected server errors (`500`)
- Prompt-injection mitigation: extracted PDF content is treated as untrusted data and enclosed in delimiters before being passed to the LLM.
- Graceful degradation: AI endpoints use local extractive or cloze-style fallback logic if the LLM key is missing or the provider request fails.

---

## Screenshots

The following screenshots are stored in the repository's `docs/` directory.

| Screen | Preview |
|---|---|
| Login page | ![Login Page](./docs/login..png) |
| Teacher dashboard | ![Teacher Dashboard](./docs/Teacher.jpeg) |
| Upload study material | ![Upload Study Material](./docs/Studymaterial.jpeg) |
| Create quiz — manual / AI | ![Create Quiz](./docs/createQuizz.jpeg) |
| Student performance and weak-topic analytics | ![Student Performance](./docs/performance.png) |

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, React Router DOM, Axios, CSS3 |
| Backend | Node.js 22, Express.js 5.3.0 (CommonJS) |
| Database | MongoDB Atlas, Mongoose 9.14.2 |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| File upload and parsing | Multer 2.5.0, `pdf-parse` 1.1.1 |
| AI / LLM | Google Gemini REST API (`gemini-3.8-flash`, configurable), or an OpenAI-compatible API |
| Security and middleware | Helmet, CORS, Express Rate Limit, dotenv |
| AI development assistant | Code0 (CodeZero) VS Code extension |
| Development and testing tools | Nodemon, Git, GitHub, Postman, PowerShell |

---

## Application Architecture

The application separates the React frontend (`client/`) from the Express REST API (`server/`).

```text
EduMentor-AI/
├── client/                         # React + Vite frontend
│   ├── .env                        # VITE_API_URL
│   └── src/
│       ├── api/
│       │   └── client.js           # Axios instance and JWT interceptors
│       ├── components/
│       │   ├── Navbar.jsx          # Role-aware navigation
│       │   └── ProtectedRoute.jsx  # Authentication and role guard
│       ├── context/
│       │   └── AuthContext.jsx     # Authentication state and session rehydration
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── student/
│       │   │   ├── StudentDashboard.jsx
│       │   │   ├── StudentOverview.jsx
│       │   │   ├── StudentMaterials.jsx
│       │   │   ├── StudentQuizzes.jsx
│       │   │   ├── TakeQuiz.jsx
│       │   │   └── StudentPerformance.jsx
│       │   └── teacher/
│       │       ├── TeacherDashboard.jsx
│       │       ├── UploadMaterial.jsx
│       │       ├── CreateQuiz.jsx
│       │       └── QuizAttempts.jsx
│       ├── App.jsx
│       ├── main.jsx
│       └── styles.css
│
├── server/                         # Node.js + Express backend
│   ├── config/
│   │   ├── db.js                   # MongoDB connection
│   │   └── multer.js               # PDF storage and validation
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── materialController.js
│   │   ├── quizController.js
│   │   ├── attemptController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   └── auth.js                 # protect and authorize(...roles)
│   ├── models/
│   │   ├── User.js
│   │   ├── Material.js
│   │   ├── Quiz.js
│   │   └── Attempt.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── materialRoutes.js
│   │   ├── quizRoutes.js
│   │   └── attemptRoutes.js
│   ├── services/
│   │   └── llmService.js           # LLM provider integration and JSON parsing
│   ├── uploads/                    # Uploaded PDFs; gitignored except .gitkeep
│   ├── utils/
│   │   ├── jwt.js                  # signToken and verifyToken
│   │   └── pdfText.js              # PDF text extraction and bounded cache
│   ├── .env                        # Gitignored environment variables
│   └── server.js                   # Express application entry point
│
├── docs/                           # Screenshots and assessment artifacts
├── .gitignore
└── README.md
```

---

## Request Lifecycle Example: Student Login

1. `Login.jsx` sends `POST /api/auth/login` to the backend.
2. Express validates the request body and queries the `User` model through Mongoose using `.select('+password')`.
3. `bcryptjs.compare()` compares the submitted password with the stored password hash.
4. `utils/jwt.js` signs a seven-day JWT containing the user's `{ id, role }`.
5. The React `AuthContext` stores the token in `localStorage` and redirects the user to `/student`.
6. The Axios request interceptor attaches `Authorization: Bearer <token>` to subsequent API requests.
7. Backend authentication and role middleware validate access to protected resources.

---

## Database Design

| Collection | Key fields | Purpose |
|---|---|---|
| `users` | `name`, `email` (unique), `password` (hashed, `select: false`), `role` (`student` / `teacher`), timestamps | User accounts and role-based access |
| `materials` | `title`, `subject`, `description`, `fileName`, `originalName`, `fileSize`, `mimeType`, `uploadedBy` (User reference), timestamps | PDF metadata; files are stored in `server/uploads/` |
| `quizzes` | `title`, `subject`, `topic`, `description`, `createdBy` (User reference), `questions[]`, `material` (Material reference), timestamps | Quiz definitions and questions |
| `attempts` | `quiz` (Quiz reference), `student` (User reference), `answers[]`, `score`, `totalQuestions`, `percentage`, timestamps | Student submissions and performance analytics |

Each quiz question contains `questionText`, `options[]`, and `correctOptionIndex`. Each attempt answer contains `questionIndex`, `selectedOptionIndex`, and `isCorrect`.

---

## REST API Reference

All endpoints are prefixed with `/api`, unless otherwise stated. Protected routes require a valid JWT in the `Authorization: Bearer <token>` header.

### Health

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Check service status |

### Authentication — `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a student or teacher; returns `{ user, token }` |
| `POST` | `/api/auth/login` | Public | Authenticate; returns `{ user, token }` |
| `GET` | `/api/auth/me` | Authenticated | Get the current user |
| `GET` | `/api/auth/teacher-ping` | Teacher | Test teacher-only authorization |

### Materials — `/api/materials`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/materials` | Teacher | Upload a PDF using `multipart/form-data` with the `file` field |
| `GET` | `/api/materials` | Authenticated | List materials; supports `?subject=` and `?search=` |
| `GET` | `/api/materials/:id` | Authenticated | Get material metadata |
| `GET` | `/api/materials/:id/download` | Authenticated | Download the PDF |
| `DELETE` | `/api/materials/:id` | Owner teacher | Delete the material record and associated file |
| `POST` | `/api/materials/:id/ask` | Authenticated | Ask a question about the PDF; AI rate-limited |
| `POST` | `/api/materials/:id/generate-quiz` | Teacher | Generate a quiz from the PDF; AI rate-limited |

### Quizzes — `/api/quizzes`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/quizzes` | Teacher | Create a quiz manually |
| `GET` | `/api/quizzes` | Authenticated | List quizzes; student responses omit `correctOptionIndex` |
| `GET` | `/api/quizzes/:id` | Authenticated | Get a sanitized quiz for students |
| `DELETE` | `/api/quizzes/:id` | Creator teacher | Delete a quiz |
| `POST` | `/api/quizzes/:id/attempts` | Student | Submit answers for server-side grading |
| `GET` | `/api/quizzes/:id/attempts` | Creator teacher | View student attempts |

### Attempts and Analytics — `/api/attempts`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/attempts/my` | Student | Get the student's attempt history |
| `GET` | `/api/attempts/summary` | Student | Get topic averages, weak topics (`< 60%`), and deterministic recommendations |
| `GET` | `/api/attempts/ai-advice` | Student | Generate an AI-assisted study plan; AI rate-limited |

---

## Setup and Installation

### Prerequisites

- Node.js **v22 or later**
- npm **v10 or later**
- MongoDB Atlas account (free M0 cluster) or a local MongoDB instance
- Git
- VS Code
- Code0 extension (optional; used during the assessment's AI-assisted development workflow)
- Google Gemini API key or OpenAI-compatible API key (optional; local fallback is available without it)

### 1. Clone the Repository

```bash
git clone https://github.com/Thareesh2311/EduMentor-AI.git
cd EduMentor-AI
```

### 2. Configure the Backend

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/edumentor?retryWrites=true&w=majority
JWT_SECRET=<your-64-character-random-secret>
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Optional Gemini configuration
GEMINI_API_KEY=<your-gemini-api-key>
GEMINI_MODEL=gemini-3.8-flash
```

Alternatively, configure an OpenAI-compatible provider using:

```env
LLM_API_KEY=<your-api-key>
LLM_BASE_URL=<your-provider-base-url>
LLM_MODEL=<your-model-name>
```

Keep all real credentials in local environment files. **Never commit `.env` files or expose API keys, database credentials, or JWT secrets.**

### 3. Configure the Frontend

From the repository root:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Start the backend and frontend in separate terminals.

### Terminal 1 — Backend

```bash
cd server
npm run dev
```

Expected startup output:

```text
MongoDB connected: <cluster-host>
Server running on http://localhost:5000
```

### Terminal 2 — Frontend

```bash
cd client
npm run dev
```

Open the application:

**http://localhost:5173**

### Demo Test Accounts

The following credentials were used during testing, if the corresponding accounts are present in the database:

| Role | Email | Password |
|---|---|---|
| Teacher | `teacher@test.com` | `password123` |
| Student | `student@test.com` | `password123` |

You can also register new accounts through `/register`.

> **Security note:** These are assessment/demo credentials. Do not use them in a production environment.

---

## Testing and Verification

Manual API tests were performed using PowerShell (`Invoke-RestMethod` / `curl.exe`) and browser-based end-to-end checks.

### Security Headers and Middleware

- Verified `X-Content-Type-Options: nosniff`.
- Verified `X-Frame-Options: SAMEORIGIN`.
- Verified that `X-Powered-By` is absent.
- Verified rate-limit response headers.

### CORS

- Confirmed that the allowed origin `http://localhost:5173` is returned in `Access-Control-Allow-Origin`.
- Confirmed that a disallowed origin does not receive an allow-origin response header.

### Error Handling

- Malformed JSON returns `400`.
- Invalid MongoDB ObjectId returns `400`.
- Duplicate email returns `409`.
- Unknown route returns `404`.

### Authentication and Role-Based Access

- Registered and logged in as teacher and student users.
- Verified the `/api/auth/me` endpoint.
- Verified that a student receives `403 Forbidden` when accessing teacher-only endpoints.

### Materials

- Teacher PDF upload returned `201`.
- Student upload was blocked with `403`.
- Verified uploader metadata and authenticated PDF download.
- Verified owner-only deletion.

### Quizzes and Attempts

- Confirmed that student quiz responses do not expose `correctOptionIndex`.
- Submitted one correct and one incorrect answer; the server returned a score of **1/2 (50%)**.
- Verified that the summary aggregated `Python::Variables` at 50% and flagged it as a weak topic.
- Verified that a teacher could retrieve populated student attempt records.

### AI and LLM Integration

- Tested `/materials/:id/ask` and `/materials/:id/generate-quiz` with a real PDF.
- Confirmed PDF text extraction using `pdf-parse`.
- Confirmed that the local fallback activates when the configured model or API key is unavailable.

---

## AI-Assisted Development with Code0

The Code0 (CodeZero) VS Code extension was used as an AI development assistant alongside manual implementation and independent verification.

Code0 was not used to blindly generate the entire project. Suggestions were reviewed, tested, and then adopted, modified, or deferred based on the assessment scope and technical requirements.

### Development Activities

| # | Activity | Prompt / Review Focus | Code0 Suggestions | Independent Verification and Outcome |
|---:|---|---|---|---|
| 1 | Architecture analysis and planning | Review the MERN architecture for teacher/student roles, PDFs, quizzes, and AI Q&A without generating the application code. | Suggested a single Express application, MongoDB collections, React/Vite, validation and testing tools, and a RAG/vector database approach. | Compared suggestions with the 72-hour scope and assessment rubric. Adopted client/server separation and four core collections. Deferred a vector database and heavier RAG implementation in favor of bounded PDF extraction, LLM context, and local fallback. |
| 2 | Express server security review | Review middleware order, security, and structure for the Express server. | Suggested Helmet, disabling `x-powered-by`, rate limiting, a 1 MB body limit, explicit CORS origins, malformed-JSON handling, and possible app/server separation. | Verified Helmet headers, absence of `X-Powered-By`, CORS allow/deny behavior, rate-limit headers, 404 handling, and malformed JSON returning 400. Adopted the security middleware and error handling; deferred additional structural changes to keep the initial scope focused. |
| 3 | User schema and authentication review | Review the User schema, Mongoose compatibility, password hashing, password comparison, and file responsibilities. | Suggested `select: false`, a `toJSON` transform, an `isModified('password')` guard, explicit password selection during login, duplicate-key handling, and layered file responsibilities. | Tested seven authentication and RBAC flows. Resolved a duplicate-index warning and adjusted the asynchronous pre-save hook for Mongoose 9. Verified bcrypt hashing in MongoDB Atlas. Adopted the schema, JWT helper, authentication middleware, and error mappings. |
| 4 | PDF upload security review | Review Multer storage, file filtering, the Material model, controller, ownership checks, and orphan-file handling. | Highlighted MIME/extension validation, cleanup after failed validation, Multer file-size errors, invalid ObjectId handling, and ownership checks. | Verified teacher upload, student upload rejection, non-PDF rejection, authenticated download, invalid ObjectId handling, and owner deletion. Adopted error mapping, invalid-ID handling, and orphan-file cleanup. Documented that MIME/extension checks do not inspect PDF magic bytes. |
| 5 | LLM integration security and reliability review | Review PDF extraction, LLM service, AI controller, prompt injection, JSON validation, API key exposure, denial-of-service risks, and error handling. | Identified risks including prompt injection, synchronous file operations, missing request timeouts, insufficient quiz JSON validation, unbounded caching and queries, and provider error leakage. | Added untrusted-data delimiters around PDF context, asynchronous file operations, a 100-entry cache bound, a 45-second request timeout, stricter quiz validation, a 50-attempt advice-query cap, sanitized client errors, and fallback verification. Also addressed PDF parser CommonJS compatibility and updated the Gemini model after an API deprecation log. Deferred Redis caching and exponential retry backoff. |

---

## Known Limitations

1. **Scanned or image-only PDFs require OCR**  
   Text extraction uses `pdf-parse`. Text-based PDFs work, but scanned PDFs without an embedded text layer return a `400` error because OCR (for example, Tesseract) is not integrated.

2. **Local fallback quality**  
   When an LLM API key is missing or a provider request fails, the application uses a deterministic local fallback. PDF Q&A uses keyword/sentence extraction, while AI quiz generation creates cloze-style fill-in-the-blank questions. These fallbacks may not provide the depth of a live LLM.

3. **Local disk file storage**  
   Uploaded PDFs are stored in `server/uploads/`, while metadata is stored in MongoDB. Files may not persist across restarts on ephemeral cloud hosts. A production deployment should use persistent object storage such as Amazon S3, Cloudinary, or an appropriate GridFS setup.

4. **In-memory PDF text cache**  
   Extracted text is stored in a bounded in-memory `Map` with a maximum of 100 entries, keyed by file path and modification time. The cache is cleared on server restart and is not shared across multiple server instances.

5. **No password reset, email verification, or OAuth**  
   Authentication currently supports email/password registration and JWT login only.

6. **JWT storage**  
   The SPA stores JWTs in `localStorage` and sends them using the `Authorization: Bearer` header. For a production system, an appropriately configured HttpOnly-cookie approach may reduce exposure to token theft through XSS.

7. **Weak-topic detection is heuristic-based**  
   A topic is flagged as weak when its average score is below 60%. This is transparent and explainable, but it does not use advanced ML-based clustering or learner modeling.

8. **PDF validation depth**  
   Upload validation checks the PDF MIME type, `.pdf` extension, and 10 MB size limit. It does not inspect the PDF binary magic bytes (`%PDF-`).

---

## Architecture and Interview Notes

The following implementation decisions are important when explaining the project.

### Why Express on Node.js?

Node.js provides low-level HTTP capabilities. Express adds routing, middleware composition, request parsing, and centralized error handling, making the backend easier to organize.

### Why does middleware order matter?

The middleware sequence is:

```text
helmet
  → cors
  → express.json / express.urlencoded
  → rate limiter
  → API routers
  → 404 handler
  → centralized error handler
```

This order applies security headers and CORS policy before route handling, parses incoming request bodies, limits request rates, and provides consistent handling for unmatched routes and errors.

### How are passwords protected?

- Passwords are hashed using `bcryptjs` in a Mongoose `pre('save')` hook.
- `isModified('password')` prevents unnecessary re-hashing when unrelated user fields change.
- `select: false` excludes the password from ordinary queries.
- Login explicitly requests the password field with `.select('+password')`.
- The `toJSON` transform removes sensitive fields from serialized user objects.

### How is quiz integrity maintained?

- `sanitizeForStudent()` removes `correctOptionIndex` before quiz data is sent to students.
- The backend grades submitted answers in `attemptController.submitAttempt`.
- The client does not determine the authoritative score.

### How are weak topics calculated?

- Attempt records are grouped by `subject::topic`.
- Average percentages are calculated for each group.
- Topics below 60% are marked as weak.
- The weak-topic data is used by the AI study-plan endpoint.

### How does the AI fallback architecture work?

- Provider API keys remain on the backend.
- Extracted PDF content is treated as untrusted input.
- AI features have deterministic fallback behavior so that core workflows can continue when the external model is unavailable.

---

## Author

**Thareesh Kumar**

Software Developer Intern Assessment — Frigga Cloud Labs

- **GitHub:** [Thareesh2311/EduMentor-AI](https://github.com/Thareesh2311/EduMentor-AI)

---

## Final Submission Checklist

Before submitting the project:

- [ ] Replace the repository-root `README.md` with this document.
- [ ] Remove duplicate or dummy PDFs from the Teacher Dashboard and keep one representative study PDF.
- [ ] Confirm that all screenshot files referenced in the README exist in `docs/`:
  - `login..png`
  - `Teacher.jpeg`
  - `Studymaterial.jpeg`
  - `createQuizz.jpeg`
  - `performance.png`
- [ ] Confirm that `server/.env` and `client/.env` are not committed or visible on GitHub.
- [ ] Rotate the MongoDB password and `JWT_SECRET` if they have been exposed; update local environment variables and verify the backend connection.
- [ ] Commit and push the README update:

```bash
git add README.md
git commit -m "docs: improve project README"
git push
```

- [ ] Open the GitHub repository and verify that the README, screenshots, and code blocks render correctly.
- [ ] Send the repository link to `career@frigga.cloud`.

**Repository:** https://github.com/Thareesh2311/EduMentor-AI
