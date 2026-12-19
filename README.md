# CareLoop

**CareLoop** is a MERN-stack patient follow-up and check-in demonstration developed for the Frigga Cloud Software Developer Intern assessment. It provides a role-based experience for patients and doctors: patients can record and manage their own check-ins, while doctors can search a patient directory and review available histories and demo attention flags.

> **Demo only:** CareLoop is not a medical device or clinical diagnosis system. Attention flags are based only on a simple software rule: pain is at or above 7/10 or temperature is at or above 38 °C.

**Repository Owner:** Riya Jawale
**GitHub:** https://github.com/riyajawale/careloop

## Problem Statement

Patients and care teams need a clear, structured way to record routine self-reported measurements, symptoms, medication status, and notes. CareLoop addresses this as a software demonstration by providing:

- Simple patient check-in creation and history management.
- A patient-scoped dashboard for visible self-reported trends.
- A doctor dashboard backed by actual API data.
- Explainable demo attention flags instead of an unsupported clinical diagnosis.
- A protected role-based frontend and backend experience.

This repository is for assessment and demonstration purposes. It does not provide clinical validation, medical advice, or machine-learning predictions.

## Features

### Patient Features

- Register or sign in as a patient.
- Create check-ins with:
  - Pain level from 1 to 10.
  - Temperature from 34 to 43 °C.
  - Medication taken status.
  - Comma-separated symptoms.
  - Optional notes up to 500 characters.
- View, edit, and delete owned check-ins.
- Review complete owned history with newest records first.
- View pain and temperature trend charts.
- See loading, API error, validation, and empty states.
- Use responsive healthcare-themed navigation and layouts.

### Doctor Features

- Sign in as a doctor and access doctor-only routes.
- View summary cards for:
  - Available patients.
  - Available check-in records.
  - Stored demo-flagged records.
- Search the patient directory by name or email.
- Select a patient and review the patient's complete returned check-in history.
- View selected-patient pain and temperature trends.
- Review the latest 50 flagged records returned by the API.
- Understand why a record is flagged using pain and/or temperature threshold reasons.
- Navigate between overview, patient directory, and flagged-record views.

## Technology Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, Vite 8 |
| Routing | React Router |
| API client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Styling | Responsive CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens and bcryptjs password hashing |
| Validation | express-validator |
| Backend testing | Jest and Supertest |

## Architecture

```mermaid
flowchart LR
    Browser["Browser UI<br/>React + Vite"] -->|Axios HTTP requests| API["Express REST API"]
    API -->|JWT verification and role authorization| Auth["Auth and role middleware"]
    API -->|Mongoose operations| DB[("MongoDB / MongoDB Atlas")]
    Browser -->|Bearer JWT| API

    subgraph Frontend["Frontend"]
        Browser
    end

    subgraph Backend["Backend"]
        API
        Auth
    end
```

### Request Flow

1. The frontend sends requests through an Axios instance.
2. The Axios request interceptor adds the stored bearer token.
3. Express validates and protects API routes.
4. Role middleware allows patient or doctor operations.
5. Mongoose reads or writes patient and check-in documents.
6. The frontend renders loading, success, empty, validation, or error states.

## Project Structure

```text
careloop/
├── README.md
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppNavigation.jsx
│   │   │   ├── AuthField.jsx
│   │   │   ├── AuthLayout.jsx
│   │   │   ├── CheckInManager.jsx
│   │   │   ├── CheckInTrends.jsx
│   │   │   ├── DashboardLayout.jsx
│   │   │   ├── DoctorPatientHistory.jsx
│   │   │   ├── DoctorPatientTrends.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── dashboard.css
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── DoctorDashboard.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── PatientDashboard.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   ├── checkInService.js
│   │   │   └── doctorService.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
└── server/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── checkInController.js
    │   └── doctorController.js
    ├── middleware/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   └── validate.js
    ├── models/
    │   ├── CheckIn.js
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── checkInRoutes.js
    │   └── doctorRoutes.js
    ├── tests/
    │   ├── auth.test.js
    │   └── checkIn.test.js
    ├── utils/
    │   ├── asyncHandler.js
    │   └── needsAttention.js
    ├── app.js
    ├── app.test.js
    ├── server.js
    └── package.json
```

