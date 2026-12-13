# How HelpDeskAI works

[Home](../README.md) · [Website code](../Project/Frontend/README.md) · [API reference](../Project/Backend/README.md) · [Operations](Operations.md)

Start with one rule. **The browser asks for a change, the server checks it, and MongoDB keeps the result.** A live notification tells the browser to ask for the latest data. The browser never needs database credentials.

## Where the app runs

```mermaid
flowchart TB
  Old["Old Render website link"] -->|Preserves path, query and fragment| Site["Vercel serves the React files"]
  Site --> Browser["Browser runs the website"]
  subgraph host["Railway · one Node.js process"]
    Server["server.js"] --> HTTP["Express routes"]
    Server --> Live["Socket.IO"]
    Server --> Work["Background jobs"]
    HTTP --> Models["Mongoose models"]
    Work --> Models
    HTTP --> Live
    Work --> Live
  end
  Browser -->|HTTPS requests under /api| HTTP
  Live -->|Refresh event| Browser
  Models <--> Mongo[("MongoDB")]
  Work --> AI["Groq"]
  HTTP --> AI
  HTTP -->|Account links| Mail["Resend"]
  Work -->|Ticket replies| Mail
  Mail -->|Incoming email event| HTTP
```

Vercel hosts the built website. The location of the API comes from the frontend build setting. The older Render website forwards existing links in [index.html](../Project/Frontend/index.html). The API, live connections and scheduled work share the same server. If that process stops, work waits in the database until processing resumes. The diagram shows the supported integrations. Actual email delivery depends on the [environment settings](Operations.md).

## Code structure

Paths below start at the repository root. Follow the numbers for a useful reading order.

```text
HelpDesk/
  README.md                         Start here
  Guides/                           Operator guides, diagrams and PDF
  Project/
    Frontend/
      index.html                    1. Browser entry and old-link forwarding
      vite.config.js                Development ports and proxy
      vercel.json                   Browser route fallback
      src/
        main.jsx                    2. React, cache, theme and error handling
        App.jsx                     3. Page routes and access checks
        pages/                      4. Screens that send requests
        components/                 Reusable UI, permissions and reports
          GuideDemo/                Scripted marketing example and its kit
        context/                    Light and midnight preferences
        store/authStore.js          Saved staff session
        api/axios.js                5. API address and staff token
        api/live.js                 Live refresh listener
        index.css, motion.css       Shared styles and movement
    Backend/
      server.js                     6. Startup, middleware and route prefixes
      config/db.js                  Opens the database connection
      middleware/                   7. Identity, role and file checks
      routes/                       8. Request handling and AI decisions
      models/                       9. Rules for each kind of stored data
      services/                    10. AI, email, document search, jobs and updates
      test/                         Provider and database tests
```

## Which screens call which files

```mermaid
flowchart LR
  subgraph web["Frontend / src"]
    Entry["main.jsx"] --> App["App.jsx"]
    App --> Public["Landing.jsx"]
    App --> Login["Login, Signup, Account"]
    App --> Chat["CustomerChat.jsx"]
    App --> Guard["PrivateRoute"] --> Dash["Dashboard and Sidebar"]
    Dash --> Queue["Tickets and TicketDetail"]
    Dash --> Admin["AdminPanel and Workspace"]
  end
  subgraph backend["Backend / routes"]
    AU["auth.js and account.js"]
    TM["tickets.js and messages.js"]
    AI["ai.js"]
    US["users.js"]
    WS["workspace.js"]
  end
  Login --> AU
  Dash --> AU
  Chat --> TM
  Chat -->|Rating| WS
  Queue --> TM
  Queue -->|Draft| AI
  Queue -->|Owner list for admins| US
  Admin --> US
  Admin --> WS
  Public --> Sample["GuideDemo and in-page sample data"]
```

The arrows group requests by screen. The shared Axios client adds a staff token. Guest chat uses a separate client and a ticket-specific token. Both use the same API address. The landing page's example inbox and walkthrough do not call a model or create records.

## One web chat from start to finish

```mermaid
sequenceDiagram
  participant C as CustomerChat
  participant A as Express
  participant D as MongoDB
  participant W as Worker
  participant S as Staff dashboard
  C->>A: POST /api/tickets with first message
  A->>D: Check company, create ticket and message
  A-->>C: 201 with ticket ID and private guest token
  A-->>S: Refresh signal
  par Pick owner
    W->>D: Claim routeAt and save classification and owner
  and Prepare response
    W->>D: Claim jobAt and read FAQ, guides and history
    W->>D: Save mood and eligible automatic reply
  end
  W-->>C: Refresh signal
  C->>A: GET new messages after last ID
  S->>A: GET assigned tickets and conversation
  S->>A: POST /api/messages with staff reply
  A->>D: Save reply, first responder and time
  A-->>C: Refresh signal
  S->>A: PATCH ticket status to resolved
  C->>A: POST one rating
```

