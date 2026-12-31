# LidShare

> **Share your world.**

LidShare is a social platform under active development, designed around multiple forms of digital content — from temporary updates and short-form videos to long-form content.

The project is being developed with a focus on **backend engineering, scalable architecture, machine learning, and practical software development**.

> 🚧 **Project Status: Early Development**

---

## Overview

Modern social platforms primarily focus on entertainment and rapid content consumption. LidShare is being designed with a broader long-term vision: provide users with different ways to share, discover, and consume content while eventually supporting both entertainment and learning.

The initial development focuses on building the core social platform. A dedicated **Productivity Mode** is planned for a future stage of development.

---

## Core Content Formats

### Shares

Temporary content designed to remain available for **24 hours**.

### Lids

Short-form video content intended for quick discovery and interaction.

### Long Lids

Long-form video and story content designed for extended viewing, including a dedicated fullscreen viewing experience.

---

## Future: Productivity Mode

**Productivity Mode is planned for a future version of LidShare and is not part of the current release.**

The planned concept is to provide a dedicated environment focused on learning and productive content rather than conventional entertainment-focused consumption.

Potential future functionality may include:

* Educational video content
* Text-based learning resources
* Technology and programming courses
* Data Science and Machine Learning learning resources
* Text-based doubt clearing
* Learning-focused content discovery
* Future AI-assisted educational features

The exact implementation and feature set will be determined during future development.

---

## Planned Platform Features

* User accounts and profiles
* Authentication and authorization
* Personalized content feeds
* Content sharing and interactions
* Shares
* Lids
* Long Lids
* Messaging
* Content discovery
* Search
* Media uploads
* Notifications
* Recommendation systems
* Future Productivity Mode
* Future machine-learning features
* Future AI-powered functionality

Features listed as future or planned are **not currently implemented**.

---

# Technology

## Frontend

The current prototype is built using:

* HTML
* CSS
* JavaScript

The frontend is **AI-assisted**, with AI development tools being used to accelerate prototyping and interface development.

AI assistance is used as a development aid rather than a replacement for engineering decisions. The frontend is reviewed, modified, and integrated as the project evolves.

### Frontend migration scaffold

A root-level Expo application is being introduced for Android and responsive web using React Native, TypeScript, Expo Router, TanStack Query, and Zod. The existing `frontend/` prototype and `branding/` source assets are retained as references; the Expo app uses its own copy of the app icon under `assets/branding/`.

The Expo app presents the product's three content formats across Home, Shares, Lids, and Long Lids, with a matching creation flow, search, profile, settings, notifications, and account screens. Home and Shares use prototype-backed data through typed service contracts and TanStack Query hooks; other feed surfaces use the local prototype fixtures. Authentication and media publishing are presentation-only until their services are connected. Start the development server with `npm start`, or use `npm run web` for the Expo web app and `npm run android` for Android.

Lids use a swipeable, autoplaying short-video player; Long Lids have a separate long-form watch page with standard playback controls and an up-next list. Both player demos use sample clips and local interactions only; they do not use Django or real user content.

Prototype-inspired feed fixtures are normalized into typed domain models and validated with Zod. Home Feed and Shares data are exposed through replaceable service contracts and TanStack Query hooks; mock likes and follows remain process-local, and Share expiry is calculated as 24 hours from creation.

Vercel publishes the Expo Web app as a demo using `npm run build:web`, with Expo Router paths falling back to the single-page app entry. The existing HTML dashboard in `frontend/` remains in the repository as a reference and can still be built manually with `npm run build:prototype`. The Expo demo uses mock data, local-only interactions, sample media, and no production authentication or backend. Vercel hosts the web app; native Android and iOS builds use EAS.

## Backend

The planned backend architecture is based on:

* **Python**
* **Django**
* **Django REST Framework**
* **PostgreSQL**
* RESTful APIs

The backend is intended to handle core application logic, authentication, authorization, data management, APIs, and other server-side responsibilities.

## Data Science & Machine Learning

Future development may incorporate:

* NumPy
* Pandas
* Scikit-learn
* Machine Learning
* Recommendation systems
* Content personalization
* AI-assisted features

Machine-learning functionality will be introduced progressively as the core platform develops.

---

# Architecture Direction

The current development direction separates the presentation layer from the backend.

```text
┌─────────────────────┐
│      Frontend       │
│   HTML / CSS / JS   │
└──────────┬──────────┘
           │
           │ HTTPS / API
           ▼
┌─────────────────────┐
│       Django        │
│   Backend / APIs    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│     PostgreSQL      │
│      Database       │
└─────────────────────┘

        Future
           │
           ▼
┌─────────────────────┐
│ Machine Learning /  │
│ Recommendation      │
│ Systems             │
└─────────────────────┘
```