## API Endpoints

All API routes are prefixed with `/api`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Return `{ "status": "ok" }` |
| POST | `/api/auth/register` | Public | Register a patient or doctor and return a JWT plus user |
| POST | `/api/auth/login` | Public | Authenticate a user and return a JWT plus user |
| GET | `/api/auth/me` | Authenticated | Return the current user |
| GET | `/api/checkins` | Patient | List the signed-in patient's check-ins |
| POST | `/api/checkins` | Patient | Create a signed-in patient's check-in |
| PUT | `/api/checkins/:id` | Patient | Update an owned check-in |
| DELETE | `/api/checkins/:id` | Patient | Delete an owned check-in |
| GET | `/api/doctor/patients?search=` | Doctor | List the patient directory or search patients |
| GET | `/api/doctor/patients/:id/checkins` | Doctor | Return a patient and complete returned history |
| GET | `/api/doctor/flagged` | Doctor | Return the latest 50 flagged check-ins |

### Authentication Header

Protected requests use:

```http
Authorization: Bearer <JWT>
```

### Demo Attention Rule

```text
flagged = painLevel >= 7 OR temperature >= 38
```

This rule is explainable demo logic, not a clinical scoring system.

## Prerequisites

- Node.js 20.19.0 or newer (required by the upgraded Mongoose release).
- npm.
- MongoDB or MongoDB Atlas.
- A local MongoDB database, or an Atlas cluster connection string.
- A modern browser.

## Setup

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd careloop
```

Replace `<your-repository-url>` with the repository URL you use. No deployment URL is assumed by this README.

### 2. Configure the backend

Do not commit environment files or credentials.

Create `server/.env` locally with placeholders:

```dotenv
PORT=5000
MONGO_URI=<your-mongodb-or-atlas-connection-string>
JWT_SECRET=<a-long-random-secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas:

1. Create an Atlas project and cluster.
2. Create a database user with the minimum required privileges.
3. Add the local development machine's IP to Atlas Network Access, or use a securely managed IP rule.
4. Copy the cluster connection string and place it only in `MONGO_URI`.
5. Use database names and credentials that are dedicated to this demonstration.

Do not put an Atlas password or JWT secret in source files, README examples, logs, or screenshots.

Install and start the backend:

```bash
cd server
npm install
npm run dev
```

The default server port is `5000`. The API is available at `http://localhost:5000/api`.

### 3. Configure the frontend

From the repository root:

```bash
cd client
npm install
```

Create `client/.env.local` only if you need an API URL other than the default:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`.

Keep frontend environment values public. Never place database credentials or JWT secrets in `VITE_*` variables.

## Running and Testing

### Frontend

```bash
cd client
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

```bash
cd server
npm run dev
npm test
npm audit
```

The health endpoint can be checked locally after the backend starts:

```bash
curl http://localhost:5000/api/health
```

## Verified Test and Quality Results

These results were observed in this repository:

- Backend Jest/Supertest: **3 test suites passed**, **12 tests passed**.
- Backend npm audit: **0 vulnerabilities** after Mongoose 9 and dependency remediation.
- Frontend Vite build: succeeded.
- Frontend ESLint: reported 4 existing hook/Fast Refresh errors in `AuthContext.jsx`, `DoctorDashboard.jsx`, and `PatientDashboard.jsx`.
- Vite bundle-size warning: the main bundle was over 500 kB.
- No live database or `.env` values were used for the verification activities.

The test suite currently covers health, authentication, and check-in behavior; it does not provide browser-level UI automation or live-Atlas integration coverage.

## CodeZero-Assisted Activities

The following activities describe genuine work completed with CodeZero assistance.

### 1. Health API Testing

- **Assistance:** CodeZero inspected `server/app.js`, the health test, and the Express test setup.
- **Independent verification:** The repository test suite ran with `npm test`.
- **Outcome:** `GET /api/health` was verified by `app.test.js` to return HTTP 200 and `{ "status": "ok" }` without a database connection.

### 2. Authentication Testing

- **Assistance:** CodeZero reviewed registration, login, JWT middleware, role guards, and `server/tests/auth.test.js`.
- **Independent verification:** Jest and Supertest ran as part of the backend suite.
- **Outcome:** Tests verified missing and invalid JWT handling and invalid registration input. The backend role guards and public registration behavior were also documented as security limitations.

