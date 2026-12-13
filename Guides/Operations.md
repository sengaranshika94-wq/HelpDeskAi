# Run, connect and troubleshoot HelpDeskAI

[Local setup](../README.md#run-a-copy-on-your-computer) · [Support guide](AI-Support-Platform-Guide.md) · [Architecture](Architecture.md) · [Server API](../Project/Backend/README.md)

## Choose the smallest setup you need

| Goal | What you need |
| --- | --- |
| Explore the sample dashboard | The website alone |
| Create a company and handle web chat | Website, running API, MongoDB and a private signing secret |
| Use direct FAQ answers | Web chat with the company switch enabled and a matching FAQ |
| Use model-based answers, drafts and translation | Add Groq and keep the company switch enabled |
| Send verification and reset links | Add Resend sending credentials and the correct website address |
| Receive and answer support email | Add receiving, a company mapping and a signed webhook as well |

## Environment settings

Copy the [backend example](../Project/Backend/.env.example) for local development. In production, use the backend host's private variables. Restart the backend after changes. Do not paste actual keys into documentation or browser code.

| Backend name | Purpose |
| --- | --- |
| `MONGO_URI` | Connection string for the correct MongoDB database. Required. Use different databases for development, test and production. |
| `JWT_SECRET` | Private signing key for staff sessions. Required. Use a fresh value per environment. Changing it invalidates existing staff tokens. |
| `CLIENT_URL` | Exact website origin, such as `http://localhost:5173`. Used for browser access, chat redirects, live updates and emailed account links. Omit the trailing slash. |
| `PORT` | API listening port. Defaults to 5000. Use the port assigned by the host when supplied. |
| `GROQ_API_KEY` | Optional model access key |
| `GROQ_MODEL` | Defaults to `openai/gpt-oss-20b`. The configured model must accept JSON object responses. |
| `RESEND_API_KEY` | Resend access for sending. Incoming support mail also needs permission to fetch received messages. |
| `MAIL_FROM` | Approved sender address used for account links and ticket replies |
| `MAIL_REPLY_TO` | Receiving address that customers reply to. Incoming events must include this destination. |
| `EMAIL_COMPANY_ID` | The target workspace ID from **Admin Panel → Copy ID** |
| `RESEND_WEBHOOK_SECRET` | Signing secret for this installation's inbound event endpoint |
| `TRUST_PROXY` | Optional. Set to `1` only for a deployment with one trusted proxy in front of the app. The server already assumes one hop when `RENDER` or `RAILWAY_ENVIRONMENT` is set. |
| `NODE_ENV` | Runtime label also reported by the health route. Use `production` on the live host. |
| `TEST_MONGO_URI` | Test shell only. Enables the full workflow test. Use a disposable test server. |

The [frontend example](../Project/Frontend/.env.example) contains `VITE_API_URL`. Locally it is `/api`. For separate hosts use the public API address ending in `/api`. Rebuild the website when changing this value. Everything in the frontend build should be safe for visitors to see.

## Connect Groq

1. Set the key and, if needed, the model on the backend. Restart the server.
2. Enable **FAQs → Enable FAQ replies, Groq classification and drafts** for the company.
3. Upload a small public TXT file under **Insights & settings**. For example, write “Demo lamps have a replacement window of 21 days.” Use a question without a matching FAQ. Ask “What is the replacement window for demo lamps?”
4. Look for the answer and file name. Open the ticket as staff and try **Draft reply**. Review the result before sending it. A direct FAQ match alone does not show that the model ran.

The model helper waits up to eight seconds per call. A missing key, failed call or invalid JSON leads to a local fallback. Staff drafts can use up to 20 recent messages, 30 FAQs and selected document excerpts. For a customer FAQ choice, the model can see the first 30 questions and up to 10 recent messages.

The document search reads up to 1,000 characters per passage, advancing by 800 so neighboring passages overlap. It scores shared words and keeps up to three passages. If no words match, it can try an English translation of the query. An automatic document answer needs a matching quote of at least eight characters. Staff drafts require human review.

## Connect Resend

### Live settings checked on 13 December 2026

The production service is `helpdesk-api` on Railway. Resend already accepts incoming mail on its own domain under **Emails → Receiving**. We used that address directly. We made no DNS changes to the sending domain and did not create a separate custom-domain inbox.

| Railway setting | What this deployment uses |
| --- | --- |
| `MAIL_FROM` | `helpdesk@shivammer.me` on the verified sending domain |
| `MAIL_REPLY_TO` | `helpdesk@ostauilkis.resend.app` for new questions and replies |
| `EMAIL_COMPANY_ID` | The company ID shown in **Admin Panel** for **Kanpur QA Studio mxlcegd8** |
| `CLIENT_URL` | `https://helpdeskai-sengaranshika.vercel.app` for account links |
| `RESEND_API_KEY` | Private backend key with permission to send and read received messages |
| `RESEND_WEBHOOK_SECRET` | Private signing secret for the endpoint below. This is different from the API key. |

In **Resend → Webhooks**, the enabled endpoint is `https://helpdesk-api-production-b7bb6083.up.railway.app/api/inbound/email`. It subscribes to `email.received`. The event tells the server that mail arrived. The server fetches the message and checks who it was sent to before creating a ticket.

For a new deployment, use your own addresses, workspace ID, website and API host. Changing the company ID changes who sees future support mail. Check the destination with a fictional message before sharing it. Keep both secrets in Railway. Never paste them into the frontend, a screenshot or a Git commit.

The [test report](Test-Results.md) records what reached Gmail and what happened to mail sent to a different address.

### Account links

1. Configure an approved sender. Set `RESEND_API_KEY`, `MAIL_FROM` and `CLIENT_URL` on the backend.
2. Restart the server. Use a test account you control. Select **Verify email** and check that the link opens the correct site's `/account` screen.
3. Use **Forgot password?** with that test account. A generic response protects account privacy. Use the newest message. A reset ends prior sessions for that user.

### Support inbox

1. Enable receiving for the chosen address in Resend. Follow the domain instructions for that address. Set `MAIL_REPLY_TO` and copy the intended company's ID into `EMAIL_COMPANY_ID`. One backend configuration maps one receiving address to one company.
2. Create an `email.received` webhook for `https://YOUR-API-HOST/api/inbound/email`. A webhook is a request Resend sends to the backend when mail arrives. Use the public backend address. Save that endpoint's signing secret as `RESEND_WEBHOOK_SECRET`.
3. Ensure the backend can fetch incoming mail and send replies. Restart it. The proxy must preserve the original request body and signature headers.
4. With a test sender you control, check that a message reaches the right company's queue. Reply from that case. Confirm delivery in the test mailbox. A second message from the same sender joins the active email case. A new message after closure starts another case.

[The handler](../Project/Backend/routes/inbound.js) verifies the signature, retrieves the message and checks the recipient. It skips unrelated events, the configured sender and reply addresses, invalid senders and repeated IDs. It uses text first, then HTML with tags stripped, then the subject. It skips attachments. A 200 response can mean an event was intentionally ignored.

Provider references for operators include [receiving email](https://resend.com/docs/dashboard/receiving/get-email-content), [webhook signatures](https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests) and [sending email](https://resend.com/docs/api-reference/emails/send-email).

## Deploy the two services

```mermaid
flowchart LR
  Repo["GitHub repository"] --> Web["Project/Frontend"]
  Repo --> API["Project/Backend"]
  Web --> Build["Vercel builds dist"]
  API --> Run["Railway runs server.js"]
  Build -->|Browser uses VITE_API_URL| Run
  Run -->|CLIENT_URL for links and allowed origin| Build
  Run --> Database[("MongoDB")]
```

1. **Database.** Make the intended MongoDB database reachable from the API host. Keep its connection string on that host. Plan backups before handling real requests.
2. **API.** Use `Project/Backend` as the service root. Install with `npm ci`, start with `npm start` and use `/health` for the health check. Configure database, signing key and the production website origin. Keep the process running for jobs and live updates.
3. **Website.** Use `Project/Frontend` as the Vercel root, build with `npm run build` and publish `dist`. Set `VITE_API_URL` to the API's HTTPS origin plus `/api`. The rewrite in `vercel.json` supports direct page visits.
4. **Check both directions.** The API allows the exact frontend origin in `CLIENT_URL`. Socket.IO uses the API origin with `/socket.io`. The old Render hostname forwards links to the current Vercel hostname through `index.html`. Update that mapping if the website moves.
5. **Verify.** Open the homepage, reload `/login`, check `/health`, then run the two-window test in a dedicated test workspace. Check deep links, a live reply and reports. Recheck optional services only if configured.

## Run the tests

In PowerShell from the repository root, use a separate local test MongoDB server for the database checks.

```powershell
Set-Location Project/Backend
npm ci
$env:TEST_MONGO_URI = "mongodb://127.0.0.1:27017"
npm test
Remove-Item Env:TEST_MONGO_URI
Set-Location ../Frontend
npm ci
npm run lint
npm run build
```

- [ai.test.js](../Project/Backend/test/ai.test.js) checks model requests, fallback behavior, guide evidence and language choices.
- [workflow.test.js](../Project/Backend/test/workflow.test.js) uses a temporary database and removes it. It exercises team access, tickets, assignment, messages, attachments, ratings, deadlines, session changes and simulated email. Without the test address it reports a skipped test.
- Provider responses are simulated. These tests do not prove that your live keys, receiving domain or final email delivery work.
- For UI changes run the [browser checklist](../Project/Frontend/README.md#build-and-review). Lint and build alone cannot show that a conversation works.

## Troubleshooting

| Symptom | First check | Next check |
| --- | --- | --- |
| API will not start | Check `MONGO_URI` and `JWT_SECRET` in the backend environment. | Check database access and the listening port. |
| Home page works but login fails | Inspect the request URL in the browser Network panel. | Compare `VITE_API_URL` and `CLIENT_URL`. Rebuild after frontend changes. |
| Guest chat opens an empty session | Check the company link and saved browser session. | Look at the guest message read and status. Finished chats clear local session data. |
| Agent cannot see a case | Confirm the current owner, role and company. | Clear search and status filters. Check whether an admin took the case after escalation. |
| Live replies appear late | Look for a connection on `/socket.io` and check the allowed origin. | Verify API reads and periodic refresh. Check that the host is awake. |
| No automatic reply | Confirm the case is open, no person has replied and the switch is on. | Check the worker and the model settings. Try a direct FAQ match. |
| No reset email | Check sender, key, correct active account and spam folder. | Check provider logs. Request a fresh link if expired. |
| No email ticket | Check event type, destination and company ID. | 400 suggests signature issues, 502 a message retrieval problem and 503 missing settings. |
| Email stays pending or fails | Check that the worker is running and the sender is allowed. | Review provider logs before sending again. Interrupted jobs can resume after two minutes. |
| Tests pass too quickly | Look for a skipped database test. | Set `TEST_MONGO_URI` in the same shell and rerun. |

When collecting logs, record the time, route and status. Remove message text, passwords, private links, database addresses and tokens before sharing.

## Before a demo

Use a test workspace and separate browser sessions for the admin, agent and customer.

1. Upload a public TXT guide with a made-up pickup phrase. Ask for the phrase without including it in the question. Check both the answer and the source filename. This check needs Groq.
2. Paste **Copy embed code** into a page on another site. Send a chat with a small TXT file. Reload the host page and check that the conversation returns. Download the file as staff and compare it with the original. Repeat in the other direction.
3. Open an active ticket assigned to an agent. Go to **Admin Panel**, choose **Team** and pause that agent. Return to the ticket through **Tickets** without reloading. The name and dropdown should both show the admin who paused the agent. Reactivate the test agent.
4. On a fresh ticket, send a reply and immediately choose **resolved** once. Check the customer sees the reply and rating buttons. Reload the staff view and confirm the ticket stays resolved. Repeat as the other staff role.
5. With a receiving test mailbox, request verification and password reset separately. Check that each link works once. Send a question to the configured support inbox and confirm a reply arrives in the mailbox. Automated tests simulate the email provider, so they cannot prove delivery.
