# HelpDeskAI | Cognizant interview practice

Use this as a mock interview based on your résumé and project code. These are practice questions, not a verified Cognizant question bank. Cover the answer and speak for 20–40 seconds per question. Start with 1–10, 16, 21–24 and 31.

## Your introduction

**1. Tell me about your project.**

“During a hackathon, our team built HelpDeskAI to help businesses keep track of customer queries. A customer can open a company’s chat link without creating an account. Their first question creates a ticket, and the conversation stays linked to it. The system can answer common questions from company FAQs and route tickets to support staff. My main work was developing backend APIs, connecting Express to MongoDB through Mongoose, and implementing ticket CRUD operations. I also worked on frontend integration and debugging. For example, I can walk you through how we save a question and how an agent resolves it.”

**2. What did you personally contribute?**

Use “I” for the work you did and “we” for the team. Your résumé supports backend APIs, database connectivity, CRUD, integration and debugging. Pick one endpoint you actually worked on. Explain its input, database query, response and one failure case. Credit whoever owned the AI work if it was a teammate.

**3. Explain the architecture on a whiteboard.**

~~~text
Customer chat (React + Socket.IO)        Staff dashboard (React + Axios)
             \                              /
                 HTTP requests with JSON
                          |
                 Node.js + Express
                  /               \
          Mongoose                 FAQ rules / optional Groq
             |
          MongoDB
~~~

Node.js runs JavaScript on the server. Express handles HTTP routing and middleware. Mongoose maps JavaScript objects to MongoDB documents and defines validation rules. The browser talks to the API. Database credentials stay on the server.

**4. Walk me through “My payment failed and I was charged twice.”**

1. React reads the company ID from the chat link. It uses up to 80 characters of the first message as the subject.
2. `POST /api/tickets` creates an open ticket. The server generates a guest token and returns the ticket with HTTP 201.
3. The ticket stores a routing job in MongoDB. The server can return the ticket before assignment finishes.
4. The browser sets saveFirstMessage so the backend saves the initial Message before responding. Further messages use POST /api/messages/customer.
5. A background job generates and stores the automatic reply. Socket.IO signals the browser to fetch new messages.
6. Under the keyword rules, “payment” maps to Billing, which goes to an active admin. A FAQ can explain policy. The app has no payment integration to check or reverse a charge.
7. A staff reply moves an open ticket to in-progress. Staff can mark it resolved using PATCH. Further customer messages on a resolved or closed ticket receive 409.

**5. What is the difference between a ticket and a message?**

A ticket is the case, including status, ownership, priority and subject. A message is one entry in the conversation. A ticket can have many messages. Sending firstMessage to the ticket API helps classification. The saveFirstMessage flag also stores the text as a Message.

## Backend and CRUD

**6. Explain your REST APIs.**

| Operation | Endpoint | Mongoose operation | Access |
|---|---|---|---|
| Create | POST /api/tickets | Ticket.create | Public chat |
| Read list | GET /api/tickets?status=open | Ticket.find | Staff, filtered by company and agent assignment |
| Read one | GET /api/tickets/:id | Ticket.findOne | Staff in the company |
| Update | PATCH /api/tickets/:id | Ticket.findOneAndUpdate | Staff in the company |
| Delete | DELETE /api/tickets/:id | Ticket.findOneAndDelete | Company admin |

**7. Write the update query and explain every part.**

Simplified status-only example. Assume the route has verified the JWT and validated the input.

~~~js
const ticket = await Ticket.findOneAndUpdate(
  { _id: req.params.id, companyId: req.user.companyId },
  { $set: { status: req.body.status } },
  { returnDocument: "after", runValidators: true }
)
if (!ticket) return res.status(404).json({ message: "Ticket not found" })
return res.json(ticket)
~~~

The filter checks both ticket identity and company ownership. $set changes one field. returnDocument selects the updated document. runValidators checks rules such as the allowed status values. The actual route allows status, category, priority and assignedTo. Only admins can assign active team members from the same company.

**8. Why PATCH instead of PUT? Is resolving the same as deleting?**

PATCH changes selected fields. PUT typically replaces a resource. Resolving preserves the case history. DELETE removes the ticket document. The delete handler also removes related messages in a second database operation. A production design could archive tickets or delete related records in a transaction according to retention requirements.

**9. Where do request values come from?**

For PATCH /api/tickets/123, req.params.id is “123” (a real ticket needs a valid ObjectId). For GET /api/tickets?status=open, req.query.status is “open”. JSON fields come from req.body. The authentication middleware sets req.user from the verified token.

**10. Explain the HTTP codes using your project.**

| Code | Example |
|---|---|
| 200 | Ticket list returned or status updated |
| 201 | Ticket or message created |
| 400 | Required ticket field missing |
| 401 | Staff token missing, invalid or expired |
| 403 | An authenticated agent attempts admin-only deletion |
| 404 | No ticket matches the ID and company |
| 409 | Customer posts to a resolved or closed case |
| 429 | API rate limit reached for a request subject to the limiter |
| 500 | Unexpected server error |

