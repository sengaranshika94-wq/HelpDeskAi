HelpdeskAI — AI-Powered Multi-Tenant Customer Support Platform

Hackathon Edition | 2-Day Build | Teen titans✨

📖 Overview

HelpdeskAI is an AI-powered customer support platform designed for modern businesses. It allows any business,whether it's a clothing brand, SaaS startup, or clinic — to quickly set up a centralized support system where AI handles the majority of customer queries.

Instead of relying on scattered communication channels or expensive tools, HelpdeskAI provides a simple, affordable, and intelligent solution that combines automation with human support.

💡 The Problem It Solves :

Slow response times lead to lost customers
Messages are scattered across platforms (WhatsApp, Email, Instagram DMs)
No structured system — tickets often get missed
Hiring a dedicated support team is costly
Existing tools (like Zendesk) are expensive and complex (₹8,000–₹40,000/month)

🚀 Our Solution

HelpdeskAI solves these problems by:
Centralizing all customer conversations into one system
Using AI to instantly respond to common queries
Automatically routing complex issues to human agents
Providing a cost-effective and easy-to-use platform

🏗️ Project Structure

Hackathon_project/
├── Guides/
│   ├── AI-Support-Platform-Guide.md    # Complete build guide
│   ├── HelpdeskAI_new.pdf              # Project requirements
│   └── HelpdeskAI_new.pptx             # Presentation slides
└── Project/
    └── (Web application source code)

👥 User Roles

Role	Description

Customer	Accesses a chat widget on the business website, submits queries → AI attempts to resolve instantly. If needed, a human agent takes over.

Support Agent	Logs into the dashboard, manages assigned tickets, and uses AI-powered suggestions to respond efficiently.

Admin	Controls the entire system — manages agents, monitors tickets, views analytics, and configures AI behavior.

🛠️ Tech Stack
Frontend: React (Vite)
Backend: Node.js + Express
Database: MongoDB (Mongoose)
AI Integration: OpenAI GPT API
Authentication: JWT-based authentication

For detailed implementation, refer to Guides/AI-Support-Platform-Guide.md.

🚀 Getting Started
Prerequisites
Node.js (v18 or above)
MongoDB (Local or Atlas)
OpenAI API Key
⚙️ Setup Instructions
Clone the repository
Navigate to the project directory
Install dependencies

# Backend
cd server
npm install

# Frontend
cd client
npm install
Configure environment variables
Create .env files in both server and client
Add:
MongoDB URI
OpenAI API Key
JWT Secret
Run the application

# Start backend (port 5000)
npm run dev

# Start frontend (port 5173)
npm run dev

📋 Resources
File	Description
AI-Support-Platform-Guide.md	Step-by-step development guide
HelpdeskAI_new.pdf	Project requirements document
HelpdeskAI_new.pptx	Presentation slides

📅 Hackathon Timeline
Day 1 — Foundation
Person A: Backend setup (Express server, MongoDB connection, authentication)
Person B: Frontend setup (React app, routing, authentication UI)
Person C: Database design + initial UI planning (schemas, wireframes, user flow)
Day 2 — Core Features
Person A: AI integration (OpenAI API, smart response handling, ticket routing)
Person B: Core UI development (Dashboard, ticket system, chat interface)
Person C: Integration & testing (API integration, UI polish, debugging, final optimization)

✅ Requirements Checklist
 Multi-tenant architecture (business onboarding)
 Customer chat widget (no login required)
 Agent dashboard with ticket management
 Admin panel for team management
 AI-powered auto-replies (based on FAQs)
 Ticket classification & smart routing
 AI-assisted reply suggestions for agents
 Basic analytics and insights

✨ Vision
HelpdeskAI aims to make customer support smarter, faster, and more accessible for small and growing businesses by combining the power of AI with human collaboration.

Built for Hackathon with ❤️