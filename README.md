# cs1377-final-project

## Requirements

- **Node.js** 20.19+ or 22.12+ (22 LTS recommended; includes `npm`)
  - Download from https://nodejs.org, or with Homebrew: `brew install node@22`
  - If you use nvm: run `nvm install` in this folder (reads `.nvmrc`)
  - Check your version with `node -v`

All other dependencies (React, Vite, Tailwind CSS, TypeScript) are listed in
`package.json` and installed automatically by npm.

## Setup

```bash
git clone https://github.com/avery-espiritu/cs1377-final-project.git
cd cs1377-final-project
npm install
```

## Running

| Command           | What it does                                      |
| ----------------- | ------------------------------------------------- |
| `npm run dev`     | Start the dev server at http://localhost:5173     |
| `npm run build`   | Type-check and build for production into `dist/`  |
| `npm run preview` | Serve the production build locally                |