### 3. Check-In Testing

- **Assistance:** CodeZero inspected the check-in controller, validation, ownership lookup, demo attention rule, and test coverage.
- **Independent verification:** Jest and Supertest ran locally with mocked models.
- **Outcome:** Tests verified attention thresholds, invalid pain values, missing tokens, and doctor rejection by patient-only routes.

### 4. Frontend Development

- **Assistance:** CodeZero implemented and reviewed authentication, patient dashboards, doctor dashboards, role navigation, Recharts, loading/error/empty states, responsive CSS, and the duplicate doctor greeting fix.
- **Independent verification:** The frontend ran `npm run build`, which succeeded.
- **Outcome:** The implementation was compiled by Vite. ESLint later reported four hook/Fast Refresh issues that remain, and the manual UI verification was not completed in the documented verification session.

### 5. Dependency Security Remediation

- **Assistance:** CodeZero reviewed the npm audit report, package manifests, Mongoose migration impact, and the password-hashing pre-save hook.
- **Independent verification:** `npm test` and `npm audit` were run from the server directory.
- **Outcome:** Mongoose was upgraded to 9.13.6, Jest to 30.2.0, and patched `glob`/`minimatch` overrides were applied. The final audit reported 0 vulnerabilities and all 12 backend tests passed.

## Known Limitations

### Unrestricted Doctor Registration

The public registration endpoint allows a caller to submit `role: "doctor"` because the role is optional and accepted in the backend role allowlist, and the registration UI includes a Doctor option. There is no approval, admin provisioning, invitation, or verified medical identity.

For assessment use only:

- Do not treat an account that chooses Doctor as a clinically authorized care provider.
- Use a controlled demo environment.
- Add doctor provisioning and admin approval before any real or sensitive deployment.

### Patient Access Scope

Patient check-in routes are protected and scoped to `req.user._id`: a patient should only access owned check-ins. Doctor routes require a doctor role, but the current doctor implementation can list all patients and read all returned patient check-in histories. There is no doctor-patient assignment or organizational authorization model.

### Demo Attention Flags

The attention flag is only an explainable threshold:

- Pain at or above 7/10, or
- Temperature at or above 38 °C.

The flag is not a diagnosis, triage result, clinical recommendation, or substitute for professional judgment.

### Other Limitations

- The frontend stores the JWT in `localStorage`.
- Frontend ESLint has four reported hook/Fast Refresh issues.
- The main frontend bundle has a Vite chunk-size warning.
- There is no live database integration test, browser automation, or production deployment test.
- Doctor API history loading makes one history request per patient.
- Date validation and some frontend/backend edge cases can be strengthened.
- The application is not appropriate for real patient data or clinical use.

## Screenshots

### Registration

![CareLoop registration](screenshots/registration.png)

### Login

![CareLoop login](screenshots/login.png)

### Patient Dashboard

![CareLoop patient dashboard](screenshots/patient.png)

### Check-In History and Trends

![CareLoop check-in history and trends](screenshots/check-in.png)

### Doctor Directory

![CareLoop doctor directory](screenshots/doctor.png)

### Flagged Records

![CareLoop flagged records](screenshots/flagged.png)

## Future Improvements

- Require admin approval or controlled provisioning before creating doctor accounts.
- Restrict doctor access with doctor-patient assignments and organizational roles.
- Replace `localStorage` JWT storage with a more secure cookie-based approach after HTTPS and CSRF design.
- Add automated frontend unit and browser tests.
- Add live API integration tests using a separate test database.
- Add stronger date, symptom, and notes validation.
- Add pagination and a server aggregate endpoint for patient summaries.
- Add caching or batched history loading for larger directories.
- Resolve current frontend lint and bundle-size warnings.
- Add audit logging and account lifecycle controls.
- Add deployment configuration with clearly managed secrets and environment-specific CORS policy.
- Improve doctor history search and trend filtering.

## License and Use

This project is a demonstration repository for software assessment purposes. It must not be used with real patient data or as a clinical decision-support system.
## Project Credits
repository owner: Riya Jawale
- AI-assisted development: ChatGPT, Claude and CodeZero