# HelpDeskAI

One inbox for customer chat and support email. Each new conversation becomes a ticket. HelpDeskAI assigns it to a team member, checks your FAQs and support documents, and helps staff write replies.

Built by Teen Titans with React, Express, MongoDB, Socket.IO, Groq and Resend.

## Explore the app

Open [HelpDeskAI](https://helpdeskai-sengaranshika.vercel.app/) and choose **Try the demo** to explore sample tickets and suggested replies. The demo uses made-up data. Choose **Get started** to create a workspace or **Log in** to open an existing one. Staff can switch between light and midnight themes in the sidebar.

## Run locally

Use Node.js 24 and MongoDB 7 or newer. Start MongoDB and open two PowerShell windows in the HelpDesk folder.

1. For a new installation, copy `Project/Backend/.env.example` to `Project/Backend/.env`. If the file already exists, keep your settings. Set `MONGO_URI` to the database address and `JWT_SECRET` to a private random value.
2. Start the backend in the first window.

```powershell
Set-Location Project/Backend
npm ci
npm run dev
```

3. Check the [server health page](http://localhost:5000/health). Start the website in the second window.

```powershell
Set-Location Project/Frontend
npm ci
npm run dev
```

4. Open [Create workspace](http://localhost:5173/signup). The first user becomes the company admin.

## Try it

- In **Admin Panel**, add an agent under **Team** and a question and answer under **FAQs**.
- Copy the chat link and open it in a private window. Send a question with a screenshot.
- In the staff window open **Tickets**, reply and mark the case resolved.
- Rate the conversation in the customer window. Check **Admin Panel → Insights & settings** for the results.

## Optional services

Add settings to the backend environment and restart the server. Keep keys private.

| Feature | Settings |
| --- | --- |
| AI replies, language support and sentiment | Set `GROQ_API_KEY`. The default `GROQ_MODEL` is `openai/gpt-oss-20b`. |
| Account verification and password reset | Set `RESEND_API_KEY`, `MAIL_FROM` and `CLIENT_URL`. |
| Incoming support email | Add the reply address, company ID and signing secret. Follow the [Resend instructions](Guides/AI-Support-Platform-Guide.md#connect-resend). |

Web chat, basic routing and direct FAQ matches work without provider accounts.

## Test the app

- In `Project/Frontend`, run `npm run lint` and `npm run build`.
- In `Project/Backend`, run `npm test`. Set `TEST_MONGO_URI` in the shell to include the database test. Use a local test server. The test creates and removes its own database.

Read the [support guide](Guides/AI-Support-Platform-Guide.md) for workflow details and troubleshooting, or the [interview notes](Guides/HelpDeskAI-Interview-Prep.md) for code examples.
