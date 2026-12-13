# HelpDeskAI server and API

[Root setup](../../README.md) · [Architecture](../../Guides/Architecture.md) · [Configuration and tests](../../Guides/Operations.md) · [Website](../Frontend/README.md)

An API is the set of requests the website can make to the server. **GET** reads data, **POST** creates something or asks for an action, **PATCH** changes selected fields and **DELETE** removes a record. The local server listens on `http://localhost:5000`.

## Start here

Run `npm ci` in this folder, set `MONGO_URI` and `JWT_SECRET` in a local `.env` based on [.env.example](.env.example), then use `npm run dev`. Use `npm start` to run without the development file watcher. Run `npm test` to check the backend. See [database testing](../../Guides/Operations.md#run-the-tests) to include the full workflow.

[server.js](server.js) checks required settings, opens MongoDB through [config/db.js](config/db.js), prepares Express and starts the HTTP server. It attaches Socket.IO and starts the worker on the same process.

```mermaid
flowchart TD
  Incoming["Request"] --> Common["Helmet and browser origin policy"]
  Common --> Type{"Signed inbound email?"}
  Type -->|Yes| Raw["Raw body, then inbound.js"]
  Type -->|No| JSON["JSON parser and API request limits"]
  JSON --> Access{"Access required?"}
  Access -->|Staff| Token["auth.js checks current user"]
  Token --> Role["roleCheck.js for admin tasks"]
  Token --> Handler["Route handler"]
  Role --> Handler
  Access -->|Guest or public| Handler
  Handler --> Db["Models and services"]
  Raw --> Db
  Db --> Response["HTTP response and refresh when needed"]
```

## Request rules

- Paths in the tables include the full prefix. Replace `:id`, `:companyId` and `:ticketId` with actual record IDs. Use `Content-Type: application/json` for normal request bodies.
- **Public** needs no staff login. **Guest** requires the matching ticket's secret. Send `X-Guest-Token` on reads and `guestToken` in the JSON body on writes. Avoid placing secrets in URLs.
- **Staff** means an active agent or admin with `Authorization: Bearer <token>`. The signed login token lasts seven days. [auth.js](middleware/auth.js) checks the active user, company, role and session version. Agents are limited to assigned cases. Admins work within their own company.
- **Admin** adds the [role check](middleware/roleCheck.js). The server decides access, regardless of which controls the website shows.
- The general API limits are 600 GET requests per minute and 600 other requests per 15 minutes per client. Account actions share an additional 10-request limit per 15 minutes. The inbound webhook uses a separate path before these limits.

## Entry points

| Request | Access | Result |
| --- | --- | --- |
| `GET /health` | Public | Running status, timestamp and environment |
| `GET /places/:companyId` | Public | Redirect to the website's customer chat |
| `GET /chat/:companyId` | Public | Same redirect for a chat link opened on the backend |

## Staff accounts

[auth.js](routes/auth.js) handles sign-in. [account.js](routes/account.js) handles emailed links.

| Request | Access | Inputs and result |
| --- | --- | --- |
| `POST /api/auth/signup` | Public | `companyName, name, email, password`. Creates a company and its admin. Returns 201 with `token, user, company`. |
| `POST /api/auth/login` | Public | `email, password`. Returns a token and staff details for an active account. |
| `GET /api/auth/me` | Staff | Current profile including verification state |
| `POST /api/account/forgot` | Public | `email`. Generic response when mail is configured, even for an unknown address. |
| `POST /api/account/verify` | Staff | Requests a verification link for the signed-in user |
| `POST /api/account/confirm` | Link holder | `purpose` of `verify` or `reset`, plus `token`. Reset also requires `password` of at least eight characters. |

Passwords use bcrypt with cost 12. Link tokens are random and expire after 30 minutes. The database stores their SHA-256 hashes. Confirmation clears that link. Reset also marks the email verified and advances the session version so older staff tokens fail.

## Tickets and messages

See [tickets.js](routes/tickets.js), [messages.js](routes/messages.js) and the [attachment checks](middleware/attachment.js).

| Request | Access | Inputs and result |
| --- | --- | --- |
| `POST /api/tickets` | Public | `companyId, customerName, subject`. Optional `customerEmail, language, firstMessage, saveFirstMessage, attachment`. Returns 201 with the case and guest token. |
| `GET /api/tickets/customer/session/:id` | Guest | Checks access and returns selected session details. The web client can also resume directly through the message read. |
| `GET /api/tickets` | Staff | Optional `search, status, category, priority, page`. Returns up to 100 newest matching records. Pages start at 1. `X-Has-More` tells the caller whether to continue. |
| `GET /api/tickets/:id` | Staff | One visible ticket and selected owner details |
| `PATCH /api/tickets/:id` | Staff | Accepts `status, priority, category`. Only admins may set `assignedTo` to an active teammate's ID or `null`. Returns the updated case. |
| `DELETE /api/tickets/:id` | Admin | Removes the ticket and then related messages. No undo in the app. |
| `GET /api/messages/ticket/:ticketId` | Staff | Conversation for a visible case |
| `POST /api/messages` | Staff | `ticketId, content` and optional web attachment. Returns 201. First staff reply records the person and time. |
| `POST /api/messages/customer` | Guest | `ticketId, companyId, guestToken, content` and optional attachment. A finished case returns 409. |
| `GET /api/messages/customer/:ticketId` | Guest | Optional `after` message ID. Reads up to 100 entries in ID order. Check `X-Ticket-Status` and continue after the last ID for a full batch. |

Ticket search matches customer name or subject without regard to case. Subjects have a 200-character limit and messages a 5,000-character limit. The website exposes status and category filters. Priority filtering and permanent ticket deletion are API features.

### Try the first message locally

With a local test workspace, run this in PowerShell. It creates one real test ticket. The example keeps the secret in a variable and prints only the subject and status.

```powershell
$base = "http://localhost:5000/api"
$company = Read-Host "Local test company ID from Admin Panel"
$body = @{
  companyId = $company
  customerName = "Demo customer"
  subject = "Opening hours"
  firstMessage = "When are you open?"
  saveFirstMessage = $true
} | ConvertTo-Json
$case = Invoke-RestMethod -Method Post -Uri "$base/tickets" -ContentType "application/json" -Body $body
$case | Select-Object subject, status
$headers = @{ "X-Guest-Token" = $case.guestToken }
Invoke-RestMethod -Uri "$base/messages/customer/$($case._id)" -Headers $headers
```

The ticket can arrive before the automatic answer. Read the conversation again after a few seconds. Older clients may omit `saveFirstMessage` and send a separate customer message. Sending both forms for the same first message creates a duplicate.

A web attachment has `name` and `data` fields. The data is a Base64 string without a data URL prefix. The server checks the type, bytes, name and size. File names cannot contain path separators or exceed 150 characters. The current email reply route accepts text only.

## People and FAQs

See [users.js](routes/users.js). Admin actions use the company from the signed-in account.

| Request | Access | Inputs and result |
| --- | --- | --- |
| `GET /api/users` | Admin | Company staff for team management and the owner picker |
| `POST /api/users` | Admin | `name, email, password`. Optional `role` defaults to agent. Returns 201. |
| `PATCH /api/users/:id` | Admin | `name, role, isActive`. Disabling moves active cases to the acting admin. Self-disable and self-demotion are blocked. |
| `GET /api/users/stats` | Admin | Ticket and category counts, active agents, recent cases and AI switch |
| `GET /api/users/faqs` | Staff | Saved questions and answers |
| `POST /api/users/faqs` | Admin | Add a nonempty `question` and `answer` |
| `DELETE /api/users/faqs/:index` | Admin | Remove the item by zero-based position. Refresh the list before choosing an index. |
| `PATCH /api/users/settings/ai` | Admin | Boolean `aiEnabled` controls automatic answers, model use and drafts |

## Workspace and feedback

See [workspace.js](routes/workspace.js). The guest rating route is mounted before the admin checks.

| Request | Access | Inputs and result |
| --- | --- | --- |
| `POST /api/workspace/rating/:id` | Guest | `guestToken, rating`. One whole number from 1 to 5 per resolved or closed case. A repeat returns 409. |
| `GET /api/workspace` | Admin | All-time averages in milliseconds, counts, first-responder groups, target and article names with IDs |
| `PATCH /api/workspace/sla` | Admin | Integer `minutes` from 1 through 43,200 for future tickets |
| `POST /api/workspace/articles` | Admin | `title` up to 200 characters and nonempty `text` up to 100,000. Maximum 25 documents. Returns 201. |
| `DELETE /api/workspace/articles/:id` | Admin | Remove an article from this company's collection. Returns 204. |

## AI and incoming email

[ai.js](routes/ai.js) exports routes and functions called directly by [jobs.js](services/jobs.js). The normal chat flow does not need to call a second endpoint to save an automatic reply.

| Request | Access | Inputs and result |
| --- | --- | --- |
| `POST /api/ai/classify` | Staff | `subject, firstMessage`. Returns category and priority without changing a ticket. |
| `POST /api/ai/suggest-reply` | Staff | `ticketId`. Returns a draft for review. Disabled AI returns 409. |
| `POST /api/ai/faq-check` | Public | `companyId, customerMessage`. Returns `answered` and an optional saved reply. |
| `POST /api/ai/customer-reply` | Guest | `ticketId, companyId, guestToken, customerMessage`. Computes a reply or null without saving it. |
| `POST /api/inbound/email` | Resend signature | Verifies the original payload, fetches the email, checks the destination and stores eligible messages. See [email setup](../../Guides/Operations.md#connect-resend). |

## Check an email from start to finish

Use the [Railway settings](../../Guides/Operations.md#connect-resend) and [live test results](../../Guides/Test-Results.md). All six mail and website settings belong on the backend.

| Step | Code and expected result |
| --- | --- |
| Receive | [server.js](server.js) passes the original request bytes to [inbound.js](routes/inbound.js). Resend signs the event. A missing or invalid signature returns 400 when configured. |
| Filter | The handler fetches the email by ID and checks its recipient against `MAIL_REPLY_TO`. A different recipient can receive a 200 acknowledgement without a ticket. |
| Save | `EMAIL_COMPANY_ID` selects the workspace. The sender identifies an active email case there. The provider message ID prevents a repeat event from adding the same message twice. |
| Reply | [messages.js](routes/messages.js) saves the staff response. [jobs.js](services/jobs.js) runs the delivery task. [channels.js](services/channels.js) sends from `MAIL_FROM` with the support reply address. Check the recipient's inbox to prove delivery. |
| Verify or reset | [account.js](routes/account.js) sends a one-use link built from `CLIENT_URL`. The matching code expires after 30 minutes. A successful reset changes the session version, so a previous login stops working. |

If a customer reports missing mail, check the Resend event, the ticket and the receiving mailbox in that order. Keep tokens, signatures and full email contents out of logs.

## Reading errors

| Code | What to check |
| --- | --- |
| 400 | Required fields, supported attachment, link validity or webhook signature |
| 401 | Staff token, active account, current role and session version |
| 403 | The caller lacks permission, for example an agent changing ownership |
| 404 | Wrong route, missing case, company mismatch or case outside the caller's scope |
| 409 | Finished chat, repeated rating, disabled drafts or full article list |
| 429 | Too many requests in the current time window |
| 500 | Check backend logs. Some malformed IDs and validation failures reach a generic error handler. |
| 502 or 503 | Inbound email retrieval failed or required mail settings are missing |

Some routes return a JSON `message`, others a plain HTTP status. Check the status first. Avoid printing full requests, passwords, tokens or customer conversations when debugging.
