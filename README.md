# pulsewidth-stuff

A browser-based, seedable drum and bass music generator.

## Run locally

Install the Node dependencies, build the browser bundle, and start the static
server:

```bash
npm install
npm run build
npm start
```

Then open `http://localhost:4173`.

For a faster edit-and-refresh loop, run `npm run build` after changes and use
`npm run serve` in another terminal.

## Deploy

This is a standalone Node app. Set `PORT` and run `npm start` on any host that
supports Node.js 18 or newer. The server serves the compiled frontend and audio
samples, and falls back to `index.html` for browser routes.

### Render

Create a new **Web Service** from this repository. Render can read the included
`render.yaml` automatically, or use these settings:

- Build command: `npm install && npm run build`
- Start command: `npm start`
- Environment: `Node`

Render supplies `PORT` automatically. After deployment, use the generated
`https://...onrender.com` URL.

Example:

```bash
PORT=8080 npm start
```

No Python or Streamlit runtime is required.
