# HelpDeskAI test results

[Project home](../README.md) · [Resend settings](Operations.md#connect-resend) · [Email workflow](Architecture.md#email-and-background-work) · [Repeat the checks](Operations.md#before-a-demo)

**13 December 2026** | The live support inbox received a real Gmail message. Both replies reached Gmail. A separate test account received working verification and password reset links. This report describes the runs completed on this date. It is not a live status monitor.

## Live email results

The website ran on Vercel and the API ran on Railway. The receiving address was `helpdesk@ostauilkis.resend.app`. Replies came from `helpdesk@shivammer.me`. We used only fictional test content. Personal addresses, private links, passwords and keys are omitted.

| Check | What happened | Result |
| --- | --- | --- |
| Webhook setup | Resend showed one enabled `email.received` endpoint. Railway had the matching signing secret and workspace ID. | Passed |
| Missing signature | The live endpoint rejected an unsigned request with HTTP 400. | Passed |
| Different recipient | A message to another address on the receiving domain got a successful webhook response. The support queue stayed at three tickets. | Passed |
| Incoming support request | Gmail sent **HelpDesk QA delivery check**. Resend reported HTTP 200. Kanpur QA Studio mxlcegd8 went from three tickets to four. | Passed |
| Ownership | The new ticket showed **Email** and was assigned to Dev QA. | Passed |
| Automatic reply | A message told the customer that a team member would review the request. Gmail placed it in the inbox. | Passed |
| Staff reply | The admin sent **Confirmed — HelpDesk QA** from the ticket. Gmail received it in the same thread. Both replies appeared in the inbox, outside spam. | Passed |
| Final ticket state | The ticket showed three messages, two sent labels and **in-progress**. We left it there for review. | Observed |

**Why check both ends?** HTTP 200 means the server handled the event. It can also mean the server skipped a message for another recipient. The **sent** label means Resend accepted the outgoing message. Opening the ticket and checking Gmail confirmed the full trip.

## Live account checks

We used a separate address on the Resend receiving domain. We confirmed receipt in Resend and submitted the tokens through the production API. These checks did not change the demo staff passwords.

| Check | Observed result |
| --- | --- |
| Verification | The email arrived with the correct Vercel account address. The API accepted the token and the profile showed a verified email. |
| Password reset | The reset email arrived. The API accepted the new password and a fresh sign-in worked. |
| One-time use | Submitting each used token again returned HTTP 400. |
| Previous session | The old session returned HTTP 401 after the reset. The new session could read the profile. |

**Still unverified in this run** — We did not wait for the 30-minute deadline, submit the emailed forms through a browser, or try the old password after resetting it. We did not test delivery to every email provider or send a follow-up from Gmail to reopen a conversation. Email attachments are unsupported.

## Live browser checks

The original Chrome walkthrough used three fictional customers before the Gmail test. The dashboard showed **two resolved tickets, one closed ticket, one escalation and an average of 4.5 out of 5 from two ratings**. The first-reply target was restored to 60 minutes.

| Scenario | Observed result |
| --- | --- |
| Riya QA | An exact English FAQ returned the approved answer. Reload kept the conversation. After a one-minute target passed, the ticket became urgent and moved from Dev to Mira. An edited AI draft reached chat. The customer rated it 4/5. |
| Kabir QA | A duplicate charge triggered a Hindi handoff, Billing, high priority and negative sentiment. Pausing the reassigned agent transferred the case to the admin. The display issue is described below. The case was closed. |
| Tara QA | With automatic replies off, the case waited for staff. Dev saw only the assigned ticket. The reply reached chat and the 5/5 rating counted for Dev in the first-responder report. |
| Other controls | Search, filters, copying the company ID, chat link and embed code, switching themes and mobile navigation worked. The public demo supported selecting tickets and viewing suggested replies. |
| Deployment | The live mobile demo, login and signup screens loaded. The Railway health endpoint returned HTTP 200. The deployed website contained the updated ticket controls. |

## Local Chrome checks with a separate database

These tests used a local copy of the app and temporary records. The uploaded guide check used Groq. They did not add tickets to the live workspace.

| Check | Result |
| --- | --- |
| Agent pause | We reproduced the old owner's name beside an **Unassigned** dropdown. After clearing stale ticket details on a team change, both showed the admin without a page reload. |
| Reply and resolve | The original live walkthrough needed a second click twice. We kept the status controls still during conversation updates and used the server's returned ticket. All seven follow-up local checks showed a rating prompt after one click. Six also reloaded the staff view and confirmed the saved status. The original cause remains uncertain. |
| Attachments | Customer and staff each sent a TXT file. Downloads matched the original names and contents in both directions. |
| Knowledge base | The question left out the pickup phrase. The answer included **Blue Mango 42** and named `qa-demo-guide.txt` as the source. |
| Embedded chat | We copied the embed code onto a separate local website, sent a message and reloaded the host page. The conversation returned. |

## Automated checks

All **three backend tests passed** with the database test enabled. Frontend lint and the production build passed. The automated suite used simulated provider responses. We checked real delivery separately above.

- [AI tests](../Project/Backend/test/ai.test.js) covered model responses, fallback behavior, answers based on uploaded text and language selection.
- [Workflow test](../Project/Backend/test/workflow.test.js) covered staff access, company boundaries, ticket routing, live updates, deadlines, ratings, uploads, pagination and account changes. It also rejected a bad signature, stored one message for a repeated event and retried a failed email successfully.
- [Run the tests](Operations.md#run-the-tests) with a separate database. Check the summary for skipped tests before reporting a full pass.

## Repeat the live email check

1. Confirm the [workspace and receiving address](Operations.md#connect-resend). Use a mailbox you control and a fictional subject. Check whether that sender already has an active email ticket.
2. Send a short message. Check **Resend → Webhooks** for the event and **Tickets** for the matching text. An existing active case can receive the message even if its subject differs.
3. Reply once from the ticket. Check the customer mailbox, including spam. Record where the reply landed. Automatic answers depend on the workspace settings and whether staff have replied.
4. For account tests, use a separate test login. Confirm verification first, then request a reset. Use the newest link, check that a second use fails and sign in with the new password. Never share the link or reset a real teammate's account for a demo.
