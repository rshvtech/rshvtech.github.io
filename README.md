# PyNotes - CBSE Class 11 & 12 Computer Science (083) Python Notes

> Interactive, exam-ready Python learning platform built with **Astro + React + Tailwind**, running Python/SQL entirely in the browser via **Pyodide** and **sql.js**. Zero backend - static output only.

---

## What it is

PyNotes is a complete, polished study resource for CBSE Computer Science (083) students. It replaces thin placeholder notes with detailed, exam-ready content sourced from the official CBSE Class XI & XII books, Sumita Arora, Preeti Arora, Halvorsen's *Python Programming*, and the old supplementary Python XII book.

Every note includes explanations, runnable code examples, dry-run traces, output-prediction questions, common mistakes, exam tips, and practice challenges - plus a **Practical Lab** with 41 runnable practicals (35 Python + 6 SQL) and a **PYQ Explorer** with ~47 board-style questions.

---

## Features

| Feature | Description |
|---|---|
| **28 detailed notes** | 12 Class 11 + 16 Class 12 topics across all CBSE units |
| **Runnable Python in-browser** | Pyodide (0.26.4) - edit & run code with stdin support, no install |
| **Runnable SQL in-browser** | sql.js / SQLite - seeded students/teachers/scores DB, reset on refresh |
| **Practical Lab** | 41 practicals with code, expected output, viva, explanation |
| **PYQ Explorer** | ~47 previous-year questions with filters (class, unit, difficulty, type, marks), search, reveal answers, bookmarks |
| **Light/dark theme** | Persisted to localStorage, toggle in header |
| **Progress tracking** | Mark notes complete, bookmark questions, reading progress & TOC per note |
| **Search (⌘K)** | Command palette to jump to notes, practicals, pages |
| **Responsive UI** | Mobile sidebar + desktop navigation, no overflow |
| **Static build** | 33 pages, zero backend, deploys anywhere |

---

## Tech stack

- **Astro 4** - static site generator, content collections, MDX
- **React 18** - interactive components (playgrounds, cards, explorer)
- **Tailwind CSS** - styling, dark mode via `class` strategy
- **Pyodide 0.26.4** - browser Python runtime (offline assets in `public/pyodide/`)
- **sql.js** - browser SQLite for SQL practicals
- **CodeMirror 6** - Python/SQL code editors
- **Pagefind** - client-side search index
- **lucide-react** - icons

---

## Deployment (Cloudflare Pages)

The site is configured for **Cloudflare Pages**. To build and deploy it:

```bash
npm run deploy
```

This runs the Astro build (output in `dist/`) and then deploys using Wrangler. The project name is set to `pynotes` in `wrangler.toml`, so the live URL will be `https://pynotes.pages.dev`.

Make sure you are logged in to Cloudflare (`wrangler login`) and that a Cloudflare Pages project named `pynotes` exists (create it in the Cloudflare dashboard if needed).

---

## Project structure

```
pynotes/
├── book/                          # Source reference books (CBSE XI/XII, Sumita Arora, etc.)
├── public/
│   ├── pyodide/                   # Offline Pyodide runtime assets (0.26.4)
│   ├── sqlite3-1.0.0.zip          # Pyodide sqlite3 stdlib bundle (offline Python–SQL)
│   └── sql-wasm.wasm              # sql.js WASM binary
├── src/
│   ├── content/
│   │   ├── class11/               # 12 notes (unit-1 … unit-3)
│   │   ├── class12/               # 16 notes (unit-1 … unit-4)
│   │   ├── config.ts              # Content collections: class11, class12, pyqs, papers
│   │   └── pyqs/                  # PYQ JSON (2024 class11 & class12)
│   ├── data/
│   │   └── practicals.ts          # 41 practicals (35 Python + 6 SQL)
│   ├── components/
│   │   ├── mdx/                   # Hydration wrappers (client:visible) for interactive MDX
│   │   ├── PyPlayground.tsx       # Python editor/run/terminal/input/reset UI
│   │   ├── SqlPlayground.tsx      # SQL playground with seeded DB + Result table
│   │   ├── PredictOutput.tsx      # Output-prediction cards with reveal
│   │   ├── LabWorkbench.tsx       # Practical lab UI
│   │   ├── PyqExplorer.tsx        # PYQ explorer with filters/search/bookmarks
│   │   ├── PyqCard.tsx            # Individual PYQ card
│   │   ├── ThemeToggle.tsx        # Light/dark toggle
│   │   ├── CommandPalette.tsx     # ⌘K search
│   │   └── Callout.tsx, DryRunTable.tsx, ClassIndex.astro
│   ├── layouts/
│   │   ├── BaseLayout.astro       # Sidebar, search trigger, theme script, mobile nav
│   │   └── NoteLayout.astro       # TOC, scrollspy, reading progress, complete/bookmark
│   ├── pages/                     # Routes: /, /class11/, /class12/, /pyqs/, /practicals/, slugs
│   ├── styles/global.css          # Theme tokens / prose styles
│   └── workers/pyodide.worker.ts  # Pyodide loading, virtual files, stdin injection
├── astro.config.ts                # Astro + React + MDX + Tailwind config
├── tailwind.config.js             # Design tokens, content globs (excludes .mdx prose)
└── package.json
```