1. [CustomerChat.jsx](../Project/Frontend/src/pages/CustomerChat.jsx) reads the company from the link. The first 80 characters become the subject. The full text is sent as `firstMessage` with `saveFirstMessage: true`.
2. [tickets.js](../Project/Backend/routes/tickets.js) checks the company, generates a guest token and sets the deadline. It saves the first message before responding. If the message write throws, the handler tries to remove the new ticket. These are separate writes, so this cleanup cannot cover every interruption.
3. [jobs.js](../Project/Backend/services/jobs.js) picks up two kinds of work independently. A case can briefly show its default category or no owner. A later routing result only updates a ticket whose owner is still empty.
4. [live.js](../Project/Backend/services/live.js) sends `refresh` to a company room and a ticket room. [Dashboard.jsx](../Project/Frontend/src/pages/Dashboard.jsx) marks cached data as stale. The guest requests messages after the last seen ID, removes duplicates and reads the status header.
5. [messages.js](../Project/Backend/routes/messages.js) checks the staff member's access. It saves the reply, records the first responder once and moves an open case to in-progress.
6. [workspace.js](../Project/Backend/routes/workspace.js) accepts one rating for a finished ticket with the correct guest token. It also builds all-time reports.

## What the database stores

```mermaid
erDiagram
  COMPANY ||--o{ USER : employs
  COMPANY ||--o{ TICKET : owns
  COMPANY ||--o{ MESSAGE : owns
  USER o|--o{ TICKET : assignedTo
  USER o|--o{ TICKET : firstResponder
  TICKET ||--o{ MESSAGE : contains
  COMPANY {
    ObjectId _id PK
    string name
    object settings
    array articles
    number slaMinutes
  }
  USER {
    ObjectId _id PK
    ObjectId companyId FK
    string role
    boolean isActive
    number sessionVersion
  }
  TICKET {
    ObjectId _id PK
    ObjectId companyId FK
    ObjectId assignedTo FK
    ObjectId firstResponder FK
    string status
    string channel
    date dueAt
    date routeAt
    number rating
  }
  MESSAGE {
    ObjectId _id PK
    ObjectId companyId FK
    ObjectId ticketId FK
    string sender
    string content
    object attachment
    date jobAt
    string delivery
  }
```

A double bar means one. A circle and a fork mean zero or many. A ticket can have no owner yet. The diagram shows selected fields. **PK** marks the record ID and **FK** marks a reference stored by the app. MongoDB does not enforce those links like a SQL foreign key.

| Model | Important details |
| --- | --- |
| [Company](../Project/Backend/models/Company.js) | Holds FAQs in `settings.faqList`, the AI switch, article text and the response target. |
| [User](../Project/Backend/models/User.js) | Staff only. Stores a password hash, email verification state, session version and temporary link hashes. |
| [Ticket](../Project/Backend/models/Ticket.js) | Holds guest details, status, channel, owner, priority, category, language, mood, timestamps, rating and routing work. The owner can differ from the first responder. |
| [Message](../Project/Backend/models/Message.js) | One entry by a customer, staff member or AI. A file is embedded in the message. Source IDs help avoid repeat inserts. Pending work and delivery status live here too. |

## Who can read a case

```mermaid
flowchart TD
  Request["Request for a ticket"] --> Kind{"Staff or guest?"}
  Kind -->|Staff| Verify["Verify signed token and active account"]
  Verify --> Role{"Current role and session valid?"}
  Role -->|No| Reject["Deny access"]
  Role -->|Yes| Scope["Match company ID"]
  Scope --> Agent{"Agent?"}
  Agent -->|Yes| Own["Also match assignedTo"]
  Agent -->|No| Admin["Admin sees company's cases"]
  Kind -->|Guest| Guest["Match ticket ID and private guest token"]
  Own --> Read["Return matching records only"]
  Admin --> Read
  Guest --> Read
```

[auth.js](../Project/Backend/middleware/auth.js) builds the staff database filter with `ticketScope`. [roleCheck.js](../Project/Backend/middleware/roleCheck.js) limits administrative actions. An admin-only page in React is a navigation convenience. The server enforces access even when a request comes from another client.

## Routing and automatic answers

```mermaid
flowchart TD
  New["New ticket"] --> Classify["Groq or local keyword rules"]
  Classify --> Risk{"High, urgent, billing or complaint?"}
  Risk -->|Yes| Admin["Try an active admin"]
  Risk -->|No| Pool{"Active agents available?"}
  Pool -->|Yes| Agent["Choose fewest active cases"]
  Pool -->|No| Admin
  New --> Message["New customer message"]
  Message --> Allowed{"AI on and waiting for staff on an open case?"}
  Allowed -->|No| Manual["Staff handle the conversation"]
  Allowed -->|Yes| FAQ{"Saved FAQ matches?"}
  FAQ -->|Yes| Saved["Use the saved answer"]
  FAQ -->|No| Docs{"Guide answer with matching quote?"}
  Docs -->|Yes| Article["Show answer and file name"]
  Docs -->|No| Handoff["Say a person will review it"]
  Article --> Check["Check latest message and first human reply before saving"]
  Saved --> Check
  Handoff --> Check
```

