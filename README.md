# HelpDeskAI

[Open the app](https://helpdeskai-sengaranshika.vercel.app/) · [Try the sample inbox](https://helpdeskai-sengaranshika.vercel.app/#demo) · [View the illustrated overview](Guides/HelpdeskAI_new.pdf)

HelpDeskAI gives a support team one place to answer web chats and email. A **ticket** is one customer problem. A **message** is one part of the conversation. A **workspace** holds one company's staff, tickets, answers and reports.

For example, a customer asks where to find an invoice. HelpDeskAI saves the question, looks for an approved answer and sends billing cases to an admin. A person can take over, reply and mark the case resolved. The customer can then rate the chat.

Built by Teen Titans with React, Express, MongoDB, Socket.IO, Groq and Resend.

## Pick your starting point

| I want to... | Open this |
| --- | --- |
| Set up a team, answer a ticket or read reports | [Support guide](Guides/AI-Support-Platform-Guide.md) |
| Understand the whole system and trace a request through the code | [Architecture and diagrams](Guides/Architecture.md) |
| Find a route, its inputs and who can call it | [API reference](Project/Backend/README.md) |
| Change a screen, icon, theme or animation | [Frontend guide](Project/Frontend/README.md) |
| Connect Groq and Resend, deploy or fix a problem | [Setup and operations](Guides/Operations.md) |
| Explain the project in an interview | [Practice questions and code examples](Guides/HelpDeskAI-Interview-Prep.md) |

## What you can do

| Feature | How it works |
| --- | --- |
| Explore before signup | **Try the demo** shows sample tickets, draft replies and guide answers. The charts use example numbers. The animated chat in **How it works** uses a script. |
| Create a workspace | Signup creates the company and its first admin. Admins add agents, control access and manage the company's settings. |
| Share a chat | Copy a link or embed the chat on a website. Customers need a name and a question. Email is optional. They can attach a file, choose a reply language and return to an active conversation. |
| Handle email | With Resend configured, incoming mail opens or continues a case. Staff and automatic replies on that case go back by email. |
| Find and assign work | Search by name or subject. Filter by status or category. New tickets get a category, priority and suggested owner automatically. Admins can change the owner. |
| Answer common questions | Save FAQs and upload support guides. Groq can help find answers, translate replies, estimate customer mood and draft a staff response. A person reviews drafts before sending. |
| Keep track of time | Set the deadline for a first human reply. Late active tickets become urgent and go to an active admin when available. |
| Follow progress | Live updates keep conversations current. Check counts, response and resolution times, escalations, ratings and first responders. |
| Manage your account | Sign in, sign out, verify email or reset a password. Use light or midnight mode. The landing page respects the device's reduced-motion preference. |

## Email support is live

Send a fictional question to `helpdesk@ostauilkis.resend.app`. It reaches **Kanpur QA Studio mxlcegd8**. The team can see your address and message, so leave out private information. Staff reply from `helpdesk@shivammer.me`. Use **Reply** in your mail app to continue the conversation.

On 13 December 2026, a Gmail message opened a ticket in the live app. Both the automatic acknowledgement and the staff reply reached the Gmail inbox. A separate test account received verification and reset links. Both worked once. The password reset ended the old session and the new password worked.

- [Set up Resend on Railway](Guides/Operations.md#connect-resend) or [follow the message through the code](Guides/Architecture.md#email-and-background-work).
- [Read the full test report](Guides/Test-Results.md) for the live checks, seven local resolution checks, automated tests and remaining limits.

## How the pieces fit

```mermaid
flowchart TD
  Guest["Customer with chat link"] --> UI["React website on Vercel"]
  Team["Admin or agent"] --> UI
  UI -->|Requests| API["Express API on Railway"]
  API -->|Socket.IO refresh| UI
  API <-->|Read and save| DB[("MongoDB")]
  Jobs["Worker inside the API process"] <-->|Pick up pending work| DB
  Jobs -->|Optional AI| Groq["Groq"]
  API -->|Drafts and FAQ checks| Groq
  Jobs -->|Ticket replies| Mail["Resend"]
  API -->|Account links| Mail
  Mail -->|Signed incoming email event| API
  Jobs -->|Notify browsers| API
```

The website presents data. The API checks access and saves changes. A **worker** is code that runs in the background so the customer can see their ticket while assignment and automatic answers are still being prepared. [Follow a chat from click to database](Guides/Architecture.md#one-web-chat-from-start-to-finish).

## Run a copy on your computer

Use Node.js 24 with npm and a running MongoDB instance. MongoDB 7 is a known test version. The commands below use PowerShell. Start both terminals in the repository root. The frontend and backend have separate package files.

### 1. Start the backend

```powershell
Set-Location Project/Backend
npm ci
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `Project/Backend/.env`. Keep any existing settings. Set `MONGO_URI` to your development database, for example `mongodb://127.0.0.1:27017/helpdesk`. Set `JWT_SECRET` to a private random value. For a fresh installation you can generate one locally with this command.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Paste the result into the backend file only. Keep `PORT=5000` and `CLIENT_URL=http://localhost:5173` for local use. Groq and Resend can stay empty for the first run.

```powershell
npm run dev
```

Open [the health check](http://localhost:5000/health). Expect a JSON response with a status and time. A successful response confirms the server started. It says nothing about email delivery or AI availability.

### 2. Start the website

In the second terminal run the following commands.

```powershell
Set-Location Project/Frontend
npm ci
npm run dev
```

Open [the home page](http://localhost:5173/). The development server forwards `/api` and `/socket.io` to port 5000. If a frontend `.env` already points to a hosted server, change `VITE_API_URL` to `/api` and restart Vite before testing locally.

### 3. Try a real conversation locally

1. [Create a workspace](http://localhost:5173/signup). Use a test account.
2. In **Admin Panel → FAQs** add “When are you open?” with the answer “Monday to Friday, 9 am to 5 pm.” Leave FAQ replies enabled.
3. Copy the customer chat link from **Admin Panel**. Open it in a private window and ask exactly the saved question.
4. Check **Tickets** in the admin window. Expect a new case with the customer's message. A direct FAQ match can work with no Groq key.
5. Send a staff reply. The open case becomes **in-progress**. Select **resolved** and submit a star rating from the still-open customer window.
6. Under **Insights & settings**, check the rating count and first human reply time.

## Check your changes

| Folder | Command | What to expect |
| --- | --- | --- |
| `Project/Frontend` | `npm run lint` | Checks JavaScript and JSX against the project's lint rules |
| `Project/Frontend` | `npm run build` | Writes the production website to `dist/` |
| `Project/Backend` | `npm test` | Runs automated tests. The database workflow skips unless `TEST_MONGO_URI` is set. |

See [testing and recovery](Guides/Operations.md#run-the-tests) for the full database check. Use a separate test database server. Keep credentials, guest tokens and customer files out of commits and screenshots.

## Current scope

Web chat and support email are the two ticket channels. One installation connects one incoming email address to one company. Groq and Resend are optional. WhatsApp, payment processing and paid subscriptions are outside the current app. A billing ticket records a question. It cannot issue a refund.
