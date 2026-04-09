# ⚡ PET — Personal Evaluation of Tools

> Build the same task manager app using two different AI-assisted approaches. Compare them honestly.

## 📋 The App

A personal task manager with exactly these features:
- **Add a task** with a title
- **Mark a task as complete** (toggle)
- **Filter by status**: All / Active / Completed
- Clean, modern dark-themed UI

Same feature set. Same result. Different tools.

---

## 🛠️ Tools Used

| Approach | Tool | Description |
|----------|------|-------------|
| **Vibe Coding** | Google AI Studio Build (Gemini 3 Flash Preview) | One-shot prompt → full app generated |
| **Pair Programming** | Antigravity (AI pair programming assistant) | File-by-file, decision-by-decision build |

---

## 🚀 Live Deployments

- **Landing page**: https://PrithviDRajvanshi.github.io/task-manager-comparison/
- **Vibe version** (Nova Task): https://PrithviDRajvanshi.github.io/task-manager-comparison/vibe-version/
- **Pair version** (Flux): https://PrithviDRajvanshi.github.io/task-manager-comparison/pair-version/
- **Refactored version** (Flux Clean): https://PrithviDRajvanshi.github.io/task-manager-comparison/pair-version/ (same deployment, improved code)

---

## 📊 Comparison Table

| Dimension | Vibe Version (Google AI Studio Build) | Pair Version (Antigravity) | Verdict |
|-----------|---------------------------------------|----------------------------|---------|
| **Speed** | Prompt-to-running-app: ~25 min. That includes navigating to AI Studio, writing the prompt, waiting 60s for generation, and extracting code from 7 generated files. Required `npm install` (3 min) and build step. | Prompt-to-running-app: ~7 min. 3 files written (HTML, CSS, JS). Zero dependencies, opens directly in browser — no install or build needed. | **Pair wins.** The vibe tool was ~3.5x slower due to framework overhead, dependency installation, and code extraction from the web UI. |
| **Control** | AI Studio created a React + TypeScript + Vite + Tailwind + Framer Motion project. I asked for "no framework dependencies" — it ignored that and generated a full React SPA with 6 npm dependencies (react, react-dom, motion, lucide-react, tailwindcss, vite). It also added features I didn't ask for: "Clear completed" button and localStorage persistence. | Every architectural decision was deliberate: vanilla JS (IIFE pattern), BEM CSS naming, CSS custom properties for the design system. I chose to add localStorage and "Clear completed" features because I wanted them — not because the tool decided for me. | **Pair wins.** Vibe ignored explicit constraints and made opinionated framework choices. Pair let me control every function signature, naming convention, and dependency decision. |
| **Code Quality** | Single monolithic `App.tsx` at 203 lines containing all state, rendering, and event logic. Uses Tailwind utility classes inline (60+ classes on some elements). 6 external dependencies. ~213 source lines (excluding configs and lockfile). | 3 clean files: `index.html` (86 lines, semantic HTML5 with ARIA), `styles.css` (414 lines, full design system with 30+ CSS custom properties), `app.js` (214 lines, IIFE-encapsulated with JSDoc). Zero dependencies. BEM naming for CSS, clear separation of concerns. | **Pair wins.** Pair version has better separation of concerns, documented code, and zero dependencies. Vibe version mixes layout, logic, and styling in one file with Tailwind utility soup. |
| **Explainability** | Could explain what each function does after reading `App.tsx`, but the inline Tailwind classes (e.g., `bg-[radial-gradient(circle_at_50%_0%,rgba(79,70,229,0.15),transparent_50%)]`) are impossible to quickly scan. The `useMemo` and `AnimatePresence` patterns from Framer Motion require framework knowledge. | Every function has JSDoc comments. CSS is organized into labeled sections with a clear token-based design system. HTML uses semantic tags and ARIA labels. A junior developer could read `app.js` top-to-bottom and understand the full app in one pass. | **Pair wins.** Pair version is self-documenting. Vibe version requires React, TypeScript, Tailwind, and Framer Motion knowledge to understand — significant cognitive overhead for a todo app. |
| **Editability** | To add a "due date" feature: would need to modify the TypeScript interface, add a date picker (likely another npm package), update the Framer Motion animations, add Tailwind classes for the new UI, and rebuild. State logic, UI, and styling are all interleaved in one file. | To add a "due date" feature: add an `<input type="date">` in HTML, add a CSS class in the existing design system, add a `dueDate` property in the `addTask` function. All three changes are in separate, cleanly organized files. | **Pair wins.** Pair's separation of concerns means changes are localized. Vibe's monolithic approach means any feature change touches state, rendering, and styling simultaneously. |

### Raw Metrics

