# HelpDeskAI website

[Project setup](../../README.md) · [Support guide](../../Guides/AI-Support-Platform-Guide.md) · [API reference](../Backend/README.md) · [Full system](../../Guides/Architecture.md)

The website is a React app. Vite runs it during development and builds static files for hosting. Tailwind provides layout utilities. Shared CSS sets colors, typography and transitions. Hugeicons supplies the interface icons.

## Run locally

Start the backend on port 5000 using the [root instructions](../../README.md#run-a-copy-on-your-computer). From this folder run `npm ci` and `npm run dev`. Open [localhost:5173](http://localhost:5173/).

[vite.config.js](vite.config.js) forwards `/api` and `/socket.io` to the local backend. The default API value is `/api`. To test against a separate API, set `VITE_API_URL=https://your-api.example/api` in this folder's `.env` and restart Vite. The backend must allow the frontend origin. Anything included in the browser build is public.

## Where each page comes from

```mermaid
flowchart TD
  HTML["index.html"] --> Main["src/main.jsx"]
  Main --> App["App.jsx and React Router"]
  App --> Home["Landing"]
  App --> Accounts["Login, Signup, Account"]
  App --> Guest["CustomerChat"]
  App --> Guard{"PrivateRoute"}
  Guard -->|Signed out| Accounts
  Guard -->|Signed in| Frame["Dashboard with Sidebar"]
  Frame --> Queue["Tickets"]
  Queue --> Detail["TicketDetail"]
  Frame -->|Admin| Admin["AdminPanel"]
  Admin --> Reports["Workspace"]
  Home --> Demo["GuideDemo and sample inbox"]
```

| Browser path | File | Responsibilities |
| --- | --- | --- |
| `/` | [Landing.jsx](src/pages/Landing.jsx) | Public introduction, example dashboard, features, setup guide, FAQs and final signup link |
| `/login` | [Login.jsx](src/pages/Login.jsx) | Sign in and return to the requested staff page |
| `/signup` | [Signup.jsx](src/pages/Signup.jsx) | Create a workspace and save the admin session |
| `/account` | [Account.jsx](src/pages/Account.jsx) | Request a reset, read emailed link details after the URL hash, submit confirmation and clear the used link |
| `/chat/:companyId` | [CustomerChat.jsx](src/pages/CustomerChat.jsx) | Guest identity, language, messages, uploads, reconnects, rating and new conversation |
| `/tickets` | [Tickets.jsx](src/pages/Tickets.jsx) | Search, filters, paging, refresh, empty and error states |
| `/tickets/:id` | [TicketDetail.jsx](src/pages/TicketDetail.jsx) | Conversation, owner, status, draft preview, message editor and delivery state |
| `/admin` | [AdminPanel.jsx](src/pages/AdminPanel.jsx) | Customer link and embed code, team, stats, AI switch, FAQs and [Workspace.jsx](src/components/Workspace.jsx) for reports, deadline and guides |

[App.jsx](src/App.jsx) defines these paths. Unknown paths redirect to login. [PrivateRoute.jsx](src/components/PrivateRoute.jsx) sends signed-out users to login and agents away from admin pages. The backend checks every protected request again.

## What remembers what

| Data | Owner | Example |
| --- | --- | --- |
| Current editor text | React component state | A reply being edited before submission |
| Staff login | Zustand in [authStore.js](src/store/authStore.js) | Saved profile and token in browser storage under `helpdesk-auth` and `helpdesk_token` |
| Staff data from the API | TanStack Query in [main.jsx](src/main.jsx) | Cached ticket lists and conversations. The default freshness period is 30 seconds with one query retry. |
| Guest session | [CustomerChat.jsx](src/pages/CustomerChat.jsx) | A company-specific saved session with a ticket ID and guest token |
| Theme | [theme.jsx](src/context/theme.jsx) and [useTheme.js](src/context/useTheme.js) | `helpdesk_theme` remembers light or midnight |
| Permanent case history | Backend and MongoDB | The next authorized read retrieves the messages again |

## Follow the Send reply button

1. `TicketDetail.jsx` collects the text and optional file. **Draft reply** asks `/ai/suggest-reply` for text and fills the editor. The agent decides whether to send it.
2. **Send reply** sends a POST request to `/messages` through [axios.js](src/api/axios.js). That client adds the base URL and staff token and uses a 15-second timeout. A 401 clears the saved staff session and opens login.
3. The server saves the message and updates the case. A successful mutation tells the browser which cached data to refresh.
4. [live.js](src/api/live.js) connects to the origin of the API address. [Dashboard.jsx](src/pages/Dashboard.jsx) listens for refresh events and marks tickets, messages, counts and reports stale. [Sidebar.jsx](src/components/Sidebar.jsx) clears the query cache when staff sign out.
5. Guest chat uses a separate Axios client for writes and browser fetch for reads. It reads batches after the last message ID, removes duplicates and checks the ticket status header. The next check runs after 30 seconds while connected or 3 seconds while disconnected. Staff ticket lists refresh every 30 seconds and conversation messages every 15 seconds.

## What the email screens show

- [TicketDetail.jsx](src/pages/TicketDetail.jsx) hides the file picker on email tickets. **Send reply** saves the text. **Pending** means queued, **sent** means Resend accepted the message and **failed** means the delivery attempts ran out. Check the mailbox for actual delivery.
- The [dashboard](src/pages/Dashboard.jsx) starts verification. [Login.jsx](src/pages/Login.jsx) links to **Forgot password?**. [Account.jsx](src/pages/Account.jsx) reads the part after `#` in the email link and sends it to the API when the form is submitted. A successful reset clears the login and cached data.
- The backend holds the [Resend settings](../../Guides/Operations.md#connect-resend). Vercel needs no mail keys. The [test report](../../Guides/Test-Results.md) distinguishes browser checks from account confirmations tested through the API.

## Change the interface

| Change | Files to edit |
| --- | --- |
| Brand, shared account layout and theme switch | [Brand.jsx](src/components/Brand.jsx) and [favicon.svg](public/favicon.svg) |
| Colors, fonts, surfaces and sidebar | [index.css](src/index.css), [Sidebar.jsx](src/components/Sidebar.jsx) and [Dashboard.jsx](src/pages/Dashboard.jsx) |
| Icons | [icons.js](src/components/icons.js) wraps individual Hugeicons imports. Reuse an existing export before adding one. |
| Landing page, demo data and sky | [Landing.jsx](src/pages/Landing.jsx), [landing.css](src/pages/landing.css) and [clouds.svg](public/clouds.svg) |
| Shared transitions | [motion.css](src/motion.css) controls the FAQ accordion, menu and theme icons, loading text, panels and hover states. |
| Scripted chat | [GuideDemo/index.tsx](src/components/GuideDemo/index.tsx), [chat.css](src/components/GuideDemo/chat.css) and [review notes](src/components/GuideDemo/REHEARSAL.md) |
| Files and case labels | [Files.jsx](src/components/Files.jsx), [StatusBadge.jsx](src/components/StatusBadge.jsx), [TicketInfo.jsx](src/components/TicketInfo.jsx) and [timeAgo.js](src/components/timeAgo.js) |
| Loading and crashes | [LoadingSpinner.jsx](src/components/LoadingSpinner.jsx) and [ErrorBoundary.jsx](src/components/ErrorBoundary.jsx) |

### Entrance and scrolling

The homepage shows the navigation, badge, two heading lines, paragraph, two links and preview in that order. Each start is 150 ms after the previous one. Most elements take 360 ms and the preview takes 550 ms. Seven gaps plus the final preview make about 1.6 seconds. Adjust `--beat` in `landing.css` to change the spacing.

The intro waits for the first layout, then plays. Clicking, focusing a control or scrolling beyond 48 pixels skips it. Direct section links skip the homepage entrance. An IntersectionObserver watches lower sections and reveals each once. The closing sky uses masked background layers so the edge blur leaves text sharp. Device reduced motion disables these effects.

## Build and review

Run `npm run lint` and `npm run build`. Serve the result with `npm run preview`. The built files are in `dist/`. [vercel.json](vercel.json) sends deep links back to `index.html` so React can choose the correct screen.

Before publishing, check both a narrow phone view and a wide desktop view. Reload the home page, skip the entrance using Tab, open a sample ticket, expand an FAQ and repeat with reduced motion. Refresh a ticket URL directly, then run the [two-window chat check](../../README.md#3-try-a-real-conversation-locally). Make sure the admin link is hidden for agents and sign-out removes the previous workspace data.
