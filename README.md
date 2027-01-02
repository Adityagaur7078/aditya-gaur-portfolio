# Aditya Gaur | Full-Stack Developer

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?logo=greensock&logoColor=black)
![Vercel](https://img.shields.io/badge/Vercel-000000?logo=vercel&logoColor=white)

[Visit my portfolio](https://aditya-gaur-portfolio-seven.vercel.app/)

I built this portfolio to show how I approach full-stack development. Each project pairs a live demo with engineering notes about a decision I made or a problem I solved.

## Featured Projects

| Project                     | What it does                                                                                | Links                                                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| GATI                        | A mobile ride-booking app with fare comparisons and separate flows for riders and captains. | [Demo](https://gati-tawny-tau.vercel.app/) · [Code](https://github.com/Adityagaur7078/GATI)                                      |
| BiteLoop                    | A food discovery app where people save dishes and food partners publish short videos.       | [Demo](https://bite-loop.vercel.app/) · [Code](https://github.com/Adityagaur7078/BiteLoop)                                       |
| 30 JavaScript Mini Projects | Browser apps and games, including a weather app, an expense tracker and a typing test.      | [Demo](https://javascript-mini-projects-seven-alpha.vercel.app/) · [Code](https://github.com/Adityagaur7078/HTML-CSS-JS-Project) |

## How the Portfolio Works

- **Portrait** — The opening animation forms a code symbol from binary digits (0 and 1), then turns them into the original dot portrait using GSAP and the Canvas API.
- **Navigation** — Motion tracks scroll position to animate details like the car on GATI’s route. The site respects reduced-motion preferences.
- **Project previews** — GATI opens in a phone-sized viewer. BiteLoop and the JavaScript projects use a wider layout.
- **Themes** — The site starts in dark mode and remembers the visitor’s choice in local storage.
- **Resume** — Visitors can view, open or download the PDF. The Open PDF button shows a ready state before opening the document, with a second-click fallback if a browser blocks the new tab.

- **Portfolio assistant** - Answers common questions locally, retrieves public GitHub data, and optionally uses a server-side Gemini model for natural-language questions with approved public profile context.
- **Contact** - Visitors can prepare an email with their message, email address and an optional phone number. Their email app handles review and sending.

## Tech Stack

I used HTML, CSS, vanilla JavaScript, Canvas and SVG for the interface, GSAP and Motion for animation, and Node.js for local development and build tools. Vercel hosts the static site and the optional serverless assistant; Upstash Redis enforces anti-abuse limits and a shared provider cooldown.

## Run Locally

Use Node.js 22.2 or newer and npm.

```bash
git clone https://github.com/Adityagaur7078/aditya-gaur-portfolio.git
cd aditya-gaur-portfolio
npm start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000).

The repository includes the browser libraries and fonts, so you can start, check and build the site without installing dependencies. Live demos require an internet connection.

## Available Commands

| Command            | Purpose                                                                        |
| ------------------ | ------------------------------------------------------------------------------ |
| `npm start`        | Start the local server with the configured security headers.                   |
| `npm run check`    | Validate assets, scripts, animations, demo restrictions and security settings. |
| `npm run build`    | Copy approved public files into `public-build/`.                               |
| `npm run preview`  | Generate a standalone HTML file with embedded assets and resume.               |
| `npm run policy`   | Regenerate the page security policy and `vercel.json`.                         |
| `npm run portrait` | Regenerate the fallback portrait from the dot data.                            |
| `npm run vendor`   | Rebuild the Motion bundle. Run `npm ci` first.                                 |

## Security and Deployment

Version 1.1.0 adds a Content Security Policy, sandboxed demo previews and a production build that publishes only approved files.

Each demo loads after a visitor clicks **Live demo**. The viewer also offers **Open in new tab**.

Without credentials the assistant uses its local knowledge base and the public GitHub API. The optional Gemini endpoint receives only a bounded question and one prior question. It uses curated professional facts and minimal public GitHub metadata, without the owner's contact identifiers, private repositories, biography or README contents. Responses are rendered as text; the application does not store chat messages. Gemini is not an unrestricted internet search engine.

### Enable Gemini on Vercel (optional)

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey).
2. Create a dedicated Redis database in [Upstash](https://console.upstash.com/). Copy its HTTPS REST URL and REST token.
3. In Vercel, open Settings > Environment Variables. Enter the following values yourself, on the server only. Never use a client-side environment-variable prefix.

| Variable                                          | Purpose                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `GEMINI_API_KEY`                                  | Gemini API key (secret)                                                                                 |
| `UPSTASH_REDIS_REST_URL`                          | HTTPS Upstash REST endpoint                                                                             |
| `UPSTASH_REDIS_REST_TOKEN`                        | Upstash REST token (secret)                                                                             |
| `GEMINI_MODEL`                                    | Optional, defaults to `gemini-helium`; verify model availability in AI Studio                           |
| `ASSISTANT_DAILY_LIMIT`                           | Optional; defaults to 0 (follow Gemini quota). Positive integer adds an owner-configured UTC daily cap. |
| `LINKEDIN_FOLLOWERS` / `LINKEDIN_FOLLOWERS_AS_OF` | Optional verified owner snapshot and YYYY-MM-DD date                                                    |
| `X_FOLLOWERS` / `X_FOLLOWERS_AS_OF`               | Optional verified owner snapshot and YYYY-MM-DD date                                                    |

4. Redeploy. As a conservative free-tier beta, AI mode is limited to India by Vercel's country header (or loopback development). In an eligible region, GET /api/assistant returns the availability status only. Visitors who confirm they are 18+ can enable AI from the chat; anyone else can use local answers. GitHub follower counts and repository metadata are queried live when available. LinkedIn and X counts are dated owner-provided snapshots only, not live.

For testing locally in Git Bash:

```bash
cp .env.example .env
# Fill the three credentials privately inside .env in your editor.
git check-ignore .env
node --env-file=.env tools/serve.mjs
```

Never paste real credentials into this README, browser JavaScript, chat, or Git. The sample .env.example contains empty placeholders; actual .env files are ignored and excluded by the public-file allowlist. The local server listens on loopback only. Keep the provider accounts on their free plans if you want to avoid charges; quota availability, terms and prices can change. Review [Gemini terms](https://ai.google.dev/gemini-api/terms), [Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing) and the Upstash plan. Google's free-tier service may use submitted content and responses to improve its products; never enter sensitive information. The application uses store:false but cannot control provider logging or data retention.

The Redis limiter is required before any Gemini request: five requests per client per minute, an optional owner-defined daily cap, and a distributed cooldown when Gemini returns a rate-limit error. By default no artificial daily cap is applied. Gemini enforces its own project/model limits; review your active quota in AI Studio. Redis stores only expiring counters and a keyed client hash, not chat data. The API validates origin, JSON size, input and output; sends only allowlisted professional context; uses structured model output; and falls back to local answers on missing credentials, regional restrictions, exhausted quota or upstream failures. Models can be mistaken and no filter guarantees perfect security. No private data or privileged GitHub token is required. The contact form opens a draft in the visitor's own mail application, rather than sending or storing messages on the server.

Before deploying, run these checks from the project root.

```bash
npm run check
npm run build
```

Vercel uses `vercel.json` to run `node tools/build.mjs`, serve `public-build/` and apply HTTP security headers.

Keep `tools/` and `vercel.json` in Git. The generated `public-build/` directory is ignored.

If you change inline scripts or approved demo origins, review the changes and run `npm run policy` before the checks.

This command rewrites `vercel.json`, so maintain custom headers in `tools/security.mjs`.

## Third-Party Credits

The bundled GSAP and Motion files retain their license notices. The Space Grotesk and DM Sans font licenses are in `assets/fonts/`.

## Connect with Me

[GitHub](https://github.com/Adityagaur7078) · [LinkedIn](https://www.linkedin.com/in/aditya-gaur-b484412bb/) · [LeetCode](https://leetcode.com/u/Aditya_decode/) · [Portfolio](https://aditya-gaur-portfolio-seven.vercel.app/)

---

Designed and developed by **Aditya Gaur**.
