# 🚀 Saarthi AI

> **An AI-Powered Career Guidance Platform**

## 📖 Overview

Choosing the right career is one of the most important decisions in a student's life, yet many students make this decision with limited guidance, incomplete information, or generic advice. Saarthi AI is designed to address this challenge by acting as an intelligent digital career mentor that provides personalized career guidance based on a student's interests, skills, abilities, and knowledge.

Unlike traditional career counseling methods, Saarthi AI leverages structured assessments and artificial intelligence to help students understand their strengths, discover suitable career opportunities, and receive actionable guidance for achieving their career goals.

---

## 🛑 Problem Statement

Millions of students struggle to choose the right career because they often:

* Lack access to affordable and personalized career guidance.
* Have limited awareness of emerging career opportunities.
* Do not understand the skills required for different professions.
* Receive generic recommendations that do not reflect their individual strengths.
* Have no clear learning path to prepare for their desired career.

As a result, many students invest significant time and effort learning skills that may not align with their long-term career aspirations.

---

## 🎯 Project Goal

The primary goal of Saarthi AI is to help students make informed career decisions through intelligent, personalized, and data-driven guidance.

The platform aims to:

* Assess a student's interests, skills, abilities, and knowledge.
* Recommend careers that best match their profile.
* Explain why each career is recommended.
* Identify the skills required for the selected career.
* Generate personalized learning roadmaps to help students achieve their career goals.
* Continuously support students throughout their learning journey.

Ultimately, Saarthi AI aims to bridge the gap between education, skill development, and employability.

---

## ✨ Key Features

* 🧠 AI-powered career recommendations
* 🌐 Multilingual support (English, Hindi, Kannada)
* 📊 66-question psychometric assessment
* 🎯 Personalized Top 5 career recommendations
* 📚 Powered by real-world O*NET occupational data
* ⚡ Fast and responsive React frontend
* 🔒 Secure backend powered by FastAPI and PostgreSQL
* 📈 Scalable architecture with API versioning

---

## 🔄 Project Workflow

The overall workflow of Saarthi AI is designed to provide end-to-end career guidance.

```text
                    Student
                        │
                        ▼
              User Registration/Login
                        │
                        ▼
             Career Assessment (66 Questions)
                        │
                        ▼
          Assessment Scoring & Feature Extraction
                        │
                        ▼
            AI Recommendation Engine Analysis
                        │
                        ▼
         Career Ranking & Personalized Suggestions
                        │
                        ▼
             Career Details & Career Insights
                        │
                        ▼
               Skill Gap Identification
                        │
                        ▼
          Personalized Learning Roadmap
                        │
                        ▼
             Progress Tracking Dashboard
                        │
                        ▼
            Career Readiness & Continuous Growth
```

### Workflow Explanation

1. **Career Assessment**
   * Students answer a structured assessment covering interests, skills, abilities, and knowledge.
2. **Assessment Processing**
   * Responses are converted into standardized feature scores representing the student's overall career profile.
3. **AI Recommendation Engine**
   * The recommendation engine analyzes the assessment profile and predicts careers that best align with the student's strengths and interests.
4. **Career Insights**
   * Students receive detailed information about recommended careers, including required skills, growth opportunities, certifications, and career outlook.
5. **Skill Gap Analysis**
   * The system compares the student's current abilities with industry expectations and identifies missing skills.
6. **Learning Roadmap**
   * Based on the identified gaps, Saarthi AI generates a personalized roadmap containing learning milestones, recommended projects, certifications, and educational resources.
7. **Progress Tracking**
   * Students can monitor completed milestones, revisit recommendations, and continuously improve their career readiness.

---

## 🏗️ System Architecture

### Frontend

Built using React 18 and Vite for a fast and modern user experience.

#### Features

* Dynamic career assessment engine
* Real-time score aggregation
* Responsive UI using Tailwind CSS
* Client-side routing with React Router
* Internationalization (i18n)

**Tech Stack**

* React 18
* Vite
* Tailwind CSS
* React Router DOM
* i18next

---

### Backend

Built using FastAPI to provide high-performance REST APIs.

#### Features

* Asynchronous request handling
* PostgreSQL integration
* SQLAlchemy ORM
* Alembic migrations
* Versioned API architecture

**Tech Stack**

* FastAPI
* Python 3.10+
* PostgreSQL
* SQLAlchemy
* Alembic

---

## 🧠 Machine Learning Engine

### Why V2?

Early versions attempted to map a small set of features directly to hundreds of occupations, resulting in poor accuracy.

To improve recommendation quality, Saarthi AI was redesigned using a two-stage prediction architecture.

---

### Dataset

The recommendation engine is trained using occupational datasets from O*NET, including:

* Abilities
* Knowledge Areas
* Essential Skills
* Career Interest Types

These datasets are processed and normalized into 30 meaningful career-related features covering:

* Interests
* Skills
* Abilities
* Knowledge Domains

The final training dataset contains over 9,000 generated career profiles mapped to 894 occupations.

---

### Stage 1: Career Domain Prediction

A Random Forest Classifier predicts the most relevant career domains from 23 major O*NET occupational groups.

Examples include:

* Computer & Mathematical
* Architecture & Engineering
* Healthcare
* Education
* Business & Finance

#### Model Performance

* Accuracy: 97.24%
* Precision: 0.97
* Recall: 0.97

---

### Stage 2: Career Recommendation

Once the top career domains are identified, Saarthi AI performs similarity matching using Cosine Similarity.

The user's profile is compared against official O*NET occupational vectors to identify careers with the closest alignment.

This approach produces highly personalized and mathematically robust career recommendations.

---

## 🔄 CI/CD Pipeline

Saarthi AI uses an enterprise-grade GitHub Actions pipeline to enforce code quality, run automated tests, scan for vulnerabilities, and manage deployments.

### Workflows
1. **Backend CI** (`backend-ci.yml`): Runs on pushes/PRs to `main`. Formats code with Black, checks imports with isort, lints with flake8, type-checks with mypy, and runs Pytest with coverage.
2. **Frontend CI** (`frontend-ci.yml`): Runs on pushes/PRs to `main`. Checks code with ESLint, runs Vitest, and builds the production bundle.
3. **Integration Tests** (`integration.yml`): Runs on pushes/PRs to `main`. Spins up a PostgreSQL service container, runs Alembic migrations, starts the FastAPI server, and executes API-level integration tests.
4. **Security Scans** (`security.yml`): Runs on pushes/PRs and weekly. Uses Bandit for SAST, pip-audit and npm audit for dependencies, and Gitleaks for secrets detection.
5. **Deployment** (`deploy.yml`): Triggered only when all CI workflows pass on the `main` branch. Deploys the backend to Render (via deploy hook) and the frontend to Vercel (via CLI).

### Required GitHub Secrets
To fully enable the CI/CD pipeline, the following secrets must be added to the repository:
- `RENDER_DEPLOY_HOOK`: The webhook URL for deploying to Render.
- `VERCEL_TOKEN`: API token for Vercel deployment.
- `VERCEL_ORG_ID`: Vercel Organization ID.
- `VERCEL_PROJECT_ID`: Vercel Project ID.

---

## 🛠️ Local Development Setup

### Prerequisites

* Node.js 18+
* Python 3.10+
* PostgreSQL

---

### Backend Setup

```bash
# Activate virtual environment
.venv\Scripts\activate

# Install dependencies
cd backend
pip install -r requirements.txt

# Start FastAPI server
python -m uvicorn main:app --reload
```

Backend runs at:

```text
http://localhost:8000
```

---

### Frontend Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

---

## 📊 Project Impact

* 894 Occupations Covered
* 23 Career Domains
* 30 Career Features
* 9,000+ Training Profiles
* 97.24% Domain Classification Accuracy
* Multilingual Career Guidance

---

## 🔮 Future Enhancements

Saarthi AI is designed to evolve into a complete AI-powered career development ecosystem. Planned enhancements include:

* 🤖 **Advanced AI Recommendation Engine** using machine learning models for more accurate and explainable recommendations.
* 📄 **Resume Analyzer** to extract skills, evaluate resumes, and provide improvement suggestions.
* 💬 **AI Career Assistant** for real-time conversational career guidance.
* 🎯 **Advanced Skill Gap Analysis** with industry-specific competency mapping.
* 🛣 **Dynamic Learning Roadmaps** that adapt based on user progress.
* 💼 **Internship Recommendation System** based on skills and career interests.
* 🎓 **College & Scholarship Recommendation System** for higher education planning.
* 📈 **Career Progress Dashboard** with analytics and achievement tracking.
* 📚 **Learning Resource Integration** from platforms like Coursera, Udemy, edX, YouTube, and freeCodeCamp.
* 📊 **Predictive Career Analytics** that recommend future-ready career opportunities based on market trends and industry demand.
* 🏆 **Gamification Features** including badges, milestones, learning streaks, and career challenges to improve student engagement.

---

## 👁️ Vision

Saarthi AI is more than a career recommendation platform.

Our vision is to build an intelligent AI-powered student guidance ecosystem that empowers learners to discover their potential, understand industry requirements, develop relevant skills, and confidently pursue successful careers through personalized, data-driven guidance.

---

## 📜 License

This project is licensed under the MIT License.

See the LICENSE file for more information.