Some malformed IDs and validation failures currently reach a generic 500 catch. Map those errors to 400 and keep internal error details out of responses.

**11. What is middleware?**

A function that runs during request processing. It can send a response or call next() to continue. For deletion, protect verifies identity, roleCheck("admin") checks permission, then the handler deletes within the company. The order matters because roleCheck needs req.user.

**12. How does the backend handle slow tasks?**

The server saves pending jobs on tickets and messages. A worker claims each job for two minutes. If the process stops, another run can pick it up. Failed jobs get up to five attempts. Groq errors use local rules.

## MongoDB and database fundamentals

**13. How did you connect MongoDB?**

“We load configuration from environment variables. connectDB calls await mongoose.connect(process.env.MONGO_URI). The application reuses the connection pool across requests. On initial failure the helper logs the error and exits.” The server awaits the database connection before listening.

**14. Explain the collections and relationships.**

| Model | Key information | Relationship |
|---|---|---|
| Company | Name, email, plan, settings.faqList | One company has many staff and tickets |
| User | Company ID, role, email, hashed password, active flag | One staff member can own many tickets |
| Ticket | Company ID, customer details, subject, status, priority, category, assignedTo, guestToken | One ticket has many messages |
| Message | Ticket ID, company ID, sender, sender name, content | Sender can be customer, agent or AI |

Customers are guests. The User model represents staff. ObjectId references link documents. Application code must enforce consistency across collections.

**15. Why MongoDB? Could you use SQL?**

“The document structure worked well for company settings and embedded FAQs. Mongoose made it quick to define models in JavaScript during a hackathon. We stored messages separately because the conversation can grow and we fetch messages independently. SQL would also work well here, especially for foreign keys, reporting and transactions.”

**16. What is the difference between a schema, a model and a document?**

A schema defines fields and rules. A model such as Ticket provides operations like find and create. A document is one saved ticket. Example rules include a required subject up to 200 characters, status restricted by an enum and timestamps maintained by Mongoose.

**17. Explain find, findOne, findById and populate.**

find returns an array, possibly empty. findOne returns one matching document or null. findById looks up _id. findOne is useful when companyId must also match. populate("assignedTo", "name email") retrieves selected details from the referenced User for display.

**18. What indexes did you use and why?**

Ticket has a compound index on `{ companyId: 1, status: 1, createdAt: -1 }`. It fits a query for one company’s open tickets sorted newest first. Message has an index on ticketId. Indexes cost storage and write time. To optimize agent lists, measure with explain("executionStats") before adding an index that includes assignedTo.

**19. Write a dashboard query and its SQL equivalent.**

