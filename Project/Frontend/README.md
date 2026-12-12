# HelpDeskAI website

Start the server using the [project setup guide](../../README.md). In this folder run `npm ci`, then `npm run dev`. Open [the website](http://localhost:5173).

The development server sends API and Socket.IO requests to port 5000. For a separately hosted API, set `VITE_API_URL` before building, for example `https://api.example.com/api`. Keep secrets in the backend.

Run `npm run lint` to check the code and `npm run build` to create the website in `dist`. Run `npm run preview` to inspect the build with a configured API.

The [support guide](../../Guides/AI-Support-Platform-Guide.md) explains the staff and customer screens.
