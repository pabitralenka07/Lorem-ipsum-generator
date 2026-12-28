# ✒️ Lorem Ipsum Studio

> **An industry-grade Lorem Ipsum generator for printing, typesetting, and digital product design.**

[![CI](https://github.com/pabitralenka07/Lorem-ipsum-generator/actions/workflows/ci.yml/badge.svg)](https://github.com/pabitralenka07/Lorem-ipsum-generator/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Tested%20with-Vitest-6E9F18?logo=vitest&logoColor=white)

**Lorem Ipsum Studio** is a fast, accessible, and thoughtfully designed placeholder copy generator built for designers, typographers, and frontend engineers. Generate paragraphs, sentences, words, or lists in **Plain Text**, **HTML**, or **Markdown**—complete with live text statistics, per-block copying, deterministic regeneration, and light/dark themes.

---

## ✨ Features

- **📐 Flexible Output Units**
  - **Paragraphs** (`1–100`, presets: `1, 3, 5, 10`)
  - **Sentences** (`1–500`, presets: `3, 5, 10, 20`)
  - **Words** (`1–2000`, presets: `25, 50, 100, 250`)
  - **List items** (`1–100`, presets: `3, 5, 8, 12`)
- **🧾 Multi-Format Export**
  - **Plain Text** (with clean prose or bulleted list rendering)
  - **HTML Markup** (properly escaped `<p>`, `<ul><li>`, and semantic markup)
  - **Markdown** (clean paragraphs and `- ` list items)
- **🎚️ Sentence Density Control** — Tune copy rhythm between **Short**, **Medium**, and **Long** sentence/paragraph bounds.
- **🏛️ Classic Opening Toggle** — Optionally start output with _"Lorem ipsum dolor sit amet, consectetur adipiscing elit."_
- **📊 Live Content Statistics** — Real-time paragraph/item count, word count, character count, and estimated reading time.
- **📋 Effortless Copy & Download** — One-click **Copy All**, individual **per-block copy** buttons, and instant file download (`.txt`, `.html`, `.md`).
- **🌗 Light & Dark Theme** — Built-in theme toggle for comfortable typesetting in any environment.
- **♿ Accessibility First** — Semantic ARIA radiogroups, `aria-live` status announcements, inline validation alerts, and full keyboard navigation.
- **⌨️ Keyboard Shortcuts**
  - `Cmd/Ctrl + Enter` — Regenerate fresh copy
  - `Cmd/Ctrl + Shift + C` — Copy all generated output

---

## 🛠️ Tech Stack

| Layer           | Technology                              |
| --------------- | --------------------------------------- |
| **Framework**   | React 19 + TypeScript 5.8               |
| **Build Tool**  | Vite                                    |
| **Copy Engine** | `lorem-ipsum` + Mulberry32 seeded PRNG  |
| **Icons**       | `lucide-react`                          |
| **Typography**  | Newsreader, Inter, JetBrains Mono       |
| **Testing**     | Vitest + Testing Library + jsdom        |
| **Quality**     | ESLint 9, Prettier 3, GitHub Actions CI |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** `20+`
- **npm** `10+`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/pabitralenka07/Lorem-ipsum-generator.git
cd Lorem-ipsum-generator

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

---

## 📜 Available Scripts

| Script                  | Description                                                                               |
| ----------------------- | ----------------------------------------------------------------------------------------- |
| `npm run dev`           | Start the Vite development server                                                         |
| `npm run build`         | Type-check and build the production bundle (`dist/`)                                      |
| `npm run preview`       | Preview the production build locally                                                      |
| `npm run typecheck`     | Run TypeScript compiler checks (`tsc -b --pretty false`)                                  |
| `npm run lint`          | Lint the codebase with ESLint                                                             |
| `npm run format`        | Format files with Prettier                                                                |
| `npm run format:check`  | Verify Prettier formatting                                                                |
| `npm test`              | Run unit and component tests with Vitest                                                  |
| `npm run test:watch`    | Run Vitest in watch mode                                                                  |
| `npm run test:coverage` | Run tests with coverage report                                                            |
| `npm run ci`            | Run the full verification pipeline (`typecheck`, `lint`, `format:check`, `test`, `build`) |

---

## 📁 Project Structure

```text
├── .github/workflows/
│   └── ci.yml                 # GitHub Actions CI pipeline
├── public/
│   └── favicon.svg            # App icon
├── src/
│   ├── components/
│   │   ├── ErrorBoundary.tsx  # Graceful UI error boundary
│   │   ├── GeneratorControls.tsx # Sidebar controls & actions
│   │   ├── Header.tsx         # App header & theme toggle
│   │   └── OutputViewer.tsx   # Formatted output, stats & per-block copy
│   ├── domain/
│   │   ├── loremGenerator.ts  # Seeded generator, validation, formatting & stats
│   │   └── loremGenerator.test.ts
│   ├── hooks/
│   │   └── useTheme.ts        # Theme state management
│   ├── styles/
│   │   ├── global.css         # Component & layout styles
│   │   └── tokens.css         # Design tokens (light/dark palettes, typography)
│   ├── test/
│   │   └── setup.ts           # Vitest + jest-dom setup
│   ├── utils/
│   │   ├── clipboard.ts       # Clipboard helper with fallback handling
│   │   ├── clipboard.test.ts
│   │   └── download.ts        # File export helper (.txt, .html, .md)
│   ├── App.tsx                # Application state & keyboard shortcuts
│   ├── App.test.tsx           # Integration & UI tests
│   └── main.tsx               # Entry point
├── index.html
├── package.json
└── vite.config.ts
```

---

## ✅ Continuous Integration

Every push and pull request to `main` or `master` runs the GitHub Actions workflow in [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on `ubuntu-latest` (Node.js 20):

1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run format:check`
5. `npm test`
6. `npm run build`

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Run `npm run ci` to ensure all checks pass
4. Commit your changes (`git commit -m "feat: add amazing feature"`)
5. Push to the branch (`git push origin feat/amazing-feature`)
6. Open a Pull Request
