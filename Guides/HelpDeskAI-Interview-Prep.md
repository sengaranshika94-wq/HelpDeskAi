# HelpDeskAI | Cognizant interview practice

Use this as a mock interview based on your résumé and project code. These are practice questions, not a verified Cognizant question bank. Cover the answer and speak for 20–40 seconds per question. Start with 1–10, 16, 21–24 and 31.

## Your introduction

**1. Tell me about your project.**

“During a hackathon, our team built HelpDeskAI to help businesses keep track of customer queries. A customer can open a company’s chat link without creating an account. Their first question creates a ticket, and the conversation stays linked to it. The system can answer common questions from company FAQs and route tickets to support staff. My main work was developing backend APIs, connecting Express to MongoDB through Mongoose, and implementing ticket CRUD operations. I also worked on frontend integration and debugging. For example, I can walk you through how we save a question and how an agent resolves it.”

**2. What did you personally contribute?**

Use “I” for the work you did and “we” for the team. Your résumé supports backend APIs, database connectivity, CRUD, integration and debugging. Pick one endpoint you actually worked on. Explain its input, database query, response and one failure case. Credit whoever owned the AI work if it was a teammate.

**3. Explain the architecture on a whiteboard.**

~~~text
Customer chat (React + fetch)        Staff dashboard (React + Axios)
             \                              /
                 HTTP requests with JSON
                          |
                 Node.js + Express
                  /               \
          Mongoose                 FAQ rules / optional Gemini
             |
          MongoDB
~~~

Node.js runs JavaScript on the server. Express handles HTTP routing and middleware. Mongoose maps JavaScript objects to MongoDB documents and defines validation rules. The browser talks to the API. Database credentials stay on the server.

**4. Walk me through “My payment failed and I was charged twice.”**

1. React reads the company ID from the chat link. It uses up to 80 characters of the first message as the subject.
2. `POST /api/tickets` creates an open ticket. The server generates a guest token and returns the ticket with HTTP 201.
3. When firstMessage is present, the server schedules classification and assignment with setImmediate. The response can arrive before assignment.
4. React sends the full text to `POST /api/messages/customer`. The server checks the ticket ID, company ID and guest token before saving a Message.
5. React calls `POST /api/ai/customer-reply` and separately saves the returned response through `POST /api/messages/ai`.
6. Under the keyword rules, “payment” maps to Billing, which goes to an active admin. A FAQ can explain policy. The app has no payment integration to check or reverse a charge.
7. A staff reply moves an open ticket to in-progress. Staff can mark it resolved using PATCH. Further customer messages on a resolved or closed ticket receive 409.

**5. What is the difference between a ticket and a message?**

A ticket is the case, including status, ownership, priority and subject. A message is one entry in the conversation. A ticket can have many messages. Sending firstMessage to the ticket API helps classification. The separate message request stores the actual chat text.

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
  { new: true, runValidators: true }
)
if (!ticket) return res.status(404).json({ message: "Ticket not found" })
return res.json(ticket)
~~~

The filter checks both ticket identity and company ownership. $set changes one field. new returns the updated document. runValidators checks rules such as the allowed status values. The actual route allows status, category, priority and assignedTo. For stricter permissions, validate the assignee’s company and restrict which agents can update each ticket.

**8. Why PATCH instead of PUT? Is resolving the same as deleting?**

PATCH changes selected fields. PUT typically replaces a resource. Resolving preserves the case history. DELETE removes the ticket document. This implementation leaves related messages behind. A production design could archive tickets or delete related records in a transaction according to retention requirements.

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

**12. Why use async/await, Promise.all and setImmediate?**

await pauses the current async function while I/O completes. Promise.all lets independent operations overlap, such as reading the company FAQs and conversation. A rejection rejects the combined promise. setImmediate schedules work for a later turn of the event loop. It does not create a worker thread or guarantee completion after a restart.

## MongoDB and database fundamentals

**13. How did you connect MongoDB?**

“We load configuration from environment variables. connectDB calls await mongoose.connect(process.env.MONGO_URI). The application reuses the connection pool across requests. On initial failure the helper logs the error and exits.” One improvement is to await connectDB before app.listen. The current server starts listening while connection setup is underway.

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

The frontend makes separate requests, so a partial case is possible. I would accept the ticket and first message in one backend operation, use a MongoDB transaction where supported, and add an idempotency key so retrying the same submission does not create duplicates. Schedule classification after the write succeeds.

## Authentication and AI

**21. How does login work?**