The architecture may evolve as development progresses.

---

# Security

Security is treated as a backend responsibility as well as a full-system concern.

The frontend will **never be considered a trusted security boundary**.

Planned security practices include:

* Secure authentication
* Server-side authorization
* Input validation
* Secure API design
* Database access controls
* Secure media handling
* Rate limiting
* HTTPS
* Protection of sensitive credentials
* Production security configuration
* Security testing before public deployment

Sensitive information such as:

* API keys
* Database credentials
* Django secret keys
* Authentication secrets
* Cloud credentials

must never be committed to the repository.

---

# Project Structure

The repository structure is expected to evolve throughout development.

```text
LidShare/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── backend/
│   └── ...
│
├── docs/
│   └── ...
│
└── README.md
```

---

# Development Roadmap

## Phase 1 — Prototype

* [x] Initial UI concept
* [x] AI-assisted frontend prototype
* [ ] Refine frontend
* [ ] Establish backend architecture
* [ ] Connect frontend with backend

## Phase 2 — Backend Foundation

* [ ] Django project setup
* [ ] Database architecture
* [ ] REST API development
* [ ] Authentication
* [ ] Authorization
* [ ] User profiles
* [ ] Core data models

## Phase 3 — Core Social Platform

* [ ] Shares
* [ ] Lids
* [ ] Long Lids
* [ ] Feed
* [ ] Content interactions
* [ ] Messaging
* [ ] Search and discovery
* [ ] Media uploads

## Phase 4 — Security & Deployment

* [ ] API security review
* [ ] Authentication security review
* [ ] Media security
* [ ] HTTPS
* [ ] Production configuration
* [ ] Cloud deployment
* [ ] Monitoring
* [ ] Backups

## Phase 5 — Recommendation & Machine Learning

* [ ] Recommendation experiments
* [ ] Content personalization
* [ ] Data pipelines
* [ ] Machine-learning models
* [ ] Model evaluation
* [ ] ML-powered features

## Phase 6 — Productivity Mode

* [ ] Define Productivity Mode architecture
* [ ] Design learning-focused experience
* [ ] Educational content system
* [ ] Learning resources
* [ ] Doubt-clearing functionality
* [ ] Productivity-focused recommendations

> Productivity Mode will be introduced only after the core platform has reached a suitable level of development.

## Phase 7 — Mobile Platform

* [ ] Mobile application
* [ ] Android integration
* [ ] Testing
* [ ] Play Store preparation
* [ ] Public release

---

# Development Philosophy

LidShare is being developed as both a product and a practical engineering project.

The development process focuses on understanding the underlying technologies rather than simply producing a working interface.

Key areas of development include:

* Backend engineering
* API design
* Database architecture
* Authentication and authorization
* Software engineering
* Machine learning
* Data science
* Deployment
* System design
* Product development

AI-assisted development is used primarily to accelerate prototyping and development workflows while maintaining human review and technical ownership of the project.

---

# Team

## Dhanush S.

**Founder · Technical & Product Development**

Responsible for:

* Technical direction
* Backend development
* Product development
* Machine-learning development
* System architecture

## Abishek S.

**Co-Founder · Marketing**

Responsible primarily for:

* Marketing
* User outreach
* Promotion
* Growth initiatives

---

# Current Development Focus

The current technical learning and development path is:

```text
Python
   ↓
Django
   ↓
REST APIs
   ↓
Database Design
   ↓
Authentication
   ↓
Backend Architecture
   ↓
LidShare Core Platform
   ↓
Data Science
   ↓
Machine Learning
   ↓
Recommendation Systems
```

The frontend prototype will continue to evolve alongside the backend, while the primary technical focus remains **backend development and machine learning**.

---

# Development Status

| Component             | Status            |
| --------------------- | ----------------- |
| Product Concept       | 🟢 Defined        |
| UI Prototype          | 🟡 In Development |
| AI-Assisted Frontend  | 🟡 In Development |
| Django Backend        | 🔴 Planned        |
| Database              | 🔴 Planned        |
| Authentication        | 🔴 Planned        |
| Core Social Features  | 🔴 Planned        |
| Media Infrastructure  | 🔴 Planned        |
| Machine Learning      | 🔴 Future         |
| Productivity Mode     | 🔴 Future         |
| Mobile Application    | 🔴 Future         |
| Production Deployment | 🔴 Future         |
| Play Store Release    | 🔴 Future         |

---

# Repository Status

LidShare is currently a **private project under active development**.

The repository is primarily being used for development, experimentation, documentation, and version control.

Open-source licensing and contribution guidelines may be introduced at a later stage.

---

## License

No open-source license has currently been selected.

Until a license is added, the source code should be treated as **all rights reserved**.

---

> **LidShare — Share your world.**
