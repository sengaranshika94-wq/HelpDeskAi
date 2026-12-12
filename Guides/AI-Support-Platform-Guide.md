# 🚀 HelpdeskAI — Complete Build Guide
### AI-Powered Multi-Tenant Customer Support Platform
**Hackathon Edition | 2-Day Build | 2-Person Team**

---

> **Who is this for?** This guide assumes you know basic JavaScript and have heard of React and Node.js — but you do NOT need to be an expert. Every confusing term is explained the first time it appears. Follow this step by step, in order, and you will have a working, deployed product.

---

## 📋 Table of Contents

1. [What Are We Building?](#1-what-are-we-building)
2. [Glossary — Terms Explained Simply](#2-glossary--terms-explained-simply)
3. [Tech Stack — What & Why](#3-tech-stack--what--why)
4. [System Architecture — How It All Connects](#4-system-architecture--how-it-all-connects)
5. [Before You Write Any Code — Setup](#5-before-you-write-any-code--setup)
6. [Project Folder Structure](#6-project-folder-structure)
7. [Database Design — Where Data Lives](#7-database-design--where-data-lives)
8. [Day 1 — Person A: Backend Foundation](#8-day-1--person-a-backend-foundation)
9. [Day 1 — Person B: Frontend Foundation](#9-day-1--person-b-frontend-foundation)
10. [Day 2 — Person A: AI + Advanced Backend](#10-day-2--person-a-ai--advanced-backend)
11. [Day 2 — Person B: Core UI Pages](#11-day-2--person-b-core-ui-pages)
12. [AI Integration Deep Dive](#12-ai-integration-deep-dive)
13. [Connecting Frontend to Backend](#13-connecting-frontend-to-backend)
14. [Deployment — Going Live](#14-deployment--going-live)
15. [Demo Script — Win the Room](#15-demo-script--win-the-room)
16. [Requirements Checklist](#16-requirements-checklist)
17. [Common Errors & Fixes](#17-common-errors--fixes)
18. [Quick Command Reference](#18-quick-command-reference)

---

## 1. What Are We Building?

### The Product: HelpdeskAI

A platform where **any business** (a clothing store, a SaaS startup, a clinic) can sign up, add their support team, and start handling customer problems — with AI doing most of the heavy lifting.

### The Real Problem It Solves

Small businesses lose customers every single day because:
- They reply too slowly (customer already left and bought from competitor)
- Their support messages are scattered across WhatsApp, Email, Instagram DMs — no single place
- They have zero system — tickets fall through the cracks
- Hiring a dedicated support team is too expensive
- Tools like Zendesk cost ₹8,000–₹40,000/month and are too complex

**HelpdeskAI fixes this** — free to start, AI-powered from day one.

### What Users See

```
┌─────────────────────────────────────────────────────┐
│  CUSTOMER (no login needed)                         │
│  Opens chat bubble on any business website          │
│  Types their problem → AI tries to answer           │
│  If AI can't → a human agent takes over             │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  SUPPORT AGENT (logs in)                            │
│  Sees all tickets assigned to them                  │
│  Opens ticket → reads customer's message            │
│  Clicks "AI Suggest Reply" → reviews → sends        │
│  Marks ticket resolved                              │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│  ADMIN (logs in with more power)                    │
│  Sees ALL tickets from ALL agents                   │
│  Adds/removes agents from the team                  │
│  Sees stats: how many tickets, avg response time    │
│  Turns AI features on/off                           │
└─────────────────────────────────────────────────────┘
```

### The Full Ticket Flow

```
Customer types message
        │
        ▼
AI checks company FAQ list
        │
  ┌─────┴─────┐
  │           │
Matches?    No match
  │           │
  ▼           ▼
AI auto-   Create Ticket in database
replies      │
instantly    ▼
           AI classifies ticket:
           Billing / Shipping / Technical /
           Complaint / General
             │
             ▼
           Auto-route to right agent
             │
             ▼
           Agent opens ticket
             │
             ▼
           Agent clicks "Suggest Reply"
             │
             ▼
           AI reads full conversation,
           writes a professional reply
             │
             ▼
           Agent reviews → edits → sends
             │
             ▼
           Ticket marked Resolved ✓
```

---

## 2. Glossary — Terms Explained Simply

Read this section before anything else. These words will appear constantly.

| Term | What It Actually Means |
|------|----------------------|
| **API** | A way for two programs to talk to each other. Like a waiter — you tell the waiter what you want (request), waiter goes to the kitchen (server), brings back food (response). |
| **Endpoint** | A specific URL your backend listens to. Like `/api/login` — when someone sends a request here, something specific happens. |
| **JWT (JSON Web Token)** | A digital ID card. When you log in, the server gives you this card. You show this card on every future request to prove who you are. It expires after a set time. |
| **bcrypt** | A tool that scrambles passwords so even if your database is hacked, nobody can read the real passwords. A one-way transformation. |
| **Middleware** | Code that runs *between* a request arriving and your code handling it. Like a security guard checking your ID before letting you into a building. |
| **Schema** | A blueprint/template that defines what data should look like. Like a form that says "Name must be text, Age must be a number." |
| **Multi-tenant** | One platform, many customers (tenants). Like an apartment building — one building, many families, each sees only their own apartment. Your app serves many businesses but each only sees their own data. |
| **companyId** | A unique ID stamped on every piece of data. When Company A logs in, you only show them data where companyId matches theirs. This is how multi-tenancy works. |
| **State** | Data that your UI needs to remember and display. Like "is the user logged in?" or "which ticket is currently open?" |
| **Zustand** | A simple tool to manage state in React. Think of it as a shared memory box that any component in your app can read from or write to. |
| **React Query** | A tool that handles fetching data from your backend. It remembers (caches) the result so you don't fetch the same thing 10 times in a row. |
| **CORS** | A browser security rule that blocks your frontend from talking to a backend on a different address. You configure your backend to explicitly allow your frontend's address. |
| **Environment Variables (.env)** | A file where you keep secret keys (like API keys, database passwords) separate from your actual code. Never commit this file to GitHub. |
| **Mongoose** | A tool that makes working with MongoDB easier. You define what your data should look like (schema) and it handles saving/fetching it. |
| **Role-based access** | Different users can do different things. Agent = handle tickets. Admin = manage agents + see everything. |
| **Socket.io** | A tool for real-time communication. Instead of refreshing the page to see new messages, messages appear instantly (like WhatsApp). |
| **Vite** | A tool that runs your React app during development. Much faster than older tools. |
| **Tailwind CSS** | A way to style HTML without writing separate CSS files. You add class names like `text-blue-500` or `p-4` directly on your HTML elements. |
| **Token** | In AI context: a chunk of text (roughly 1 word = 1 token). AI APIs charge per token. More text in your prompt = more tokens = more cost. |

---

## 3. Tech Stack — What & Why

### Frontend (What Users See in Their Browser)

| Technology | What It Does | Why We Chose It |
|------------|-------------|----------------|
| **React** | Builds the interactive UI | Industry standard, component-based, huge community |
| **Vite** | Runs React during development | Starts in under 1 second, very fast |
| **Tailwind CSS** | Styles the UI | Write styles directly in HTML, no separate files, builds fast |
| **Zustand** | Manages global app state | Simpler than Redux, 5x less code, still powerful |
| **React Query (TanStack)** | Fetches and caches backend data | Auto-caching, auto-refetch, handles loading/error states |
| **React Router** | Navigates between pages | Standard routing library for React |
| **Axios** | Makes HTTP requests to backend | Cleaner than fetch(), easy to add auth headers globally |

### Backend (The Server, Runs on a Computer in the Cloud)

| Technology | What It Does | Why We Chose It |
|------------|-------------|----------------|
| **Node.js** | Runs JavaScript on the server | Same language as frontend — one language to learn |
| **Express.js** | Creates API endpoints | Minimal, fast, industry standard |
| **MongoDB** | Stores data (database) | Stores data as JSON objects — perfect for JavaScript apps |
| **Mongoose** | Makes MongoDB easy to use | Define schemas, validate data, query easily |
| **JWT** | Handles authentication | Stateless (no sessions to manage), secure, widely used |
| **bcryptjs** | Encrypts passwords | Industry standard, prevents password theft |
| **helmet** | Adds security headers | One line of code, protects against 14 common attacks |
| **express-rate-limit** | Prevents spam/attacks | Limits how many requests one IP can make |
| **dotenv** | Loads .env secret variables | Keeps secrets out of your code |

### AI

| Technology | What It Does |
|------------|-------------|
| **Anthropic Claude API** | Classifies tickets, suggests replies, answers FAQs |

*We use Claude because it has generous free credits, excellent writing quality, and the API is simple to use.*

### Deployment (Making It Live on the Internet)

| Service | What It Hosts | Cost |
|---------|--------------|------|
| **Vercel** | React Frontend | Free forever for hobby projects |
| **Railway** | Node.js Backend | Free tier ($5 credit/month) |
| **MongoDB Atlas** | Database | Free tier (512MB, more than enough) |

---

## 4. System Architecture — How It All Connects

```
┌──────────────────────────────────────────────────────────────────┐
│                    BROWSER (User's Computer)                      │
│                                                                    │
│   React App (Vite)                                                 │
│   ┌──────────────┐  ┌──────────────┐  ┌─────────────────────┐   │
│   │  Agent View  │  │  Admin Panel │  │  Chat Widget (embed) │   │
│   │  - Ticket    │  │  - User Mgmt │  │  - Customer types    │   │
│   │    list      │  │  - Analytics │  │    message           │   │
│   │  - Chat view │  │  - AI toggle │  │  - No login needed   │   │
│   └──────┬───────┘  └──────┬───────┘  └──────────┬──────────┘   │
│          │                 │                       │               │
└──────────┼─────────────────┼───────────────────────┼─────────────┘
           │   HTTP Requests (JSON data)              │
           │   Authorization: Bearer <JWT token>      │
           ▼                                          ▼
┌──────────────────────────────────────────────────────────────────┐
│                  BACKEND SERVER (Railway Cloud)                    │
│                  Node.js + Express.js                              │
│                                                                    │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                    Middleware Layer                           │ │
│  │  helmet (security) → rate-limit → CORS → JWT verify → route │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                    │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ ┌────────┐  │
│  │  /auth   │ │ /tickets │ │/messages │ │ /users │ │  /ai   │  │
│  │ login    │ │ CRUD ops │ │ CRUD ops │ │ manage │ │suggest │  │
│  │ signup   │ │ filter   │ │ real-time│ │ roles  │ │classify│  │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ └───┬────┘  │
│                                                           │        │
└───────────────────────────────────────────────────────────┼───────┘
           │                                                │
           ▼                                                ▼
┌──────────────────────────┐              ┌─────────────────────────┐
│  MongoDB Atlas (Cloud DB) │              │  Claude API (Anthropic)  │
│                           │              │                          │
│  companies collection     │              │  - classify-ticket       │
│  users collection         │              │  - suggest-reply         │
│  tickets collection       │              │  - faq-answer            │
│  messages collection      │              │                          │
└──────────────────────────┘              └─────────────────────────┘
```

### The Golden Rule: companyId Everywhere

Every piece of data in your database has a `companyId` field. Every database query filters by this field. This is the single most important thing in your entire backend.

```
Company A logs in → their JWT contains companyId: "AAA"
They fetch tickets → your code runs: Ticket.find({ companyId: "AAA" })
They NEVER see Company B's tickets

Company B logs in → their JWT contains companyId: "BBB"
They fetch tickets → your code runs: Ticket.find({ companyId: "BBB" })
```

**Never trust `companyId` sent from the browser.** Always use the one stored in the JWT token (set when user logs in).

---

## 5. Before You Write Any Code — Setup

### Install These Tools (One Time Only)

**Step 1: Node.js**
- Go to [nodejs.org](https://nodejs.org) → Download LTS version
- After install, open terminal/command prompt and type: `node --version`
- You should see something like `v20.x.x` — that means it worked

**Step 2: VS Code (Code Editor)**
- Go to [code.visualstudio.com](https://code.visualstudio.com) → Download for your OS
- Install these VS Code extensions (press Ctrl+Shift+X to open extensions):
  - **ES7+ React/Redux/React-Native snippets** — shortcuts for React code
  - **Prettier** — auto-formats your code
  - **Thunder Client** — test your API without Postman (optional but useful)

**Step 3: Git**
- Go to [git-scm.com](https://git-scm.com) → Download and install
- After install: `git --version` in terminal should show a version number

**Step 4: Create accounts (all free)**
- [github.com](https://github.com) — stores your code
- [mongodb.com/atlas](https://mongodb.com/atlas) — your database
- [railway.app](https://railway.app) — hosts your backend
- [vercel.com](https://vercel.com) — hosts your frontend
- [console.anthropic.com](https://console.anthropic.com) — AI API key

### Get Your API Keys Before Coding

**MongoDB Atlas:**
1. Log in → Create a free cluster (M0 Sandbox, any region)
2. Click **Connect** → **Drivers** → Copy the connection string
3. It looks like: `mongodb+srv://username:password@cluster.mongodb.net/helpdesk`
4. Go to **Network Access** → Add IP Address → Allow access from anywhere (`0.0.0.0/0`)

**Anthropic (Claude):**
1. Log in → Go to API Keys → Create new key
2. Copy it — it looks like: `sk-ant-api03-...`
3. You get free credits when you sign up

---

## 6. Project Folder Structure

Create this exact structure. We'll fill each file step by step.

```
helpdesk-ai/
│
├── server/                          ← Everything backend
│   ├── server.js                    ← Main entry point (run this to start server)
│   ├── .env                         ← Secret keys (NEVER commit to GitHub)
│   ├── .gitignore
│   ├── package.json
│   │
│   ├── config/
│   │   └── db.js                    ← Connects to MongoDB
│   │
│   ├── middleware/
│   │   ├── auth.js                  ← Checks JWT token on every protected request
│   │   └── roleCheck.js             ← Checks if user is admin or agent
│   │
│   ├── models/                      ← Data blueprints (what goes in the database)
│   │   ├── Company.js
│   │   ├── User.js
│   │   ├── Ticket.js
│   │   └── Message.js
│   │
│   └── routes/                      ← API endpoints (what URLs the server listens to)
│       ├── auth.js                  ← /api/auth/signup, /api/auth/login
│       ├── tickets.js               ← /api/tickets (create, read, update, delete)
│       ├── messages.js              ← /api/messages (send, fetch messages)
│       ├── users.js                 ← /api/users (admin: manage team)
│       └── ai.js                    ← /api/ai (suggest reply, classify, FAQ)
│
└── client/                          ← Everything frontend (React)
    ├── index.html
    ├── .env
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    │
    └── src/
        ├── main.jsx                 ← Entry point, wraps app in providers
        ├── App.jsx                  ← Routes setup
        │
        ├── api/
        │   └── axios.js             ← Configured HTTP client (auto-adds auth token)
        │
        ├── store/
        │   └── authStore.js         ← Zustand: stores logged-in user info
        │
        ├── pages/
        │   ├── Login.jsx
        │   ├── Signup.jsx
        │   ├── Dashboard.jsx        ← Layout with sidebar
        │   ├── Tickets.jsx          ← Ticket list with filters
        │   ├── TicketDetail.jsx     ← Chat view + AI suggest button
        │   ├── AdminPanel.jsx       ← Manage team, see stats
        │   └── CustomerChat.jsx     ← The embeddable chat widget
        │
        └── components/
            ├── PrivateRoute.jsx     ← Redirects to login if not logged in
            ├── Sidebar.jsx
            ├── TicketCard.jsx
            ├── StatusBadge.jsx
            └── LoadingSpinner.jsx
```

---

## 7. Database Design — Where Data Lives

MongoDB stores data in **collections** (like tables in Excel). Each item in a collection is a **document** (like a row). Documents look like JavaScript objects.

### Collection 1: `companies`
*One document per business that signs up.*

```javascript
{
  _id: "64abc123...",           // Auto-generated unique ID by MongoDB
  name: "Zara Store Jaipur",   // Business name
  email: "owner@zara.com",     // Owner's email
  plan: "free",                // "free" or "pro" (for future billing)
  settings: {
    aiEnabled: true,           // Can toggle AI on/off
    faqList: [                 // FAQs the admin uploads
      {
        question: "What are your store hours?",
        answer: "We are open Mon-Sat, 10am to 9pm."
      }
    ]
  },
  createdAt: "2024-01-15T..."
}
```

### Collection 2: `users`
*One document per person who logs in (agents and admins).*

```javascript
{
  _id: "64def456...",
  companyId: "64abc123...",    // ← CRITICAL: links this user to their company
  name: "Priya Sharma",
  email: "priya@zara.com",
  password: "$2b$12$hashed...", // ← NEVER the real password, always bcrypt hashed
  role: "agent",               // "admin" or "agent"
  isActive: true,              // Admin can deactivate without deleting
  createdAt: "2024-01-16T..."
}
```

### Collection 3: `tickets`
*One document per customer issue.*

```javascript
{
  _id: "64ghi789...",
  companyId: "64abc123...",    // ← Which company this ticket belongs to
  customerName: "Rahul Verma",
  customerEmail: "rahul@gmail.com",
  subject: "My order hasn't arrived",
  category: "Shipping",        // AI sets this automatically
  priority: "high",            // AI sets this automatically
  status: "open",              // "open" | "in-progress" | "resolved" | "closed"
  assignedTo: "64def456...",   // User ID of the agent handling this
  createdAt: "2024-01-17T...",
  updatedAt: "2024-01-17T..."
}
```

### Collection 4: `messages`
*One document per message in a ticket conversation.*

```javascript
{
  _id: "64jkl012...",
  ticketId: "64ghi789...",     // Which ticket this message belongs to
  companyId: "64abc123...",    // Multi-tenant safety
  sender: "customer",          // "customer" | "agent" | "ai"
  senderName: "Rahul Verma",
  content: "My order hasn't arrived and it's been 5 days.",
  isAiSuggestion: false,       // Was this reply drafted by AI?
  createdAt: "2024-01-17T..."
}
```

---

## 8. Day 1 — Person A: Backend Foundation

> **Goal by end of Day 1:** Server runs, auth (signup/login) works, ticket endpoints work, tested in browser/Thunder Client.

### Step A1: Create and Initialize the Backend

Open your terminal (Command Prompt on Windows, Terminal on Mac/Linux):

```bash
# Create the main project folder
mkdir helpdesk-ai
cd helpdesk-ai

# Create the server folder
mkdir server
cd server

# Initialize a Node.js project (creates package.json)
npm init -y
```

> **What is `npm init -y`?** npm is Node's package manager. `init` creates a `package.json` file that tracks your project info and what packages you're using. `-y` says "yes to all defaults."

Now install all the packages you need:

```bash
npm install express mongoose dotenv bcryptjs jsonwebtoken cors helmet express-rate-limit

npm install --save-dev nodemon
```

> **What is `--save-dev`?** Nodemon is only needed during development (it auto-restarts the server when you save files). `--save-dev` marks it as a dev-only dependency.

Open `server/package.json` and update the `scripts` section to look like this:

```json
{
  "scripts": {
    "dev": "nodemon server.js",
    "start": "node server.js"
  },
  "type": "module"
}
```

> **What is `"type": "module"`?** This lets you use modern JavaScript `import/export` syntax instead of the older `require()` syntax. Cleaner code.

### Step A2: Create the `.env` File

Create a file named `.env` inside the `server` folder:

```
PORT=5000
MONGO_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@cluster.mongodb.net/helpdesk
JWT_SECRET=make_this_very_long_and_random_like_this_abc123xyz789qwerty456
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
CLIENT_URL=http://localhost:5173
```

> **Replace** the MongoDB URI and Anthropic key with your real ones.

Create a `.gitignore` file in the `server` folder:

```
node_modules
.env
```

> **Why?** If you accidentally push your `.env` to GitHub, your secret keys become public. Anyone can use your paid API key. The `.gitignore` tells Git to ignore these files.

### Step A3: Connect to MongoDB

Create `server/config/db.js`:

```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1); // Stop the server — no point running without a database
  }
};

export default connectDB;
```

### Step A4: Create the Main Server File

Create `server/server.js`:

```javascript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Import route files (we'll create these next)
import authRoutes from './routes/auth.js';
import ticketRoutes from './routes/tickets.js';
import messageRoutes from './routes/messages.js';
import userRoutes from './routes/users.js';
import aiRoutes from './routes/ai.js';

// Load .env variables into process.env
dotenv.config();

// Connect to database
connectDB();

const app = express();

// ── Security Middleware ──────────────────────────────────────────
// helmet adds 14 security headers automatically (prevents common attacks)
app.use(helmet());

// cors tells browsers: "yes, the React app at this URL is allowed to talk to me"
app.use(cors({ origin: process.env.CLIENT_URL }));

// Parse incoming JSON data (without this, req.body is undefined)
app.use(express.json());

// Rate limiter: max 100 requests per 15 minutes per IP address
// Prevents someone from bombarding your server
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: 'Too many requests, please try again later.'
});
app.use(limiter);

// ── Routes ──────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);

// Health check — visit http://localhost:5000/health to see if server is running
app.get('/health', (req, res) => {
  res.json({ status: 'HelpdeskAI server is running ✅' });
});

// ── Start Server ─────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
```

### Step A5: Create the Database Models

**`server/models/Company.js`**

```javascript
import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,  // This field MUST exist
    trim: true       // Remove leading/trailing spaces
  },
  email: {
    type: String,
    required: true,
    unique: true,    // No two companies can have the same email
    lowercase: true
  },
  plan: {
    type: String,
    enum: ['free', 'pro'],  // Only these two values are valid
    default: 'free'
  },
  settings: {
    aiEnabled: { type: Boolean, default: true },
    faqList: [{
      question: String,
      answer: String
    }]
  }
}, { timestamps: true }); // timestamps: true auto-adds createdAt and updatedAt

export default mongoose.model('Company', companySchema);
```

**`server/models/User.js`**

```javascript
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,  // This is a reference to a Company document
    ref: 'Company',
    required: true
  },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: {
    type: String,
    enum: ['admin', 'agent'],
    default: 'agent'
  },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

export default mongoose.model('User', userSchema);
```

**`server/models/Ticket.js`**

```javascript
import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  customerName: { type: String, required: true },
  customerEmail: { type: String },
  subject: { type: String, required: true },
  category: {
    type: String,
    enum: ['Billing', 'Shipping', 'Technical', 'Complaint', 'General'],
    default: 'General'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'resolved', 'closed'],
    default: 'open'
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

export default mongoose.model('Ticket', ticketSchema);
```

**`server/models/Message.js`**

```javascript
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  ticketId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket',
    required: true
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  sender: {
    type: String,
    enum: ['customer', 'agent', 'ai'],
    required: true
  },
  senderName: { type: String, required: true },
  content: { type: String, required: true },
  isAiSuggestion: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);
```

### Step A6: Create Auth Middleware

**`server/middleware/auth.js`**

```javascript
import jwt from 'jsonwebtoken';

// This function runs BEFORE your route handler
// It checks if the request has a valid JWT token
const protect = (req, res, next) => {
  // Tokens are sent in the Authorization header like: "Bearer eyJhbGci..."
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Not authorized — please log in' });
  }

  try {
    // jwt.verify checks if the token is valid and not expired
    // If valid, it returns the data we stored inside the token when we created it
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request — now any route can use req.user
    req.user = decoded;
    next(); // ← Move on to the actual route handler
  } catch (error) {
    res.status(401).json({ message: 'Token invalid or expired — please log in again' });
  }
};

export default protect;
```

**`server/middleware/roleCheck.js`**

```javascript
// This middleware checks if the logged-in user has the required role
// Usage: router.delete('/:id', protect, roleCheck('admin'), handler)
const roleCheck = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}`
      });
    }
    next();
  };
};

export default roleCheck;
```

### Step A7: Create Auth Routes (Signup & Login)

**`server/routes/auth.js`**

```javascript
import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Company from '../models/Company.js';
import User from '../models/User.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// Helper function: creates a JWT token containing user info
// This token is sent to the frontend and stored there
// The frontend sends it back with every request to prove identity
const createToken = (user) => {
  return jwt.sign(
    {
      userId: user._id,
      companyId: user.companyId,
      role: user.role,
      name: user.name
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }  // Token expires after 7 days
  );
};

// ── POST /api/auth/signup ─────────────────────────────────────────
// Creates a company AND its first admin user simultaneously
router.post('/signup', async (req, res) => {
  try {
    const { companyName, name, email, password } = req.body;

    // Validate input
    if (!companyName || !name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if email already registered
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create the company first
    const company = await Company.create({
      name: companyName,
      email: email.toLowerCase()
    });

    // Hash the password — NEVER store plain text passwords
    // The 12 means "complexity level" — higher is more secure but slower
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create the admin user, linked to the company
    const user = await User.create({
      companyId: company._id,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: 'admin'  // First user of a company is always admin
    });

    // Generate JWT token
    const token = createToken(user);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      company: {
        id: company._id,
        name: company.name
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ message: 'Server error during signup' });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() });

    // Use vague error message — don't tell attackers if email exists
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account deactivated. Contact your admin.' });
    }

    // bcrypt.compare checks if the plain password matches the stored hash
    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    const token = createToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        companyId: user.companyId
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// ── GET /api/auth/me ──────────────────────────────────────────────
// Returns the currently logged-in user's info (used on page refresh)
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
```

### Step A8: Create Ticket Routes

**`server/routes/tickets.js`**

```javascript
import express from 'express';
import Ticket from '../models/Ticket.js';
import User from '../models/User.js';
import protect from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

// ── GET /api/tickets ──────────────────────────────────────────────
// Returns tickets for the logged-in user's company
// Agents only see their own tickets; admins see all
router.get('/', protect, async (req, res) => {
  try {
    const filter = { companyId: req.user.companyId }; // ALWAYS filter by company

    // Filter by query parameters if provided
    // Example: /api/tickets?status=open&category=Billing
    if (req.query.status) filter.status = req.query.status;
    if (req.query.category) filter.category = req.query.category;
    if (req.query.priority) filter.priority = req.query.priority;

    // Agents only see tickets assigned to them
    if (req.user.role === 'agent') {
      filter.assignedTo = req.user.userId;
    }

    const tickets = await Ticket.find(filter)
      .populate('assignedTo', 'name email') // Replace ObjectId with actual user data
      .sort({ createdAt: -1 }); // Newest first

    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/tickets ─────────────────────────────────────────────
// Creates a ticket — called from the customer chat widget
// No auth required (customers don't log in)
router.post('/', async (req, res) => {
  try {
    const { companyId, customerName, customerEmail, subject } = req.body;

    if (!companyId || !customerName || !subject) {
      return res.status(400).json({ message: 'companyId, customerName, and subject are required' });
    }

    const ticket = await Ticket.create({
      companyId,
      customerName,
      customerEmail,
      subject
    });

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── GET /api/tickets/:id ──────────────────────────────────────────
// Returns a single ticket — backend verifies it belongs to this company
router.get('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findOne({
      _id: req.params.id,
      companyId: req.user.companyId  // Security check — must belong to same company
    }).populate('assignedTo', 'name email');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── PATCH /api/tickets/:id ────────────────────────────────────────
// Updates ticket fields (status, priority, assignedTo)
router.patch('/:id', protect, async (req, res) => {
  try {
    const ticket = await Ticket.findOneAndUpdate(
      { _id: req.params.id, companyId: req.user.companyId },
      req.body,
      { new: true } // Return the updated document, not the old one
    ).populate('assignedTo', 'name email');

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── DELETE /api/tickets/:id ───────────────────────────────────────
// Admin only
router.delete('/:id', protect, roleCheck('admin'), async (req, res) => {
  try {
    await Ticket.findOneAndDelete({
      _id: req.params.id,
      companyId: req.user.companyId
    });
    res.json({ message: 'Ticket deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

### Step A9: Create Message Routes

**`server/routes/messages.js`**

```javascript
import express from 'express';
import Message from '../models/Message.js';
import Ticket from '../models/Ticket.js';
import protect from '../middleware/auth.js';

const router = express.Router();

// ── GET /api/messages/:ticketId ───────────────────────────────────
router.get('/:ticketId', protect, async (req, res) => {
  try {
    const messages = await Message.find({
      ticketId: req.params.ticketId,
      companyId: req.user.companyId // Security: only show your company's messages
    }).sort({ createdAt: 1 }); // Oldest first (chronological order)

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/messages ────────────────────────────────────────────
// Sends a message (from agent)
router.post('/', protect, async (req, res) => {
  try {
    const { ticketId, content } = req.body;

    if (!ticketId || !content) {
      return res.status(400).json({ message: 'ticketId and content are required' });
    }

    const message = await Message.create({
      ticketId,
      companyId: req.user.companyId,
      sender: 'agent',
      senderName: req.user.name,
      content
    });

    // When agent replies, update ticket status to in-progress
    await Ticket.findByIdAndUpdate(ticketId, { status: 'in-progress' });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/messages/customer ───────────────────────────────────
// Customer sends a message — no auth required
router.post('/customer', async (req, res) => {
  try {
    const { ticketId, companyId, customerName, content } = req.body;

    const message = await Message.create({
      ticketId,
      companyId,
      sender: 'customer',
      senderName: customerName,
      content
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

### Step A10: Create User Management Routes

**`server/routes/users.js`**

```javascript
import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import protect from '../middleware/auth.js';
import roleCheck from '../middleware/roleCheck.js';

const router = express.Router();

// ── GET /api/users ────────────────────────────────────────────────
// Admin: get all team members
router.get('/', protect, roleCheck('admin'), async (req, res) => {
  try {
    const users = await User.find({ companyId: req.user.companyId })
      .select('-password'); // Never send passwords to frontend
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── POST /api/users ───────────────────────────────────────────────
// Admin: add a new agent to the team
router.post('/', protect, roleCheck('admin'), async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already in use' });

    const hashedPassword = await bcrypt.hash(password || 'changeme123', 12);

    const user = await User.create({
      companyId: req.user.companyId, // Use companyId from the admin's token
      name,
      email,
      password: hashedPassword,
      role: role || 'agent'
    });

    res.status(201).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ── PATCH /api/users/:id ──────────────────────────────────────────
// Admin: update role or deactivate
router.patch('/:id', protect, roleCheck('admin'), async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, companyId: req.user.companyId },
      req.body,
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
```

### Step A11: Test the Backend

Start the server:

```bash
# Make sure you're in the server folder
cd server
npm run dev
```

You should see:
```
✅ MongoDB connected successfully
🚀 Server running on http://localhost:5000
```

Open your browser and go to `http://localhost:5000/health` — you should see:
```json
{"status": "HelpdeskAI server is running ✅"}
```

Test signup with Thunder Client (VS Code extension) or any API tester:
- Method: `POST`
- URL: `http://localhost:5000/api/auth/signup`
- Body (JSON):
```json
{
  "companyName": "Test Store",
  "name": "Admin User",
  "email": "admin@test.com",
  "password": "password123"
}
```

You should get back a token and user info. **If this works, backend Day 1 is done. ✅**

---

## 9. Day 1 — Person B: Frontend Foundation

> **Goal by end of Day 1:** React app runs, Login and Signup pages work and connect to backend, basic Dashboard layout with sidebar.

### Step B1: Setup React App

Open a **new terminal** (keep the backend running). Navigate to the `helpdesk-ai` folder (not `server`):

```bash
cd helpdesk-ai

# Create React app using Vite
npm create vite@latest client -- --template react
cd client
npm install

# Install all dependencies
npm install axios react-router-dom zustand @tanstack/react-query

# Install Tailwind CSS
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

**Configure Tailwind** — open `client/tailwind.config.js` and replace with:

```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**Add Tailwind to CSS** — open `client/src/index.css` and replace everything with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

**Create `client/.env`:**

```
VITE_API_URL=http://localhost:5000/api
```

> **What is `VITE_`?** Vite only exposes environment variables to your app if they start with `VITE_`. This is a security feature.

### Step B2: Setup Axios (HTTP Client)

Create `client/src/api/axios.js`:

```javascript
import axios from 'axios';

// Create an axios instance with your backend URL pre-configured
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Interceptor: runs before EVERY request
// Automatically adds the JWT token to every API call
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('helpdesk_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: runs after EVERY response
// If server says 401 (not authorized), clear stored token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('helpdesk_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Step B3: Setup Zustand Auth Store

Create `client/src/store/authStore.js`:

```javascript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Zustand creates a global store — any component can read from or write to this
// persist saves the state to localStorage so it survives page refresh
const useAuthStore = create(
  persist(
    (set) => ({
      // Initial state — what the store looks like before login
      user: null,
      token: null,
      companyId: null,
      isAuthenticated: false,

      // Action: called after successful login/signup
      login: (data) => {
        localStorage.setItem('helpdesk_token', data.token);
        set({
          user: data.user,
          token: data.token,
          companyId: data.user.companyId || data.company?.id,
          isAuthenticated: true,
        });
      },

      // Action: called on logout
      logout: () => {
        localStorage.removeItem('helpdesk_token');
        set({
          user: null,
          token: null,
          companyId: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'helpdesk-auth', // Key in localStorage
    }
  )
);

export default useAuthStore;
```

### Step B4: Create PrivateRoute Component

Create `client/src/components/PrivateRoute.jsx`:

```jsx
import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

// Wraps pages that require login
// If not logged in → redirect to /login
// If logged in → show the page
const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If a specific role is required (like admin-only pages)
  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/tickets" replace />;
  }

  return children;
};

export default PrivateRoute;
```

### Step B5: Setup React Router

Open `client/src/main.jsx` and replace with:

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App.jsx';
import './index.css';

// QueryClient manages all your data fetching/caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,           // Retry failed requests once
      staleTime: 30000,   // Data is "fresh" for 30 seconds (won't refetch)
    }
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>
);
```

Create `client/src/App.jsx`:

```jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import TicketDetail from './pages/TicketDetail';
import AdminPanel from './pages/AdminPanel';
import CustomerChat from './pages/CustomerChat';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes — anyone can access */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/chat/:companyId" element={<CustomerChat />} />

        {/* Protected routes — must be logged in */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        >
          {/* These are nested inside Dashboard's layout */}
          <Route index element={<Navigate to="/tickets" replace />} />
          <Route path="tickets" element={<Tickets />} />
          <Route path="tickets/:id" element={<TicketDetail />} />
          <Route
            path="admin"
            element={
              <PrivateRoute requiredRole="admin">
                <AdminPanel />
              </PrivateRoute>
            }
          />
        </Route>

        {/* Fallback: unknown URLs go to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
```

### Step B6: Build the Login Page

Create `client/src/pages/Login.jsx`:

```jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); // Prevent browser from refreshing the page
    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/login', form);
      login(data);
      navigate('/tickets');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 w-full max-w-md p-8">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-4">
            <span className="text-white text-xl">💬</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">HelpdeskAI</h1>
          <p className="text-slate-500 text-sm mt-1">Sign in to your workspace</p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@company.com"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white font-semibold py-2.5 rounded-xl text-sm
                       transition duration-150"
          >
            {loading ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          No workspace?{' '}
          <Link to="/signup" className="text-blue-600 hover:underline font-medium">
            Create one free
          </Link>
        </p>
      </div>
    </div>
  );
}
```

### Step B7: Build the Signup Page

Create `client/src/pages/Signup.jsx`:

```jsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

export default function Signup() {
  const [form, setForm] = useState({
    companyName: '',
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { data } = await api.post('/auth/signup', form);
      login(data);
      navigate('/tickets');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl mb-4">
            <span className="text-white text-xl">💬</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Create your workspace</h1>
          <p className="text-slate-500 text-sm mt-1">Free forever for small teams</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Business name
            </label>
            <input
              type="text"
              name="companyName"
              value={form.companyName}
              onChange={handleChange}
              placeholder="Zara Store Jaipur"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Your name
            </label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Priya Sharma"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@company.com"
              required
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Min 6 characters"
              required
              minLength={6}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white font-semibold py-2.5 rounded-xl text-sm transition"
          >
            {loading ? 'Creating workspace...' : 'Create workspace →'}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
```

### Step B8: Build the Dashboard Layout

Create `client/src/components/Sidebar.jsx`:

```jsx
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const navItems = [
  { path: '/tickets', label: 'Tickets', icon: '🎫' },
  { path: '/admin', label: 'Admin Panel', icon: '⚙️', adminOnly: true },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 h-screen bg-slate-900 flex flex-col fixed left-0 top-0">
      {/* Brand */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-500 rounded-lg flex items-center justify-center text-lg">
            💬
          </div>
          <div>
            <p className="text-white font-semibold text-sm">HelpdeskAI</p>
            <p className="text-slate-400 text-xs truncate max-w-[130px]">{user?.name}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          // Hide admin-only items from agents
          if (item.adminOnly && user?.role !== 'admin') return null;

          const isActive = pathname === item.path || pathname.startsWith(item.path + '/');

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition
                ${isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* User / Logout */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-white text-xs font-medium">{user?.name}</p>
            <p className="text-slate-400 text-xs capitalize">{user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full text-left text-slate-400 hover:text-white text-xs px-2 py-1.5
                     rounded-lg hover:bg-slate-800 transition"
        >
          Sign out →
        </button>
      </div>
    </aside>
  );
}
```

Create `client/src/pages/Dashboard.jsx`:

```jsx
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

// Dashboard is the layout wrapper
// Outlet renders whatever child route is active (Tickets, TicketDetail, AdminPanel)
export default function Dashboard() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      {/* Main content area — offset by sidebar width */}
      <main className="flex-1 ml-64 p-8">
        <Outlet />
      </main>
    </div>
  );
}
```

### Step B9: Start the Frontend

```bash
# Make sure you're in the client folder
cd client
npm run dev
```

Open browser at `http://localhost:5173` — you should see the Login page. Try signing up with the signup page — if it works and redirects to `/tickets` (even if tickets page is blank), **frontend Day 1 is done. ✅**

---

## 10. Day 2 — Person A: AI + Advanced Backend

### Step A12: Create AI Routes

Create `server/routes/ai.js`:

```javascript
import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import protect from '../middleware/auth.js';
import Company from '../models/Company.js';
import Ticket from '../models/Ticket.js';
import Message from '../models/Message.js';
import User from '../models/User.js';

const router = express.Router();

// Initialize the Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY
});

// Install the SDK: npm install @anthropic-ai/sdk

// Helper function to call Claude
const callClaude = async (systemPrompt, userPrompt, maxTokens = 500) => {
  const response = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',  // Fastest and cheapest Claude model
    max_tokens: maxTokens,
    messages: [{ role: 'user', content: userPrompt }],
    system: systemPrompt
  });
  return response.content[0].text;
};

// ── AI FEATURE 1: Classify Ticket ─────────────────────────────────
// Called automatically when a ticket is created
// Returns category and priority — no human needed
router.post('/classify', protect, async (req, res) => {
  try {
    const { subject, firstMessage } = req.body;

    const systemPrompt = `You are a customer support ticket classifier. 
Your job is to classify tickets accurately so they reach the right team.
Always respond with ONLY valid JSON. No extra text, no markdown, no explanation.`;

    const userPrompt = `Classify this customer support ticket:

Subject: "${subject}"
Message: "${firstMessage}"

Respond with this exact JSON format:
{
  "category": "one of: Billing, Shipping, Technical, Complaint, General",
  "priority": "one of: low, medium, high, urgent"
}

Category guide:
- Billing: payment, invoice, refund, subscription, charge
- Shipping: delivery, tracking, order status, lost package
- Technical: bug, error, not working, login issue, app crash
- Complaint: angry customer, bad experience, dissatisfied, rude staff
- General: any other question or request

Priority guide:
- urgent: very angry customer, system completely broken, legal threat
- high: significant problem blocking the customer
- medium: normal issue, customer is patient
- low: minor question, general curiosity`;

    const result = await callClaude(systemPrompt, userPrompt, 100);
    const parsed = JSON.parse(result.trim());

    // Validate the response
    const validCategories = ['Billing', 'Shipping', 'Technical', 'Complaint', 'General'];
    const validPriorities = ['low', 'medium', 'high', 'urgent'];

    res.json({
      category: validCategories.includes(parsed.category) ? parsed.category : 'General',
      priority: validPriorities.includes(parsed.priority) ? parsed.priority : 'medium'
    });
  } catch (error) {
    console.error('Classification error:', error);
    // If AI fails, return safe defaults — don't break ticket creation
    res.json({ category: 'General', priority: 'medium' });
  }
});

// ── AI FEATURE 2: Suggest Reply ───────────────────────────────────
// Agent opens a ticket, clicks "Suggest Reply"
// AI reads the FULL conversation and writes a professional reply
router.post('/suggest-reply', protect, async (req, res) => {
  try {
    const { ticketId } = req.body;

    // Fetch the ticket
    const ticket = await Ticket.findOne({
      _id: ticketId,
      companyId: req.user.companyId
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    // Fetch last 15 messages (most recent context)
    const messages = await Message.find({ ticketId })
      .sort({ createdAt: 1 })
      .limit(15);

    // Format conversation for the AI
    const conversationText = messages
      .map(m => {
        const role = m.sender === 'customer' ? 'CUSTOMER' : 'AGENT';
        return `${role}: ${m.content}`;
      })
      .join('\n');

    const systemPrompt = `You are a professional, empathetic customer support agent.

Your writing style:
- Friendly but professional tone
- Clear and concise (2-4 sentences max)
- Always acknowledge the customer's concern first
- Offer a concrete next step or solution
- Never say "Certainly!", "Of course!", "Absolutely!", or "I'd be happy to"
- Never make up specific details like order numbers, dates, or tracking codes
- If you don't have specific info, say you'll look into it

This is ticket category: ${ticket.category} | Priority: ${ticket.priority}`;

    const userPrompt = `Conversation history:
---
${conversationText}
---

Write a reply to the customer's LAST message. Write ONLY the reply text — no preamble, no quotes around it, just the reply.`;

    const reply = await callClaude(systemPrompt, userPrompt, 250);
    res.json({ reply: reply.trim() });
  } catch (error) {
    console.error('Suggest reply error:', error);
    res.status(500).json({ message: 'Could not generate reply. Please try again.' });
  }
});

// ── AI FEATURE 3: FAQ Auto-Answer ────────────────────────────────
// Called when a customer sends their first message
// Checks if the FAQ list answers it — if yes, AI replies instantly
// If no — a ticket is created and routed to a human
router.post('/faq-check', async (req, res) => {
  try {
    const { companyId, customerMessage } = req.body;

    const company = await Company.findById(companyId);

    // If company has no FAQs or AI is disabled, route to human
    if (!company || !company.settings.aiEnabled || company.settings.faqList.length === 0) {
      return res.json({ answered: false });
    }

    const faqText = company.settings.faqList
      .map((f, i) => `${i + 1}. Q: ${f.question}\n   A: ${f.answer}`)
      .join('\n\n');

    const systemPrompt = `You are a customer support assistant. You have a list of FAQs.

CRITICAL RULES:
1. ONLY answer using information from the FAQs below.
2. If the customer's question is NOT clearly answered by the FAQs, respond with exactly: NEEDS_HUMAN
3. Never make up information not in the FAQs.
4. If you can answer, be friendly and helpful.

FAQs:
${faqText}`;

    const userPrompt = `Customer message: "${customerMessage}"

Can you answer this from the FAQs? If yes, write your answer. If no, write exactly: NEEDS_HUMAN`;

    const result = await callClaude(systemPrompt, userPrompt, 300);
    const trimmed = result.trim();

    if (trimmed === 'NEEDS_HUMAN' || trimmed.toUpperCase().includes('NEEDS_HUMAN')) {
      res.json({ answered: false });
    } else {
      res.json({ answered: true, reply: trimmed });
    }
  } catch (error) {
    console.error('FAQ check error:', error);
    res.json({ answered: false }); // On error, always route to human
  }
});

// ── AUTO-CLASSIFY AND ROUTE (called internally by ticket creation) ─
// This is called by the ticket route after creating a ticket
// It's exported so ticket.js can use it
export const classifyAndRouteTicket = async (ticketId, subject, firstMessage, companyId) => {
  try {
    // 1. Classify the ticket
    const anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await anthropicClient.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      system: 'You are a ticket classifier. Respond with ONLY valid JSON.',
      messages: [{
        role: 'user',
        content: `Classify this ticket:
Subject: "${subject}"
Message: "${firstMessage}"

JSON format: {"category": "Billing|Shipping|Technical|Complaint|General", "priority": "low|medium|high|urgent"}`
      }]
    });

    const parsed = JSON.parse(response.content[0].text.trim());
    const category = parsed.category || 'General';
    const priority = parsed.priority || 'medium';

    // 2. Find the best agent to assign to
    let assignedTo = null;

    // For high-priority or billing/complaint → assign to admin
    if (priority === 'urgent' || priority === 'high' || category === 'Billing' || category === 'Complaint') {
      const admin = await User.findOne({ companyId, role: 'admin', isActive: true });
      assignedTo = admin?._id || null;
    } else {
      // For normal tickets → find the agent with fewest open tickets (load balancing)
      const agents = await User.find({ companyId, role: 'agent', isActive: true });

      if (agents.length > 0) {
        // Count open tickets per agent
        const agentLoads = await Promise.all(
          agents.map(async (agent) => {
            const count = await Ticket.countDocuments({
              assignedTo: agent._id,
              status: { $in: ['open', 'in-progress'] }
            });
            return { agentId: agent._id, count };
          })
        );

        // Sort by ticket count (ascending) and pick the least busy
        agentLoads.sort((a, b) => a.count - b.count);
        assignedTo = agentLoads[0].agentId;
      }
    }

    // 3. Update the ticket
    await Ticket.findByIdAndUpdate(ticketId, {
      category,
      priority,
      assignedTo
    });

    console.log(`Ticket ${ticketId} classified: ${category}/${priority}, assigned to: ${assignedTo}`);
  } catch (error) {
    console.error('Auto-classify error (non-fatal):', error.message);
    // Silently fail — ticket was already created, just without AI classification
  }
};

export default router;
```

**Install the Anthropic SDK:**

```bash
cd server
npm install @anthropic-ai/sdk
```

**Update `server/routes/tickets.js`** — add auto-classification when ticket is created. Find the POST `/` route and update it:

```javascript
// Add this import at the top of tickets.js
import { classifyAndRouteTicket } from './ai.js';

// Update the POST route:
router.post('/', async (req, res) => {
  try {
    const { companyId, customerName, customerEmail, subject, firstMessage } = req.body;

    const ticket = await Ticket.create({
      companyId,
      customerName,
      customerEmail,
      subject
    });

    // Auto-classify in background — don't make the customer wait
    // This runs AFTER we respond to the customer
    if (firstMessage) {
      setImmediate(() => {
        classifyAndRouteTicket(ticket._id, subject, firstMessage, companyId);
      });
    }

    res.status(201).json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
```

> **What is `setImmediate`?** It runs the function "soon but after the current response is sent." This means the customer gets an instant response (ticket created), and the AI classification happens in the background without making them wait.

### Step A13: Add Stats Endpoint (for Admin Panel)

Add to `server/routes/users.js`:

```javascript
import Ticket from '../models/Ticket.js';

// GET /api/users/stats — Admin dashboard stats
router.get('/stats', protect, roleCheck('admin'), async (req, res) => {
  try {
    const companyId = req.user.companyId;

    const [
      totalTickets,
      openTickets,
      resolvedTickets,
      ticketsByCategory,
      agentCount
    ] = await Promise.all([
      Ticket.countDocuments({ companyId }),
      Ticket.countDocuments({ companyId, status: 'open' }),
      Ticket.countDocuments({ companyId, status: 'resolved' }),
      Ticket.aggregate([
        { $match: { companyId: new mongoose.Types.ObjectId(companyId) } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      User.countDocuments({ companyId, isActive: true })
    ]);

    res.json({
      totalTickets,
      openTickets,
      resolvedTickets,
      ticketsByCategory,
      agentCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
```

---

## 11. Day 2 — Person B: Core UI Pages

### Step B10: Build the Tickets List Page

Create `client/src/pages/Tickets.jsx`:

```jsx
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/axios';

// Badge colors for different statuses and categories
const statusColors = {
  'open': 'bg-yellow-100 text-yellow-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  'resolved': 'bg-green-100 text-green-700',
  'closed': 'bg-slate-100 text-slate-600',
};

const categoryColors = {
  'Billing': 'bg-purple-100 text-purple-700',
  'Shipping': 'bg-cyan-100 text-cyan-700',
  'Technical': 'bg-orange-100 text-orange-700',
  'Complaint': 'bg-red-100 text-red-700',
  'General': 'bg-slate-100 text-slate-700',
};

const priorityDot = {
  'urgent': 'bg-red-500',
  'high': 'bg-orange-500',
  'medium': 'bg-yellow-500',
  'low': 'bg-green-500',
};

// Formats a date into "2 hours ago" or "Jan 15" format
const timeAgo = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${diffDays}d ago`;
};

export default function Tickets() {
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // useQuery fetches tickets and caches the result
  // It will refetch every 30 seconds automatically
  const { data: tickets = [], isLoading, isError } = useQuery({
    queryKey: ['tickets', statusFilter, categoryFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (categoryFilter) params.append('category', categoryFilter);
      const { data } = await api.get(`/tickets?${params.toString()}`);
      return data;
    },
    refetchInterval: 30000, // Auto-refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-slate-400 text-sm">Loading tickets...</div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500 text-sm">Failed to load tickets. Please refresh.</div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Support Tickets</h1>
          <p className="text-slate-500 text-sm mt-1">{tickets.length} ticket{tickets.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white text-slate-700
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border border-slate-200 rounded-xl text-sm bg-white text-slate-700
                     focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          <option value="Billing">Billing</option>
          <option value="Shipping">Shipping</option>
          <option value="Technical">Technical</option>
          <option value="Complaint">Complaint</option>
          <option value="General">General</option>
        </select>
      </div>

      {/* Ticket list */}
      {tickets.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-slate-600 font-medium">No tickets yet</p>
          <p className="text-slate-400 text-sm mt-1">
            Tickets will appear here when customers send messages
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="block bg-white border border-slate-200 rounded-2xl p-5
                         hover:border-blue-300 hover:shadow-sm transition"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {/* Priority dot */}
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDot[ticket.priority] || 'bg-slate-400'}`} />
                    <p className="font-semibold text-slate-900 text-sm truncate">
                      {ticket.subject}
                    </p>
                  </div>
                  <p className="text-slate-500 text-xs">
                    {ticket.customerName}
                    {ticket.customerEmail && ` · ${ticket.customerEmail}`}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[ticket.category]}`}>
                    {ticket.category}
                  </span>
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[ticket.status]}`}>
                    {ticket.status}
                  </span>
                  <span className="text-slate-400 text-xs">
                    {timeAgo(ticket.createdAt)}
                  </span>
                </div>
              </div>

              {ticket.assignedTo && (
                <p className="text-slate-400 text-xs mt-2">
                  Assigned to {ticket.assignedTo.name}
                </p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
```

### Step B11: Build the Ticket Detail Page (Most Important)

Create `client/src/pages/TicketDetail.jsx`:

```jsx
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import useAuthStore from '../store/authStore';

const statusColors = {
  'open': 'bg-yellow-100 text-yellow-700',
  'in-progress': 'bg-blue-100 text-blue-700',
  'resolved': 'bg-green-100 text-green-700',
  'closed': 'bg-slate-100 text-slate-600',
};

export default function TicketDetail() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);

  const [replyText, setReplyText] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);

  // Fetch ticket info
  const { data: ticket, isLoading: ticketLoading } = useQuery({
    queryKey: ['ticket', id],
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${id}`);
      return data;
    }
  });

  // Fetch messages for this ticket
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['messages', id],
    queryFn: async () => {
      const { data } = await api.get(`/messages/${id}`);
      return data;
    },
    refetchInterval: 10000, // Auto-refresh messages every 10s
  });

  // Scroll to bottom when messages load or change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Get AI-suggested reply
  const getSuggestion = async () => {
    setAiLoading(true);
    setAiSuggestion('');
    try {
      const { data } = await api.post('/ai/suggest-reply', { ticketId: id });
      setAiSuggestion(data.reply);
      setReplyText(data.reply); // Pre-fill the text box
    } catch (error) {
      alert('Could not generate AI suggestion. Please try again or write manually.');
    } finally {
      setAiLoading(false);
    }
  };

  // Send a reply
  const sendReply = async () => {
    if (!replyText.trim()) return;
    setSendingReply(true);
    try {
      await api.post('/messages', {
        ticketId: id,
        content: replyText,
      });
      setReplyText('');
      setAiSuggestion('');
      // Refresh messages list
      queryClient.invalidateQueries(['messages', id]);
    } catch (error) {
      alert('Failed to send reply. Please try again.');
    } finally {
      setSendingReply(false);
    }
  };

  // Update ticket status
  const updateStatus = async (newStatus) => {
    try {
      await api.patch(`/tickets/${id}`, { status: newStatus });
      queryClient.invalidateQueries(['ticket', id]);
      queryClient.invalidateQueries(['tickets']);
      if (newStatus === 'resolved') navigate('/tickets');
    } catch (error) {
      alert('Failed to update status.');
    }
  };

  if (ticketLoading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;
  }

  if (!ticket) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Ticket not found.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => navigate('/tickets')}
        className="text-slate-500 hover:text-slate-700 text-sm mb-6 flex items-center gap-1"
      >
        ← Back to tickets
      </button>

      {/* Ticket Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">{ticket.subject}</h1>
            <p className="text-sm text-slate-500 mt-1">
              {ticket.customerName}
              {ticket.customerEmail && ` · ${ticket.customerEmail}`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              {ticket.category}
            </span>
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusColors[ticket.status]}`}>
              {ticket.status}
            </span>
          </div>
        </div>

        {/* Quick status actions */}
        <div className="flex gap-2 mt-4 pt-4 border-t border-slate-100">
          {ticket.status !== 'resolved' && (
            <button
              onClick={() => updateStatus('resolved')}
              className="text-xs bg-green-50 hover:bg-green-100 text-green-700 font-medium
                         px-3 py-1.5 rounded-lg transition"
            >
              ✓ Mark Resolved
            </button>
          )}
          {ticket.status === 'open' && (
            <button
              onClick={() => updateStatus('in-progress')}
              className="text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium
                         px-3 py-1.5 rounded-lg transition"
            >
              → Mark In Progress
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-4">
        <h2 className="text-sm font-semibold text-slate-700 mb-4">Conversation</h2>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {messagesLoading && (
            <p className="text-slate-400 text-sm text-center py-4">Loading messages...</p>
          )}

          {messages.length === 0 && !messagesLoading && (
            <p className="text-slate-400 text-sm text-center py-4">No messages yet.</p>
          )}

          {messages.map((msg) => (
            <div
              key={msg._id}
              className={`flex ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-sm rounded-2xl px-4 py-3 ${
                  msg.sender === 'agent'
                    ? 'bg-blue-600 text-white'
                    : msg.sender === 'ai'
                    ? 'bg-violet-100 text-violet-900 border border-violet-200'
                    : 'bg-slate-100 text-slate-900'
                }`}
              >
                <p className="text-xs font-medium opacity-70 mb-1">
                  {msg.senderName}
                  {msg.sender === 'ai' && ' 🤖'}
                </p>
                <p className="text-sm leading-relaxed">{msg.content}</p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Reply Box */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-slate-700">Reply</h2>
          <button
            onClick={getSuggestion}
            disabled={aiLoading}
            className="flex items-center gap-2 bg-violet-50 hover:bg-violet-100 disabled:bg-violet-50
                       text-violet-700 text-xs font-semibold px-4 py-2 rounded-xl transition"
          >
            {aiLoading ? (
              <>
                <span className="animate-spin">⟳</span> Thinking...
              </>
            ) : (
              <>✨ AI Suggest Reply</>
            )}
          </button>
        </div>

        {/* AI suggestion preview */}
        {aiSuggestion && (
          <div className="bg-violet-50 border border-violet-200 rounded-xl p-4 mb-3">
            <p className="text-xs font-medium text-violet-500 mb-2">
              ✨ AI Suggestion — review before sending
            </p>
            <p className="text-sm text-violet-900">{aiSuggestion}</p>
            <div className="flex gap-2 mt-3">
              <button
                onClick={() => setReplyText(aiSuggestion)}
                className="text-xs text-violet-700 hover:text-violet-900 font-medium"
              >
                Use this →
              </button>
              <button
                onClick={() => setAiSuggestion('')}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <textarea
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Write your reply here, or click 'AI Suggest Reply' to let AI draft it..."
          rows={4}
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm
                     focus:outline-none focus:ring-2 focus:ring-blue-500
                     resize-none text-slate-900 placeholder-slate-400"
        />

        <div className="flex justify-end mt-3">
          <button
            onClick={sendReply}
            disabled={!replyText.trim() || sendingReply}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                       text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition"
          >
            {sendingReply ? 'Sending...' : 'Send Reply →'}
          </button>
        </div>
      </div>
    </div>
  );
}
```

### Step B12: Build the Admin Panel

Create `client/src/pages/AdminPanel.jsx`:

```jsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const [newAgent, setNewAgent] = useState({ name: '', email: '', password: '' });
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  // Fetch team members
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const { data } = await api.get('/users');
      return data;
    }
  });

  // Fetch stats
  const { data: stats } = useQuery({
    queryKey: ['stats'],
    queryFn: async () => {
      const { data } = await api.get('/users/stats');
      return data;
    }
  });

  const addAgent = async (e) => {
    e.preventDefault();
    setAdding(true);
    setAddError('');
    try {
      await api.post('/users', { ...newAgent, role: 'agent' });
      setNewAgent({ name: '', email: '', password: '' });
      queryClient.invalidateQueries(['users']);
    } catch (err) {
      setAddError(err.response?.data?.message || 'Failed to add agent');
    } finally {
      setAdding(false);
    }
  };

  const toggleActive = async (userId, currentStatus) => {
    try {
      await api.patch(`/users/${userId}`, { isActive: !currentStatus });
      queryClient.invalidateQueries(['users']);
    } catch {
      alert('Failed to update user');
    }
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
        <p className="text-slate-500 text-sm mt-1">Manage your team and view analytics</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Tickets', value: stats.totalTickets, color: 'bg-blue-50 text-blue-700' },
            { label: 'Open', value: stats.openTickets, color: 'bg-yellow-50 text-yellow-700' },
            { label: 'Resolved', value: stats.resolvedTickets, color: 'bg-green-50 text-green-700' },
            { label: 'Agents', value: stats.agentCount, color: 'bg-purple-50 text-purple-700' },
          ].map((stat) => (
            <div key={stat.label} className={`${stat.color} rounded-2xl p-5`}>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-sm font-medium mt-1 opacity-80">{stat.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Add Agent */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Add Team Member</h2>

          {addError && (
            <div className="bg-red-50 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">
              {addError}
            </div>
          )}

          <form onSubmit={addAgent} className="space-y-4">
            <input
              type="text"
              placeholder="Full name"
              value={newAgent.name}
              onChange={(e) => setNewAgent({ ...newAgent, name: e.target.value })}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="Email address"
              value={newAgent.email}
              onChange={(e) => setNewAgent({ ...newAgent, email: e.target.value })}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="password"
              placeholder="Temporary password"
              value={newAgent.password}
              onChange={(e) => setNewAgent({ ...newAgent, password: e.target.value })}
              required
              minLength={6}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={adding}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {adding ? 'Adding...' : 'Add Agent'}
            </button>
          </form>
        </div>

        {/* Team List */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Team</h2>

          {usersLoading ? (
            <p className="text-slate-400 text-sm">Loading...</p>
          ) : (
            <div className="space-y-3">
              {users.map((u) => (
                <div key={u._id} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center
                                    text-slate-600 text-xs font-bold">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">{u.name}</p>
                      <p className="text-xs text-slate-500">{u.email} · {u.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => toggleActive(u._id, u.isActive)}
                    className={`text-xs font-medium px-3 py-1 rounded-lg transition ${
                      u.isActive
                        ? 'bg-green-50 text-green-700 hover:bg-red-50 hover:text-red-700'
                        : 'bg-red-50 text-red-700 hover:bg-green-50 hover:text-green-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

### Step B13: Build the Customer Chat Widget

Create `client/src/pages/CustomerChat.jsx`:

```jsx
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';

export default function CustomerChat() {
  const { companyId } = useParams(); // Company ID from the URL

  const [step, setStep] = useState('form'); // 'form' | 'chat' | 'ended'
  const [customerInfo, setCustomerInfo] = useState({ name: '', email: '' });
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const API_URL = import.meta.env.VITE_API_URL;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Step 1: Customer fills form and sends first message
  const startChat = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);

    try {
      // Check if AI can answer from FAQ first
      const faqResponse = await fetch(`${API_URL}/ai/faq-check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId, customerMessage: message })
      });
      const faqData = await faqResponse.json();

      if (faqData.answered) {
        // AI answered! Show the answer without creating a ticket
        setMessages([
          { sender: 'customer', content: message, senderName: customerInfo.name },
          { sender: 'ai', content: faqData.reply, senderName: 'AI Assistant' }
        ]);
        setStep('chat');
        setMessage('');
        setLoading(false);
        return;
      }

      // AI couldn't answer — create a ticket
      const ticketResponse = await fetch(`${API_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyId,
          customerName: customerInfo.name,
          customerEmail: customerInfo.email,
          subject: subject || message.substring(0, 60),
          firstMessage: message
        })
      });
      const ticket = await ticketResponse.json();
      setTicketId(ticket._id);

      // Save first message
      await fetch(`${API_URL}/messages/customer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket._id,
          companyId,
          customerName: customerInfo.name,
          content: message
        })
      });

      setMessages([
        { sender: 'customer', content: message, senderName: customerInfo.name },
        {
          sender: 'ai',
          content: "Thanks for reaching out! A support agent has been notified and will be with you shortly. In the meantime, feel free to add more details.",
          senderName: 'HelpdeskAI'
        }
      ]);
      setStep('chat');
      setMessage('');
    } catch (error) {
      alert('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Send follow-up messages
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || !ticketId) return;

    const newMsg = {
      sender: 'customer',
      content: message,
      senderName: customerInfo.name
    };
    setMessages(prev => [...prev, newMsg]);
    setMessage('');

    // Save to database
    await fetch(`${API_URL}/messages/customer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketId,
        companyId,
        customerName: customerInfo.name,
        content: message
      })
    });
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 text-white p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-lg">
              💬
            </div>
            <div>
              <p className="font-semibold">Support Chat</p>
              <p className="text-blue-200 text-xs">We typically reply within minutes</p>
            </div>
          </div>
        </div>

        {/* Form Step */}
        {step === 'form' && (
          <form onSubmit={startChat} className="p-5 space-y-4">
            <p className="text-slate-600 text-sm">
              Tell us your name and how we can help you today.
            </p>
            <input
              type="text"
              placeholder="Your name *"
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
              required
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="Your email (optional)"
              value={customerInfo.email}
              onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
              placeholder="Describe your issue... *"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={3}
              className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm
                         focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                         text-white font-semibold py-2.5 rounded-xl text-sm transition"
            >
              {loading ? 'Connecting...' : 'Start Chat →'}
            </button>
          </form>
        )}

        {/* Chat Step */}
        {step === 'chat' && (
          <div className="flex flex-col h-96">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === 'customer' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm ${
                      msg.sender === 'customer'
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-900'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="border-t border-slate-100 p-3 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm
                           focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!message.trim()}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400
                           text-white px-4 py-2 rounded-xl text-sm font-medium transition"
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
```

---

## 12. AI Integration Deep Dive

### How the 3 AI Features Work

```
FEATURE 1: FAQ Auto-Answer
─────────────────────────
Customer sends message
        │
        ▼
Backend calls Claude:
"Here are our FAQs. Does this message match any?"
        │
      ┌─┴─┐
     YES   NO
      │     │
      ▼     ▼
AI replies  Create ticket
instantly   (goes to agent)
(no human
  needed)

FEATURE 2: Ticket Classification
─────────────────────────────────
New ticket created
        │
        ▼
Backend calls Claude (in background):
"What category is this? What priority?"
        │
        ▼
Claude returns JSON:
{"category": "Shipping", "priority": "high"}
        │
        ▼
Ticket updated with category + priority
AI routes to right agent automatically

FEATURE 3: Suggest Reply
────────────────────────
Agent opens ticket
        │
        ▼
Agent clicks "✨ AI Suggest Reply"
        │
        ▼
Backend fetches full conversation history
        │
        ▼
Backend calls Claude:
"Read this conversation. Write a professional reply."
        │
        ▼
Claude returns the reply text
        │
        ▼
Reply shown to agent
Agent reviews, edits if needed, sends
```

### Understanding the Claude API Call

```javascript
const response = await anthropic.messages.create({
  model: 'claude-haiku-4-5-20251001',  // Which AI model to use
  max_tokens: 500,           // Maximum length of the response
  system: 'You are a...',   // Instructions for how AI should behave
  messages: [
    { role: 'user', content: 'The actual question or task' }
  ]
});

const text = response.content[0].text; // The AI's response as a string
```

**Model choice:**
- `claude-haiku-4-5-20251001` — Fastest and cheapest. Use this for classification and FAQ checks.
- `claude-sonnet-4-6` — Smarter and better writing. Use for suggest-reply if you want higher quality.

**Cost estimate:** With haiku, 1000 classifications cost roughly $0.01-0.05 total. Very affordable.

---

## 13. Connecting Frontend to Backend

### The Full Flow When An Agent Clicks "Suggest Reply"

```
1. Agent clicks button in TicketDetail.jsx

2. React calls: api.post('/ai/suggest-reply', { ticketId: '64abc...' })

3. Axios adds Authorization header: "Bearer eyJhbGci..."
   (this happens automatically in axios.js interceptor)

4. Request arrives at Express server on Railway

5. auth.js middleware runs: verifies JWT token
   Extracts: { userId, companyId, role } from token

6. /api/ai/suggest-reply handler runs:
   - Fetches ticket from MongoDB (checks companyId matches!)
   - Fetches last 15 messages from MongoDB
   - Formats conversation as text
   - Calls Claude API
   - Gets back the reply text

7. Server sends response: { reply: "Thank you for reaching out..." }

8. TicketDetail.jsx receives the reply
   - Sets it in the aiSuggestion state
   - Pre-fills the textarea
   - Shows the suggestion preview box

9. Agent sees the suggested reply, edits if needed, clicks Send
```

### CORS Explained

When your React app at `http://localhost:5173` tries to call your backend at `http://localhost:5000`, the browser blocks it by default (different ports = different "origin").

Your backend allows it with:
```javascript
app.use(cors({ origin: 'http://localhost:5173' }));
```

In production:
```javascript
app.use(cors({ origin: 'https://your-app.vercel.app' }));
```

---

## 14. Deployment — Going Live

### Step 1: Push Code to GitHub

Create a GitHub repository and push your code:

```bash
# In the helpdesk-ai folder
git init
git add .
git commit -m "Initial commit: HelpdeskAI"
```

Create a repo on github.com, then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/helpdesk-ai.git
git push -u origin main
```

> **Important:** Make sure `.gitignore` has `node_modules` and `.env` before pushing!

### Step 2: Deploy Database (MongoDB Atlas)

1. Go to [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create free M0 cluster
3. **Network Access** → Add IP → `0.0.0.0/0` (allow all — needed for Railway)
4. **Database Access** → Create user with password
5. **Connect** → **Drivers** → Copy connection string
   - Replace `<password>` with your actual password

### Step 3: Deploy Backend (Railway)

1. Go to [railway.app](https://railway.app) → Sign in with GitHub
2. **New Project** → **Deploy from GitHub repo** → Select your repo
3. Railway will detect it's a Node.js project automatically
4. Click on your deployment → **Variables** tab → Add these:
   ```
   PORT=5000
   MONGO_URI=<your Atlas connection string>
   JWT_SECRET=<your long random string>
   ANTHROPIC_API_KEY=<your Claude API key>
   CLIENT_URL=https://your-app.vercel.app (add this after Step 4)
   ```
5. In **Settings** → set **Root Directory** to `server`
6. Railway gives you a URL like: `https://helpdesk-ai-production.up.railway.app`

Test it: visit `https://your-railway-url.up.railway.app/health` — should show the status message.

### Step 4: Deploy Frontend (Vercel)

1. Go to [vercel.com](https://vercel.com) → Sign in with GitHub
2. **Add New Project** → Import your GitHub repo
3. Set **Root Directory** to `client`
4. Under **Environment Variables** add:
   ```
   VITE_API_URL=https://your-railway-url.up.railway.app/api
   ```
5. Click **Deploy**
6. Vercel gives you: `https://helpdesk-ai-abc123.vercel.app`

### Step 5: Update CORS

Go back to Railway → Variables → Update:
```
CLIENT_URL=https://helpdesk-ai-abc123.vercel.app
```

Trigger a redeploy. Your app is now live! ✅

### Pre-Launch Checklist

```
□ Visit your Vercel URL — does the login page load?
□ Sign up with a new account — does it work?
□ Log in — does the dashboard load?
□ Go to /chat/<your-company-id> — does the customer widget load?
□ Send a test message — does it create a ticket?
□ Open the ticket — do you see the message?
□ Click "AI Suggest Reply" — does it return a suggestion?
□ Mark ticket as resolved — does it work?
□ Open Admin Panel — do you see stats?
□ Add a team member — does it work?
□ View the app on your phone — is it usable?
```

---

## 15. Demo Script — Win the Room

> **Practice this 10 times out loud. Judges have 3 minutes per team.**

### Setup Before Demo

- Have two browser windows open
- Window 1: Your agent dashboard (logged in)
- Window 2: Customer chat widget (`/chat/<your-company-id>`)
- Have demo data ready: at least 5 tickets, some open, some resolved

### The 3-Minute Script

**[0:00–0:30] — The Hook**

"Every small business in India loses customers because their support is broken. They're replying on WhatsApp, email, Instagram DMs — no system. Existing tools like Zendesk cost ₹8,000/month and take weeks to set up. We built HelpdeskAI to fix this."

**[0:30–0:45] — Show the ticket list**

"This is what a support agent sees. Every ticket is already classified — Shipping, Billing, Complaint — AI did that automatically the moment the customer sent their first message. The red dot? That's urgent priority. AI set that too."

**[0:45–1:30] — The Core Demo Loop**

Switch to Window 2 (customer view). Type:
*"Hi, my order #1234 hasn't arrived and it's been 5 days. I really need it by tomorrow."*

Click "Start Chat." Switch to Window 1 (agent view). Refresh.

"A new ticket just appeared. Category: Shipping. Priority: High. It was automatically routed to me — the least-busy agent — without any admin clicking anything."

Click the ticket. Show the conversation. Click **✨ AI Suggest Reply**.

"AI just read the entire conversation and wrote a professional reply in 2 seconds. The agent reviews it, makes any edits, and sends it. One click. Done."

**[1:30–2:00] — Admin Panel**

Navigate to Admin Panel.

"The admin sees all of this from here. Total tickets, open vs resolved, team performance. They can add new agents, deactivate old ones, and see how the AI is performing."

**[2:00–2:30] — The Business Case**

"A typical support agent spends 4 minutes per ticket manually. With HelpdeskAI, that drops to under 60 seconds. 100 tickets a day = 5 hours saved per agent per day. That's either headcount you don't hire, or tickets you handle 5x faster."

"Built on MERN stack with real multi-tenant architecture, role-based access, AI classification, AI routing, AI reply suggestions. Deployed on Vercel + Railway + MongoDB Atlas. Live right now."

**[2:30–3:00] — Close**

"Small businesses can't afford to be slow. HelpdeskAI makes them fast. Thank you."

---

## 16. Requirements Checklist

| Requirement | Implementation | Status |
|-------------|---------------|--------|
| **Authentication System** | JWT login/signup. bcrypt password hashing. Token refresh via interceptors. | ✅ |
| **Database & Security** | MongoDB Atlas. companyId isolation on every query. Helmet.js. Rate limiting. Never trust client companyId. | ✅ |
| **Admin Panel** | Full management: add/deactivate agents, view stats, see all tickets. Role-based access control. | ✅ |
| **State Management** | Zustand (auth/session state, persisted to localStorage). React Query (server data with 30s cache). | ✅ |
| **Responsiveness** | Tailwind CSS responsive utilities. Sidebar, ticket list, and chat widget all work on mobile. | ✅ |
| **Gen AI Integration** | 3 deeply integrated AI features: auto-classify on creation, suggest reply in agent view, FAQ instant answer. AI fails gracefully. | ✅ |
| **Deployment** | Frontend: Vercel. Backend: Railway. Database: MongoDB Atlas. All free tier. | ✅ |
| **Horizontal Scaling (Bonus)** | Stateless JWT (no sessions). MongoDB Atlas auto-scales. Multiple Railway instances work out of the box. | ✅ |
| **Real-world Usability (Bonus)** | Multi-tenant. Customer widget embeddable on any website. No login needed for customers. | ✅ |

---

## 17. Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `CORS policy: blocked` | Backend not allowing your frontend URL | Check `CLIENT_URL` in `.env`. Make sure it exactly matches your Vercel URL (no trailing slash) |
| `Cannot read properties of undefined (reading 'token')` | User not logged in, accessing protected page | Make sure `PrivateRoute` wraps all protected pages in `App.jsx` |
| `jwt malformed` or `Token invalid` | Authorization header format wrong | Make sure axios sends `Bearer <token>`, not just the token alone |
| `MongoServerError: E11000 duplicate key` | Signing up with an email already registered | Show "Email already in use" — your backend already handles this, check the error message display |
| `Cannot GET /api/ai/suggest-reply` | Route not registered in server.js | Make sure `app.use('/api/ai', aiRoutes)` is in server.js |
| Blank page on Vercel | Wrong root directory or build errors | Set root directory to `client` in Vercel settings. Check build logs for errors. |
| `fetch failed` or `Network Error` | Backend URL wrong in frontend `.env` | Check `VITE_API_URL` in Vercel environment variables. Should NOT end with `/` |
| Railway deploy fails | Missing start script | Check `"start": "node server.js"` exists in server/package.json |
| `process.env.ANTHROPIC_API_KEY is undefined` | .env not loaded | Make sure `dotenv.config()` is called BEFORE using any env variables |
| AI returns empty or wrong response | Prompt needs adjustment | Add `console.log` before and after the Claude call to debug |
| Messages not appearing | Wrong ticketId or companyId mismatch | Check browser Network tab: what does the messages API actually return? |

---

## 18. Quick Command Reference

```bash
# ── Backend ──────────────────────────────────────────────────────
cd server
npm install                    # Install dependencies
npm run dev                    # Start backend (with auto-restart)
npm start                      # Start backend (production mode)

# ── Frontend ─────────────────────────────────────────────────────
cd client
npm install                    # Install dependencies
npm run dev                    # Start frontend dev server
npm run build                  # Build for production

# ── Git ──────────────────────────────────────────────────────────
git add .
git commit -m "Your message"
git push

# ── Test API from terminal ────────────────────────────────────────
# Test signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"companyName":"Test Co","name":"Admin","email":"a@test.com","password":"pass123"}'

# Test login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"a@test.com","password":"pass123"}'

# Test health
curl http://localhost:5000/health
```

---

## Team Split — Who Does What

### Day 1

| Person A (Backend) | Person B (Frontend) |
|--------------------|---------------------|
| Steps A1 → A11 | Steps B1 → B9 |
| Setup, models, auth, tickets, messages | React setup, auth store, login/signup, dashboard layout |
| **Checkpoint:** `POST /api/auth/signup` works in Postman | **Checkpoint:** Login redirects to dashboard |

### Day 2

| Person A (Backend) | Person B (Frontend) |
|--------------------|---------------------|
| Steps A12 → A13 | Steps B10 → B13 |
| AI routes, Claude integration, stats endpoint | Tickets list, ticket detail (AI button), admin panel, customer widget |
| **Checkpoint:** AI suggest-reply returns a real response | **Checkpoint:** Full flow works: customer message → ticket → AI reply |

### Day 2 Evening (Together)
- Deploy backend to Railway
- Deploy frontend to Vercel
- End-to-end test on live URLs
- Prepare demo script
- Add 5-10 realistic demo tickets

---

*HelpdeskAI — Built for Build-Pitch-Ship Hackathon 2026*
*Stack: MongoDB + Express + React + Node.js + Claude AI | Deploy: Vercel + Railway + Atlas*

---

> **You've got this.** The technology is straightforward — auth, CRUD, and 3 API calls to Claude. What makes it a product is the story, the polish, and the demo. Start with the backend, test every endpoint before moving on, and deploy on the morning of Day 2 so you have time to fix any issues. Good luck! 🚀
