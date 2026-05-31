# KanFlow — Personal Kanban Board

A single-user, self-contained project management app. No backend, no auth, no internet required.

## Quick start

**As a desktop app (Electron):**
```bash
npm install
npm run electron:dev
```

**In the browser (Vite dev server):**
```bash
npm install
npm run dev
```
Then open [http://localhost:5173](http://localhost:5173).

On first launch you'll see three seed boards with example cards so you can see the features working immediately.

## Building a distributable

```bash
npm run electron:build:linux   # → release/*.AppImage, release/*.deb
npm run electron:build:mac     # → release/*.dmg
npm run electron:build:win     # → release/*.exe
```

## Data storage

| Mode | Location |
|---|---|
| Electron | OS user data dir — `~/.config/KanFlow/kanflow-data.json` (Linux), `~/Library/Application Support/KanFlow/` (Mac), `%APPDATA%\KanFlow\` (Win) |
| Browser | `localStorage` |

## Features

### Boards
- Create boards with custom gradient backgrounds
- Rename and delete boards from the home screen
- Board-level stats (list count, card count) shown on home screen cards

### Lists
- Add, rename, reorder (drag), and delete lists
- Collapse a list to a vertical tab to save horizontal space
- Lists remember their collapsed state

### Cards
- Add cards inline — click **+ Add a card** at the bottom of any list
- Drag cards between lists or reorder within a list
- Drag lists to reorder them on the board
- Archive or permanently delete cards from the card detail modal

### Card Detail (click any card)
- **Title** — click to edit inline
- **Description** — markdown editor with **Edit / Preview** toggle
- **Due date** — date picker; overdue cards show a red accent everywhere
- **Priority** — None / Low / Medium / High / Critical
- **Labels** — create labels with custom colors and assign them to cards
- **Checklists** — multiple checklists per card, each with a progress bar; double-click an item to rename it
- **Activity** — timestamped notes, sorted newest first
- **Move to list** — relocate a card without drag-and-drop

### Filtering
Click the **⚙ Filter** button on any board to filter visible cards by:
- Priority (any combination)
- Due date status (Overdue / Due Soon / Upcoming / No Date)
- Labels (any combination)

Cards that don't match are hidden. Active filter count shown as a badge on the button.

### Search
Press **Ctrl+K** (or **⌘K**) or click **⌕ Search** in the header. Searches card titles and descriptions across all boards. Click a result to navigate directly to that board and open the card.

### Data
- **Export board** — downloads the current board (and its lists, cards, and labels) as JSON
- **Export all** — downloads everything as a single JSON file
- **Import** — load a JSON file exported from this app; replaces all current data

All exports include the full data in a version-tagged format. Importable by dragging a `.json` file into the import dialog.

## Tech stack

| | |
|---|---|
| Framework | React 18 (functional components + hooks) |
| Build | Vite 5 |
| Drag-and-drop | @hello-pangea/dnd |
| Date handling | date-fns |
| Markdown | marked |
| Styling | CSS Modules |
| State | React Context + useReducer |
| Persistence | localStorage |

## Keyboard shortcuts

| Key | Action |
|---|---|
| `Ctrl+K` / `⌘K` | Open search |
| `Escape` | Close modal / card detail |
| `Enter` | Submit inline add forms (card, list, checklist item) |
| `Shift+Enter` | Newline in text areas (card title, add card) |

## Project structure

```
src/
  context/       State management (AppContext, reducer, actions)
  utils/         id generation, date helpers, storage, seed data, export/import
  components/
    Board/        Board view with DnD context
    Column/       List column with card droppable
    Card/         Card summary (mini view)
    CardDetail/   Full card modal (Checklist, Comments sub-components)
    Filter/       Board filter panel
    Header/       Top bar (nav, search, export, theme)
    Home/         Board overview grid
    Search/       Global search modal
    common/       Modal, ColorPicker
```