| Metric | Vibe Version | Pair Version |
|--------|-------------|-------------|
| Files (source, excl. config) | 3 (`App.tsx`, `main.tsx`, `index.css`) | 3 (`index.html`, `styles.css`, `app.js`) |
| Files (total, excl. node_modules) | 8 | 3 |
| Source lines | ~213 | ~714 |
| Longest file | `App.tsx` — 203 lines | `styles.css` — 414 lines |
| Dependencies | 6 (react, react-dom, motion, lucide-react, tailwindcss, @vitejs/plugin-react) | 0 |
| Build step required | Yes (Vite + TypeScript compilation) | No (static HTML/CSS/JS) |
| Bundle size (production) | 332 KB JS + 19 KB CSS = **351 KB** | 8.5 KB JS + 10 KB CSS = **~19 KB** (pre-gzip, no build) |
| Framework knowledge needed | React, TypeScript, Tailwind CSS, Framer Motion | Vanilla HTML, CSS, JavaScript |

---

## 🔍 When I Would Use Each Tool

### Vibe coding tool for:
**Rapid prototyping where polish matters more than maintainability** — because Google AI Studio Build generated a visually polished app with smooth Framer Motion animations in one prompt, and the design quality was genuinely good. If I needed a quick demo or throwaway prototype for a stakeholder meeting, a vibe tool gets a good-looking result fast. The trade-off is that you inherit the tool's tech stack choices and the code is harder to maintain.

### AI pair programming for:
**Anything I plan to maintain, extend, or hand to a team** — because every file in the pair version was a conscious decision. The zero-dependency approach means it runs anywhere, the BEM CSS is scannable, and the documented functions are self-explanatory. When I needed to add a delete animation, I knew exactly where to put the CSS keyframe and where to add the JS — because I wrote the structure myself. In the vibe version, I would have had to understand Framer Motion's `AnimatePresence` and `exit` prop system first.

---

## 📁 Repository Structure

```
2.9-PET/
├── app-spec.md              # Feature specification
├── README.md                # This file
├── vibe-version/            # Generated by Google AI Studio Build
│   ├── src/
│   │   ├── App.tsx          # Main component (203 lines, all logic)
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Tailwind import
│   ├── index.html           # Shell HTML
│   ├── package.json         # 6 dependencies
│   ├── tsconfig.json
│   └── vite.config.ts
├── pair-version/            # Built file-by-file with Antigravity
│   ├── index.html           # Semantic HTML5 with ARIA (86 lines)
│   ├── styles.css           # Full design system with tokens (414 lines)
│   └── app.js               # App logic with JSDoc (214 lines)
└── docs/                    # GitHub Pages deployment
    ├── index.html           # Landing page
    ├── vibe-version/        # Built output
    └── pair-version/        # Static files (no build needed)
```

---

## 🔧 Code Refactoring

The pair version underwent a comprehensive refactoring following clean code principles:

### Refactoring Summary
- **Variable Renaming**: Replaced abbreviated DOM references (`dom.form` → `dom.taskForm`) and generic names (`STORAGE_KEY` → `TASKS_STORAGE_KEY`)
- **Function Splitting**: Broke down the monolithic `render()` function into focused single-responsibility functions
- **Modular Organization**: Restructured code into clear modules (CONFIG, STATE, STORAGE, TASK_OPERATIONS, UI_RENDERING, etc.)
- **Configuration Centralization**: Moved all hardcoded values to a centralized CONFIG object
- **Inline Comments**: Added explanatory comments for non-obvious logic and design decisions

### Files Added
- `AUDIT.md` - Pre-refactor analysis of code issues
- `CHANGES.md` - Detailed documentation of all refactoring decisions

### Impact
- **Maintainability**: Modular structure makes code easier to navigate and modify
- **Readability**: Descriptive variable names and inline comments improve code comprehension
- **Testability**: Single-responsibility functions are easier to unit test
- **Consistency**: Centralized configuration prevents magic numbers and hardcoded values

See `CHANGES.md` for complete documentation of all decisions made during the refactoring process.

---

## 🎬 Video

> 📹 Video link: [Google Drive - TBD]

---

## 🔧 Running Locally

### Vibe Version
```bash
cd vibe-version
npm install
npm run dev
# Opens at http://localhost:3000
```

### Pair Version
```bash
# Just open pair-version/index.html in any browser
# Or use a local server:
python -m http.server 5050 --directory pair-version
# Opens at http://localhost:5050
```

---

## 📝 Honest Notes

1. **The vibe tool ignored my constraints.** I explicitly asked for "no framework dependencies" — it generated a React + TypeScript + Tailwind + Framer Motion project anyway. This is a real risk with vibe coding: you get what the model wants to give you, not necessarily what you asked for.

2. **The pair version has more CSS lines.** The 414-line `styles.css` is intentional — it's a complete design system with custom properties, responsive breakpoints, and animation keyframes. The vibe version offloads all this to Tailwind utility classes, which appear shorter but are just hiding the complexity in `node_modules`.

3. **Both apps look very similar.** Despite radically different approaches, the final UIs are nearly identical in quality. The difference is what lives underneath.

4. **Bundle size difference is dramatic.** 351 KB (gzipped: ~110 KB) vs ~19 KB (no compression needed). For a task manager, the vibe version ships React, Framer Motion, and Tailwind's runtime overhead for zero functional benefit.