~~~js
await Ticket.aggregate([
  { $match: { companyId } },
  { $group: { _id: "$category", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
])
~~~

Use an ObjectId for companyId in this pipeline. Filter first, count each category, then sort.

~~~sql
SELECT category, COUNT(*) AS ticket_count
FROM tickets
WHERE company_id = ?
GROUP BY category
ORDER BY ticket_count DESC;
~~~

**20. What if the ticket saves but the first message fails?**

The frontend submits both records together. The server removes the ticket if saving the first message throws. A transaction and an idempotency key would also protect against process interruptions and repeated submissions.

## Authentication and AI

**21. How does login work?**

Signup creates a company and admin. Passwords are hashed with bcryptjs using cost 12. Login checks that the account is active and compares the submitted password with the hash. The signed JWT contains userId, companyId, role and name and expires in seven days. Axios adds it as a Bearer token. Express verifies it using JWT_SECRET. A signed JWT payload is readable, so keep secrets out of it.

**22. How does a customer chat without login?**

The backend generates 24 random bytes encoded as 48 hex characters. The client stores the ticket ID and guest token for session restoration. Possession of the token grants access to that chat. This is different from the staff JWT. The chat sends the token in a header for reads. Staff ticket responses omit it.

**23. How do you keep companies and roles separate?**

The backend checks current staff membership and role on each request. Ticket lists, details, updates, message access and drafts use ticketScope to restrict agents to their assigned tickets and admins to their company.

**24. What exactly makes this AI-powered? Did you train a model?**

“We integrated a pre-trained model through the Groq chat completions API. The project combines FAQ matching, ticket classification and suggested replies for agents. We did not train a model. Some paths use ordinary JavaScript rules, so a successful FAQ answer alone does not prove Groq ran.”

**25. How does the customer FAQ flow work?**

First the app checks FAQ wording. Groq can pick a stored answer using recent context. If no FAQ fits, it searches uploaded documents, asks Groq for a response and checks a supporting quote. The customer sees the source file or a handoff message.

**26. How is an agent selected?**

High or urgent priority, Billing, or Complaint goes to an active admin. Otherwise the code counts each active agent’s open and in-progress tickets and chooses the lowest count. With no active agents it tries an admin. Without an eligible staff member the ticket can remain unassigned. Concurrent requests can select the same agent because counting and assigning are separate.

**27. What happens if Groq fails?**

Both classification paths check model output and fall back to keyword rules on failure. The customer gets a stored FAQ answer or a handoff when Groq is unavailable. Suggested drafts can fall back to a matching FAQ or a generic request for details.

**28. How would you verify the AI actually ran?**

The backend reads GROQ_API_KEY at request time. Check the company AI setting, the GROQ_MODEL value and server warnings. A local FAQ match can answer without a provider request.

## React, integration and teamwork

**29. How does React manage data?**

useState holds local values such as reply text. useEffect handles side effects such as polling and cleanup. useRef points to the end of the chat for scrolling. Zustand persists staff login state. TanStack Query fetches and caches server data. A mutation sends updates, then cache invalidation asks the UI to refresh. Axios interceptors attach the JWT and clear login state on 401. Customer chat uses Axios for writes and fetch for polling.

**30. Is the chat real-time?**

Socket.IO sends a refresh signal when a conversation changes. The browser fetches updates through the API. The server checks access on each read. Periodic checks help recover missed events.

**31. Tell me about a bug you solved.**

Use a real example. “During the hackathon, [specific symptom] affected [user]. I was responsible for [task]. I reproduced it, checked [network response or server log], found [cause] and changed [specific code]. I verified it by [repeatable test]. The result was [observed outcome].” Be ready to explain what a teammate did and what you personally changed.

Practice scenario if asked how you *would* debug a blank conversation after refresh. Inspect the saved ticket ID and guest session, check the session response, then check the messages request. If the API returns data, inspect React state and the last-message cursor. If the database has a ticket but no messages, check saveFirstMessage and the server response.

**32. How would you debug a frontend that works in Postman but fails in the browser?**

Check the browser Network panel for the exact URL, method, response and any preflight error. Compare VITE_API_URL and the backend CLIENT_URL with the actual origins. Check headers and JSON. CORS controls browser access to responses. The API still needs authentication and authorization.

**33. How would you test your backend?**

| Test | Expected result |
|---|---|
| Create with valid company ID, customer name and subject | 201 and an open ticket |
| Omit subject | 400 |
| List tickets without a staff JWT | 401 |
| Agent attempts deletion | 403 |
| Another company requests the ticket | 404 |
| Send first staff reply on an open ticket | 201 and status becomes in-progress |
| Send customer message after resolution | 409 |
| Simulate AI failure | Check that the ticket survives and inspect assignment |

The backend test command runs provider tests and includes a database workflow when TEST_MONGO_URI is set. Describe the checks you personally ran.

**34. What would you improve first?**

“I would measure slow replies, monitor failed jobs and add a way for admins to retry failed deliveries.”

**35. What did you learn from working under a deadline?**

Choose one actual team decision. Explain what you prioritized, how you agreed on an API request and response format, how you handled integration, and what you postponed. Give an observable result such as a working demo if that happened. Avoid invented performance numbers.

## New features to explain

- **Resend** sends verification and password reset links. The server stores a hash of each token. Each link works once for 30 minutes. A password reset invalidates older sessions.
- **Support email** arrives through a signed webhook. The app checks the signature, fetches the message through Resend and uses the email ID to avoid duplicates.
- **Response targets** measure time until a person replies. Late cases become urgent and go to an admin.
- **Ratings** come from the guest after a case closes. The report shows their average and how many people responded.
- **Sentiment** is a model estimate or a keyword label. An agent should read the actual conversation.
- **Document search** ranks passages by shared words. Groq uses the best matches to draft an answer. A matching quote helps check the source but cannot guarantee accuracy.

## Final 30-minute rehearsal

- **Minutes 0–5** — Give the introduction twice. Draw the architecture from memory.
- **Minutes 5–15** — Trace one payment complaint, write the PATCH query, and explain 401, 403, 404 and 409.
- **Minutes 15–20** — Draw the four collections and write the category-count query in SQL.
- **Minutes 20–25** — Explain FAQ matching, model failure and assignment. Distinguish the customer response from an agent’s suggested draft.
- **Minutes 25–30** — Tell one true debugging story and one teamwork story. Finish each with how you verified the result.

## Code to open before the interview

1. [Database connection](../Project/Backend/config/db.js), [server startup](../Project/Backend/server.js) and [ticket schema](../Project/Backend/models/Ticket.js)
2. [Ticket CRUD](../Project/Backend/routes/tickets.js) and [message handling](../Project/Backend/routes/messages.js)
3. [Login](../Project/Backend/routes/auth.js), [JWT verification](../Project/Backend/middleware/auth.js) and [role checks](../Project/Backend/middleware/roleCheck.js)
4. [AI and assignment](../Project/Backend/routes/ai.js) and [dashboard statistics](../Project/Backend/routes/users.js)
5. [Customer chat](../Project/Frontend/src/pages/CustomerChat.jsx) and [staff ticket detail](../Project/Frontend/src/pages/TicketDetail.jsx)
