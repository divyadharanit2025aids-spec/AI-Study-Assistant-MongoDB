# StudyNest — AI Study Assistant

A student-focused AI Study Assistant built around the assignment requirements: organise study notes, create quizzes, track scores, generate quizzes from uploaded material, and answer questions grounded in that material.

## Main features
- Upload text-based PDF, TXT or Markdown study material (maximum 10 MB).
- Create and organise revision notes from the uploaded document. Notes are saved in browser local storage.
- Generate multiple-choice quizzes using the uploaded material as the source.
- Ask questions; the assistant is instructed to answer only from the uploaded content and say when information is absent.
- Submit quizzes and track completed attempts, average score and best score.
- Responsive React interface.

## Tech stack
React + Vite, Node.js + Express, PDF parsing, optional OpenAI-compatible AI API, Jest + Supertest, GitHub Actions, Render.

## Run locally
Requires Node.js 18+.

Backend terminal:
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
Frontend terminal:
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```
Open the Vite localhost URL shown in the terminal.

## AI configuration
The app runs in demo mode without an API key. For full AI-generated grounded answers, notes and quizzes, add an OpenAI-compatible key to `backend/.env` (never put it in the frontend):
```env
AI_API_KEY=your_key_here
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=llama-3.3-70b-versatile
```
Demo mode extracts matching source passages and uses document sentences for practice questions; it is not a substitute for live generative AI.

## Tests
```bash
cd backend
npm test
```

## GitHub and CI/CD
Create a GitHub repository named `AI-Study-Assistant`, then from the project root run `git init`, `git add .`, `git commit -m "Initial AI Study Assistant"`, add your GitHub remote and `git push -u origin main`. GitHub Actions runs backend tests on pushes and pull requests.

## Render
Push to GitHub, then create a Render Blueprint using `render.yaml`. It provisions the backend web service and frontend static site. After the first deployment, update the frontend `VITE_API_URL` to the actual backend service URL and redeploy. Configure AI environment variables on the backend if live AI is required.

## Architecture
Student → React frontend → Express API → uploaded PDF/TXT/MD text extraction → grounded AI service (optional). GitHub Actions runs automated tests; Render hosts frontend and backend.

## Important limitations
PDF upload supports text-based PDFs, not scanned image-only PDFs. Notes and score history currently use browser local storage, so they are local to that browser/device. Add authentication and a persistent database before production use.