---

## URL scheme

- `/` - home
- `/class11/` - Class 11 index (12 notes)
- `/class12/` - Class 12 index (16 notes)
- `/class11/<unit>/<slug>/` - individual Class 11 note
- `/class12/<unit>/<slug>/` - individual Class 12 note
- `/pyqs/` - PYQ explorer
- `/practicals/` - practical lab

---

## Class 11 notes (12)

**Unit 1 · Computer Systems**
1. Computer System Overview
2. Number Systems & Boolean Logic

**Unit 2 · Computational Thinking & Programming**
3. Algorithms & Flowcharts
4. Python Fundamentals
5. Data Handling
6. Flow of Control
7. Strings
8. Lists
9. Tuples
10. Dictionaries
11. Modules & Libraries

**Unit 3 · Society, Law & Ethics**
12. Societal Impacts

---

## Class 12 notes (16)

**Unit 1 · Python Programming**
1. Python Revision Tour
2. Functions
3. Mutable vs Immutable
4. Exception Handling
5. File Handling
6. Binary & CSV Files
7. Stack
8. Queue
9. Searching & Sorting
10. Generators

**Unit 2 · Computer Networks**
11. Computer Networks
12. Network Protocols & Security

**Unit 3 · Database Management**
13. Database Management System
14. SQL
15. Python–SQL Connectivity

**Unit 4 · Society, Law & Ethics**
16. Societal Impacts

---

## Practicals (41 total)

**35 Python** - greeting, calculator, marks report, largest/grade/table, sum-natural, prime, fibonacci, reverse, pattern, string toolkit, sentence analysis, list analytics, list marks, tuple ops, char frequency, directory, number guessing, factorial, args, mutable-immutable, exception, text file, file analysis, pickle, CSV, stack, queue, balanced parens, search, bubble sort, insertion sort, generators, student menu.

**6 SQL** - select, aggregate, string functions, join, DML, DDL.

Each practical has: code, expected output, stdin (optional), aim, concept, explanation, and viva questions.

---

## Getting started

### Prerequisites
Node.js 18+ and npm.

### Install
```bash
cd /Users/rahulsharma/Documents/apps/pynotes
npm install
```

### Development server
```bash
npm run dev
# → http://localhost:4321
```

### Build (static)
```bash
npm run build
# → dist/ (33 pages, zero backend)
```

### Preview production build
```bash
npm run preview
# → http://localhost:4322
```

---

## Browser-run Python / SQL

- **Python:** Every `<PyPlayground>` block runs in a Web Worker with Pyodide. Press `Ctrl/⌘ + Enter` (or click Run) to execute. Supports `input()` via the Input panel, file virtualization (`story.txt`, `students.csv`, `data.txt`), and `sqlite3` for Python–SQL connectivity demos.
- **SQL:** Every `<SqlPlayground>` block runs sql.js/WASM with a seeded database. Click Run Query to execute; the DB resets on page refresh.

### Local storage keys
- `pynotes:theme` - dark/light preference
- `pynotes:progress:${cls}` - completed notes per class
- `pynotes:pyq-bookmarks` - bookmarked PYQ question IDs
- `pynotes:practicals:done` - completed practicals

---

## Content sources

Referenced books in `book/`:
- CBSE Official Computer Science with Python - Class XI & XII
- Sumita Arora - Class XI (scanned)
- Preeti Arora - Chapter 1
- Halvorsen - *Python Programming.pdf*
- `oldSUPPYTHON XII.pdf`

All notes are written exam-ready with CBSE marking-scheme alignment.

---

## Contributing

All changes are kept uncommitted until reviewed. To add a note:
1. Create `src/content/class{11|12}/unit-<n>-<topic>/<slug>.mdx` following the existing frontmatter (`title`, `unit`, `order`).
2. Use MDX components `<PyPlayground>`, `<PredictOutput>`, `<Callout>`, `<DryRunTable>` - wrapped via `client:visible` `.astro` wrappers in `src/components/mdx/`.
3. Omit `<h1>` (NoteLayout renders the title).
4. Run `npm run build` to verify.

---

## License

Private project - CBSE study material for personal/educational use.