[ai.js](../Project/Backend/routes/ai.js) holds both HTTP handlers and functions used by the worker. [groq.js](../Project/Backend/services/groq.js) sends model requests. [knowledge.js](../Project/Backend/services/knowledge.js) ranks passages by shared terms, checks quotes, translates when appropriate and estimates sentiment. A handoff message does not itself change the owner. Routing and escalation handle ownership.

## Verification and password reset

These requests use [account.js](../Project/Backend/routes/account.js) and [Account.jsx](../Project/Frontend/src/pages/Account.jsx). They send a private link straight to the user without creating a support ticket.

```mermaid
sequenceDiagram
  participant U as Staff member
  participant A as Account API
  participant D as MongoDB
  participant R as Resend
  U->>A: Verify email or request a reset
  A->>D: Save a hash and a 30 minute deadline
  A->>R: Send a link to the registered address
  R->>U: Deliver the email
  U->>A: Submit the link token through the account page
  A->>D: Check the hash and deadline and remove the used token
  alt Password reset
    A->>D: Save new password hash and end old sessions
  else Verification
    A->>D: Mark email verified
  end
  A-->>U: Show the result
```

The database changes for a successful confirmation happen together. A hash is a one-way fingerprint of a value. Only the original link contains the usable token. [See the live tests](Test-Results.md).

## Email and background work

```mermaid
sequenceDiagram
  participant R as Resend
  participant I as inbound.js
  participant D as MongoDB
  participant J as jobs.js
  participant M as channels.js
  R->>I: Signed email.received event
  I->>I: Verify original request bytes
  I->>R: Retrieve message by email ID
  I->>I: Check sender and destination
  I->>D: Find active email case or create it
  I->>D: Store message once using sourceId
  Note over D,J: A staff or AI reply on an email ticket is pending
  J->>D: Claim outgoing message
  J->>M: Send text with stable message key
  M->>R: Submit email
  J->>D: Mark sent, retry later or mark failed
```

In the [live configuration](Operations.md#connect-resend), Resend sends account-wide receiving events to Railway. Only messages addressed to `MAIL_REPLY_TO` from eligible senders enter the workspace chosen by `EMAIL_COMPANY_ID`. The Gmail test reached that workspace. A second test addressed elsewhere returned HTTP 200 and left the ticket count unchanged.

Staff use [TicketDetail.jsx](../Project/Frontend/src/pages/TicketDetail.jsx) to submit a reply. [messages.js](../Project/Backend/routes/messages.js) saves it and [jobs.js](../Project/Backend/services/jobs.js) sends it through Resend. The customer sees `MAIL_FROM` as the sender. The mail app uses `MAIL_REPLY_TO` for the next reply.

- [inbound.js](../Project/Backend/routes/inbound.js) matches an active email case by company, channel and sender. Changing the subject alone does not split a thread. Web chat and email remain separate.
- [channels.js](../Project/Backend/services/channels.js) sends outgoing messages. Account links go directly through this helper. Ticket replies have a saved job and retry state.
- Every half second the worker checks for routing and message work if fewer than eight tracked tasks are active. Claiming a job pushes its due time two minutes ahead. A crash leaves it available again after that time. A thrown error schedules delays of 10, 20, 40 and 80 seconds before the fifth attempt. Model failures normally return a fallback immediately.
- Every 30 seconds the worker checks up to 100 overdue, active, unanswered cases. With an active admin available, it records an escalation and assigns urgent priority. See [how deadlines work](AI-Support-Platform-Guide.md#read-the-reports).

## Where to change behavior

| Requested change | Start here | Check next |
| --- | --- | --- |
| Add a category | `models/Ticket.js` | Classification rules and prompts in `routes/ai.js`, filters in `Tickets.jsx`, category badges and tests |
| Change file limits | `middleware/attachment.js` | `Files.jsx`, JSON body limits, help text and upload tests |
| Change how work is shared | `classifyAndRouteTicket` in `routes/ai.js` | Deactivation in `users.js`, escalation in `jobs.js` and assignment in `tickets.js` |
| Add a report | `routes/workspace.js` | `components/Workspace.jsx` and refresh keys in `Dashboard.jsx` |
| Add an email channel setting | `routes/inbound.js` and `services/channels.js` | Backend `.env.example`, signature handling in `server.js` and workflow tests |

The current design uses one server process for live events. Running multiple copies would require a way to share events. Counting case loads and assigning an owner are separate steps, so two simultaneous cases can choose the same agent. These are useful limits to discuss before scaling.
