# Aditya Gaur | Full-Stack Developer

![Version](https://img.shields.io/badge/version-1.1.0-blue)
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

- **Portrait** — The opening animation turns a dotted code symbol into my portrait using GSAP and the Canvas API.
- **Navigation** — Motion tracks scroll position to animate details like the car on GATI’s route. The site respects reduced-motion preferences.
- **Project previews** — GATI opens in a phone-sized viewer. BiteLoop and the JavaScript projects use a wider layout.
- **Themes** — The site starts in dark mode and remembers the visitor’s choice in local storage.
- **Resume** — Visitors can zoom in, open the PDF in a new tab or download it.

## Tech Stack

I used HTML, CSS, vanilla JavaScript, Canvas and SVG for the interface, GSAP and Motion for animation, and Node.js for local development and build tools. Vercel hosts the static site.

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
