# HelpDeskAI support guide

Start with the [setup steps](../README.md). Each company has its own tickets, FAQs, documents and staff. Customers use the chat link without signing in.

## Set up your team

1. Sign up with your company name and work email.
2. In **Admin Panel → Team**, add each agent. Agents see assigned tickets. Admins see the full company queue.
3. Add common questions and answers under **FAQs**.
4. Open **Insights & settings**. Upload public support articles and set the first reply target in minutes.
5. Share the customer link or copy the embed code to put the chat on your website.

To deactivate an agent, select their active status. Their open cases move to the admin who made the change. To move one case, open it and use **Assigned to**.

## Answer a customer

High and urgent priorities, billing questions and complaints go to an admin. Other tickets go to the active agent with the fewest open and in-progress cases. If there are no agents, an admin takes the case.

- Search by customer name or subject. Filter by status or category. Each page holds up to 100 tickets.
- Look at the deadline and the latest estimate of the customer’s mood. Read their message before acting on a mood label.
- **AI Suggest Reply** fills the editor. Review the draft and select **Send Reply**. The first staff reply moves an open case to in-progress and stops automatic replies.
- In web chat, attach one PNG, JPG, PDF or TXT file up to 2 MB to a text message. Click the file name to download it. MongoDB stores the file with its message.
- Mark the ticket resolved or closed. Customers with the chat open can rate it once from one to five stars. A new message starts another case.

## Use AI and documents

Set the Groq key in the backend. The model must support JSON object mode. Under **FAQs** you can turn automatic replies and Groq processing on or off for your company.

The app checks FAQ wording first. Groq can also select a saved answer. If no FAQ fits, it searches documents by word overlap and sends up to three passages to Groq. The model returns an answer and a supporting quote. The server checks that the quote appears in the passage and shows the file name with the answer. If it cannot answer, the chat tells the customer a team member will review the question.

Upload up to 25 TXT or Markdown files with up to 100,000 characters each. Use public support material. Groq may receive customer text, recent messages, FAQs and article excerpts. To replace a file, remove it and upload the corrected version.

Customers can choose English, Hindi, Malayalam, Tamil, Spanish, French or German. Choose a language explicitly for translation. Auto can keep an existing FAQ answer in its original language, especially when the question uses only basic Latin letters. When Groq is offline, the app uses keyword rules and saved answers.

## Track response time and ratings

**Insights & settings** shows all-time averages. First reply time runs from ticket creation to the first human response. Resolution time runs until staff mark the case resolved or closed. The team table credits the first responder. Ratings include submitted scores only.

The default target is 60 minutes. Changes apply to new tickets. Every 30 seconds the server looks for overdue cases still waiting for a human reply. It marks them urgent and assigns them to an active admin. The clock includes nights and weekends.

## Connect Resend

Use a verified sending domain. Add these values to `Project/Backend/.env`. Keep keys out of Git and the frontend.

| Setting | What to enter |
| --- | --- |
| RESEND_API_KEY | Your Resend key. Incoming mail also requires read access. |
| MAIL_FROM | Your approved sending address |
| CLIENT_URL | The website address that opens account links |
| MAIL_REPLY_TO | The support address set up to receive mail in Resend |
| EMAIL_COMPANY_ID | Company ID from the Admin Panel for this inbox |
| RESEND_WEBHOOK_SECRET | The signing secret for the Resend webhook |

For account email, configure the first three settings. A signed-in user can select **Verify email**. On the login page, **Forgot password?** requests a reset link. Both links expire after 30 minutes and work once. Resetting a password ends earlier staff sessions. Verification is optional for sign-in.

For incoming mail, configure all six settings. Enable receiving in Resend, follow the domain setup steps and create an **email.received** webhook pointing to `https://YOUR-API-HOST/api/inbound/email`. Use a public HTTPS address for the backend. Copy the signing secret and restart the server.

The server verifies the webhook, retrieves the message and checks the destination. One inbox maps to one company per installation. Messages from the same sender join their active ticket. Replies return by email. The app reads the first 5,000 characters of email text and skips email attachments. A sent label means Resend accepted the request. Check Resend for final delivery.

See [receiving email](https://resend.com/docs/dashboard/receiving/get-email-content), [checking signatures](https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests) and [sending email](https://resend.com/docs/api-reference/emails/send-email).

## Live updates and retries

Socket.IO tells the browser when something changes. The browser then requests fresh data through the API. Periodic checks help recover missed changes. When hosting apps separately, set the frontend build variable `VITE_API_URL` to the backend address ending in `/api`. Set `CLIENT_URL` to the website origin and allow WebSocket traffic on `/socket.io`.

The server stores pending work in MongoDB. Routing, automatic replies and outgoing ticket emails get up to five attempts when a job throws an error. Interrupted work becomes available again after two minutes. Groq errors use local fallback rules. For a failed email, check the sender address and Resend logs.

## Test and troubleshoot

In the backend folder, use a separate test MongoDB instance.

```powershell
$env:TEST_MONGO_URI = "mongodb://127.0.0.1:27017"
npm test
```

The tests use sample data and simulated AI and email responses. The database test removes its temporary database. Follow the [README](../README.md) for frontend checks.

| Symptom | Check |
| --- | --- |
| Server stops on startup | Confirm MongoDB is running and MONGO_URI and JWT_SECRET are set. |
| No live updates | Check the API address, website origin, WebSocket proxy and backend logs. |
| Replies stay in English | Select a language and check the Groq key, model and company AI setting. |
| No account email | Check the verified sender, key, spam folder and Resend logs. |
| No email ticket | Check the receiving address, company ID, webhook URL, signing secret and API permissions. |
