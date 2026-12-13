# Checking the sample chat

[Website guide](../../../README.md) · [Animation script](index.tsx) · [Layout](chat.css) · [Kit license](kit/LICENSE)

This example sits in **How it works** on the public home page. It adapts the Stageshow ai-chat example. It uses the kit's window, field, collapsing messages and word-by-word answer. The greeting, colors, compact layout and instructions for adding an agent belong to HelpDeskAI.

## When showing email support

The animated example uses sample data. It sends no mail. To show the real workflow, open **Tickets** in the QA workspace and search for **HelpDesk QA delivery check**. Hide personal addresses before sharing the screen. Point out the automatic response and the staff reply. Both reached Gmail in the [live test](../../../../../Guides/Test-Results.md). See [Resend setup](../../../../../Guides/Operations.md#connect-resend) to repeat the test with a mailbox you control.

## What visitors should see

1. The greeting appears above the composer. A question about inviting a teammate types into the field.
2. The question moves into the conversation. The guide lookup appears briefly.
3. The answer explains where to add a teammate. Both example source labels appear afterward.
4. The answer stays in view. With reduced motion the finished exchange appears immediately.

The scene uses sample text. It never sends a customer message, creates an agent or calls Groq. The interactive ticket preview above it is a separate component in [Landing.jsx](../../pages/Landing.jsx).

## How to review a change

Run the website and open [the setup section](http://localhost:5173/#setup). Reload at 1280 and 390 CSS pixels. Check the first frame, send, lookup, completed answer and reduced-motion state. Resize between widths. Confirm that the header, question, answer and source names all fit. Check that the surrounding page has no horizontal scrollbar.

Keep the final state in `poster` consistent with the script and `WORDS`. The desktop stage is 480 by 380. Below a container width of 425 the compact stage is 358 by 324. A narrow container scales that design to fit.

## Previous rehearsal

The initial phone window was too tall and Tailwind changed the field padding. The compact crop and stylesheet order fixed those problems. The greeting alignment and field spacing were also adjusted. Both final Stageshow recordings ended with this result.

> rehearsal passed (necessary, not sufficient: references/verify.md and the fresh eye in review.md still stand)

Captured frames and reduced motion were reviewed in Chromium. Sampling gaps prevented continuous frame coverage. Physical phones and other browser engines were outside that check.
