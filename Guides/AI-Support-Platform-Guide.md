# Using HelpDeskAI

[Project home](../README.md) · [Open HelpDeskAI](https://helpdeskai-sengaranshika.vercel.app/) · [Setup and troubleshooting](Operations.md)

## Choose the right entrance

| Person | Where to start | What they can do |
| --- | --- | --- |
| Visitor | Home → **Try the demo** | Switch between Overview, Tickets and Knowledge base. Choose a sample ticket to see a suggested reply. The example uses made-up data. |
| Customer | The company's chat link or embedded chat | Ask questions, share a file, read answers and rate a finished chat. No staff login is needed. |
| Agent | **Log in → Tickets** | Read and answer assigned cases, use drafts and change status. |
| Admin | **Get started** for a new company or **Log in** for an existing one | See the company queue, reassign cases, manage staff, edit support information and read reports. |

An existing staff member should ask their admin for an account. Signing up again creates a separate workspace. A signed-in visitor can choose **Open workspace**.

## Set up your team

1. Create the workspace with a company name, your name, a work email and a password. The first account is the admin. Signup requires at least six characters. Choose a longer, unique password.
2. Open **Admin Panel → Team**. Enter an agent's name, email and temporary password. Select **Add Agent**. Give them their sign-in information privately. They can use **Forgot password?** to choose a new password when account email is configured.
3. In **FAQs**, add a common question and its approved answer. The company switch controls FAQ replies, Groq classification and staff drafts. New companies start with it on.
4. Open **Insights & settings**. Save the first reply target in minutes. Upload public guides in **Knowledge base**.
5. At the top of **Admin Panel**, use **Copy Link** to share the chat. **Copy ID** copies the company identifier for configuration. **Copy embed code** copies an iframe, a small page that sits inside your website. Paste it into an HTML area that accepts iframes. Test it from a visitor's browser.

To pause staff access, select the active status in **Team**. The person's open and in-progress tickets move to the admin making the change. Reactivating them allows new work. Review ownership before assigning old cases back. An admin cannot deactivate their own account.

## Start and continue a chat

Enter a name, optionally add an email, choose a reply language and type a question. Select **Start chat**. A supplied email is contact information. The reply still appears in chat.

- **Languages** include English, Hindi, Malayalam, Tamil, Spanish, French and German. Select one for a specific language. **Auto** can keep a saved answer in its original language. Translation depends on Groq.
- **Files** travel with a text message. Choose **Attach file** for one PNG, JPG, JPEG, PDF or TXT file up to 2 MB. Remove a mistaken selection before sending. Use the download link to save a received file. Treat unexpected files with care.
- **Coming back** works in the same browser while the saved chat session remains available. The browser keeps the case ID and private guest token for that company. A different browser or cleared site data can start a fresh conversation. Avoid shared browsers for private matters.
- **Reconnecting** means the page is trying to refresh the conversation. Check the last message before sending it again.
- **Finishing** lets a customer in the open chat choose one to five stars once. Rate before leaving the page. A new question after resolution or closure starts a new ticket.

## Answer a customer

Open **Tickets**. Search for a subject or customer name, then filter by status or category. The list shows the newest cases first with up to 100 per page. Use the page controls for more results. Clear the search and filters if a ticket seems missing. Agents only see their own assignments.

Open a case and read the conversation. Check the customer, category, priority, owner, deadline and mood estimate. A negative label can be wrong, so read the original words. Admins can use **Assigned to** to move a case to an active teammate.

| Status | When to use it |
| --- | --- |
| Open | A new case waiting for a person. An automatic answer can appear while the case stays open. |
| In progress | Someone is working on it. A first staff reply moves an open case here. |
| Resolved | The team believes the problem is solved. The customer can rate the conversation. |
| Closed | Work has ended. The history stays available to authorized staff. |

Staff can choose status buttons manually. Changing status alone does not count as a reply. Moving a case back to an active status clears the recorded finish time. A previous human reply still counts. Resolving a case keeps its messages.

**Draft reply** puts a suggestion in the editor. It can replace existing text, so save any wording you want to keep first. Confirm the facts, edit the draft and select **Send reply**. For an email case use text only. A staff reply ends automatic customer replies on that case.

## How a ticket gets an owner

```mermaid
flowchart LR
  Case["Customer asks for help"] --> Risk{"Billing, complaint, high or urgent?"}
  Risk -->|Yes| Admin["Active admin"]
  Risk -->|No| Staff{"Any active agents?"}
  Staff -->|Yes| Light["Agent with fewest active cases"]
  Staff -->|No| Admin
  Admin -->|None available| Queue["Unassigned"]
```

The five categories are Billing, Shipping, Technical, Complaint and General. Priority goes from low through medium and high to urgent. Routing happens after the case is created. An admin may briefly see a new ticket before the owner appears. A payment question goes into the support queue. Staff must check the business's own billing system to investigate it.

## Use AI and documents

| What you provide | How to use it | Example |
| --- | --- | --- |
| FAQ | Add a specific question and a short, approved answer. Remove and recreate an outdated entry. | “What are your opening hours?” |
| Knowledge base | Upload a nonempty TXT or Markdown file. Each company can keep 25 files, up to 100,000 characters per file. Remove and upload again to replace a guide. | A returns guide with steps, exceptions and deadlines |
| Staff knowledge | Review the case and reply yourself if it requires an order lookup, account change or judgment. | “Where is my order?” |

The app checks saved FAQ wording first. Groq can help choose a saved question. If there is no match, the app looks for relevant passages in company guides. For an automatic guide answer, the server checks that a quoted part appears in the selected passage and adds the file name. This check cannot prove every claim in the answer. When there is no supported answer, the chat can say a person will review it.

With the company switch on but no Groq key, basic keyword routing, direct FAQ matches and simpler draft fallbacks still work. Turning the switch off stops automatic answers and draft generation. Staff can continue to reply. Local classification and mood rules still run.

Only add information suitable for customers. Groq may receive customer text, recent conversation history, FAQs and selected guide passages. Keep private records and credentials out of guides. Files attached to a conversation do not become knowledge base articles.

## Read the reports

**Stats** counts all tickets, open cases, work in progress, resolved cases, active agents and new cases in the past 24 hours. It also groups tickets by category. Closed cases count toward the total, so the three visible status counts may add up to less than the total.

**Insights & settings** covers the full saved history for this company.

| Measure | What it means |
| --- | --- |
| First human reply | Average time from creation until the first staff message. Automatic replies do not stop this clock. |
| Time to resolve | Average time from creation to the recorded resolved or closed time. Cases with no finish time have no duration yet. |
| Escalated tickets | Cases that missed a human reply target and were escalated. A manually urgent ticket alone does not count. |
| Negative sentiment | Cases whose latest stored mood estimate is negative. |
| Customer rating | Average submitted stars and response count. No rating does not mean zero stars. |
| First responder table | Groups answered cases by the person who first replied, even after reassignment. |

The default target is 60 minutes. Admins can choose 1 to 43,200 minutes for new cases. The clock includes nights and weekends. About every 30 seconds the server checks overdue active cases. It marks each eligible case urgent and moves it to an active admin if available.

**Example.** A case opens at 10 am with a 15-minute target. An automatic reply arrives at 10.01 am. The case is still waiting for a person at 10.15 am and can be escalated. If staff reply at 10.20 am and resolve it at 10.35 am, first reply time is 20 minutes and resolution time is 35 minutes.

## Connect Resend

### Send and answer an email

1. From a mailbox you control, send a short question to `helpdesk@ostauilkis.resend.app`. This is the live QA inbox. Staff in **Kanpur QA Studio mxlcegd8** can read your email address and message.
2. In **Tickets**, search for the subject. Open the case marked **Email** and check the sender. An automatic acknowledgement may already be there.
3. Type a reply and choose **Send reply** once. Email supports text only. Use web chat if the customer needs to attach a file.
4. Check the customer's mailbox for a message from `helpdesk@shivammer.me`. A customer can press **Reply** to continue the active case. Once it is resolved or closed, another message starts a new case.

In the [live Gmail test](Test-Results.md), both the automatic response and the staff reply arrived in the inbox. For account verification or a forgotten password, use the controls in [Account and appearance](#account-and-appearance). Never forward an account link to the support inbox.

### What the delivery labels mean

Ask the operator to follow the [Resend setup](Operations.md#connect-resend). Account links and support mail are separate features. A business can use account links without enabling incoming tickets.

A message sent to the configured inbox opens an email case or joins the sender's active email case, even with a different subject. Only the first 5,000 characters are kept. Email attachments are skipped. **Pending** means a reply is waiting to go out. **Sent** means Resend accepted it. **Failed** means the worker exhausted its attempts. Ask the operator to check delivery before sending again.

## Account and appearance

- Use **Verify email** in the workspace and follow the emailed link. Verification is optional for login.
- On the login screen use **Forgot password?**. Open the newest reset link, choose at least eight characters and sign in again. Each link works once for 30 minutes. A password reset ends earlier staff sessions.
- Use the theme control on the account pages, in chat or in the workspace sidebar. The browser remembers light or midnight mode. The public landing page keeps its sky design.
- On a small screen open **Menu** to reach the sidebar. **Sign out** clears the current staff login in this browser.
- The homepage introduction takes about 1.6 seconds. Scroll or interact to skip it. The device's reduced-motion setting makes the page and example chat appear without the entrance animation.

For server problems, missing updates or failed email, see [troubleshooting](Operations.md#troubleshooting).