Signup creates a company and admin. Passwords are hashed with bcryptjs using cost 12. Login checks that the account is active and compares the submitted password with the hash. The signed JWT contains userId, companyId, role and name and expires in seven days. Axios adds it as a Bearer token. Express verifies it using JWT_SECRET. A signed JWT payload is readable, so keep secrets out of it.

**22. How does a customer chat without login?**

The backend generates 24 random bytes encoded as 48 hex characters. The client stores the ticket ID and guest token for session restoration. Possession of the token grants access to that chat. This is different from the staff JWT. I would keep guest tokens out of URLs and staff responses, limit their lifetime and review browser storage risks.

**23. How do you keep companies and roles separate?**

Staff queries use the companyId from the verified JWT. The list also restricts agents to their assigned tickets. Detail, update and staff message routes do not consistently check assignment. I would centralize that check and test with two companies and two agents in the same company. Changing a user’s role or active flag should also invalidate stale access.

**24. What exactly makes this AI-powered? Did you train a model?**

“We integrated a pre-trained Gemini model through a backend SDK. The project combines FAQ matching, ticket classification and suggested replies for agents. We did not train a model. Some paths use ordinary JavaScript rules, so a successful FAQ answer alone does not prove Gemini ran.”

**25. How does the customer FAQ flow work?**

The code normalizes words and compares the customer’s words with FAQ questions. The strict match needs at least two overlapping words and coverage of at least 90% of the FAQ question’s normalized words. If that fails and Gemini and FAQs are available, the prompt includes recent chat and FAQ context. Otherwise the customer gets a human handoff message. That message does not itself assign an agent. The 90% rule is not measured model accuracy.

**26. How is an agent selected?**

High or urgent priority, Billing, or Complaint goes to an active admin. Otherwise the code counts each active agent’s open and in-progress tickets and chooses the lowest count. With no active agents it tries an admin. Without an eligible staff member the ticket can remain unassigned. Concurrent requests can select the same agent because counting and assigning are separate.

**27. What happens if Gemini fails?**

With no model configured, automatic classification uses keywords. If a configured model throws or returns malformed JSON during automatic routing, the helper logs the error and assignment may be skipped. The separate /api/ai/classify endpoint has its own fallback. I would share one validated fallback path and retry failed assignments. The customer reply flow can hand off to a human, and the staff suggestion flow can return a generic draft.

**28. How would you verify the AI actually ran?**

Check configuration before importing the AI module. It reads GEMINI_API_KEY during module initialization, while server.js calls dotenv.config() after static imports. A key supplied only through .env may be read too late. Load configuration first, then record which path ran without logging secrets or chat content. Verify one request with a controlled test. The source names gemini-1.5-flash, but live model availability was not tested for this guide.

## React, integration and teamwork

**29. How does React manage data?**

useState holds local values such as reply text. useEffect handles side effects such as polling and cleanup. useRef points to the end of the chat for scrolling. Zustand persists staff login state. TanStack Query fetches and caches server data. A mutation sends updates, then cache invalidation asks the UI to refresh. Axios interceptors attach the JWT and clear login state on 401. Customer chat uses fetch.

**30. Is the chat real-time?**

It uses polling. Customer chat checks roughly every 1.2 seconds and requests messages after the last known ID. A Set helps avoid displaying duplicates. Staff ticket detail refreshes messages every two seconds. Polling was simple for a hackathon, but idle chats still generate requests. At larger scale I would consider server-sent events for incoming updates or WebSockets for two-way communication.

**31. Tell me about a bug you solved.**

Use a real example. “During the hackathon, [specific symptom] affected [user]. I was responsible for [task]. I reproduced it, checked [network response or server log], found [cause] and changed [specific code]. I verified it by [repeatable test]. The result was [observed outcome].” Be ready to explain what a teammate did and what you personally changed.

Practice scenario if asked how you *would* debug a blank conversation after refresh. Inspect the saved ticket ID and guest session, check the session response, then check the messages request. If the API returns data, inspect React state and the last-message cursor. If the database has a ticket but no messages, inspect the separate first-message POST.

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

These are proposed tests. The backend package has a placeholder test script. Only describe tests you personally ran as completed.

**34. What would you improve first?**

“First I would enforce assignment and company permissions on every relevant route. Next I would save the ticket and initial message together and make routing retryable. Then I would add pagination beyond the current 100-ticket list limit and measure polling load.” Explain one improvement in detail before listing others.

**35. What did you learn from working under a deadline?**

Choose one actual team decision. Explain what you prioritized, how you agreed on an API request and response format, how you handled integration, and what you postponed. Give an observable result such as a working demo if that happened. Avoid invented performance numbers.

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
