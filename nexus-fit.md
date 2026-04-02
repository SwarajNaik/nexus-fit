# 🏋️ NEXUS FIT — Hevy Clone | Claude Code Build Prompt

## PROJECT OVERVIEW

Build a **complete Hevy workout tracker clone** called **"NEXUS FIT"** as a Single Page Application (SPA) using **HTML5, CSS3, JavaScript, and AngularJS 1.x**. This is a college project that must demonstrate mastery of all four technologies. The visual theme is **dark cyberpunk/futuristic** — think neon glows, dark grids, scanline overlays, and glitch effects.

**IMPORTANT CONSTRAINTS:**
- Tech stack is strictly: HTML5, CSS3, vanilla JavaScript, and AngularJS 1.x (loaded via CDN)
- NO backend / NO database — use `localStorage` for all data persistence
- NO React, NO Vue, NO TypeScript, NO Node.js, NO npm build tools
- Must be a pure frontend project that runs by opening `index.html` in a browser
- Use CDN links for AngularJS, Angular Route, Chart.js, and any other libraries
- All code must be well-commented explaining what each section does (for college submission)

---

## TECH STACK & CDN LINKS

```html
<!-- AngularJS 1.8.3 -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.8.3/angular.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.8.3/angular-route.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/angular.js/1.8.3/angular-animate.min.js"></script>

<!-- Chart.js for graphs -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>

<!-- Google Fonts — Cyberpunk style -->
<link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@300;400;500;600;700&family=Share+Tech+Mono&display=swap" rel="stylesheet">
```

---

## FILE / FOLDER STRUCTURE

```
nexus-fit/
├── index.html                    # Main entry — shell, nav, ng-view
├── css/
│   ├── main.css                  # Global styles, CSS variables, cyberpunk theme
│   ├── components.css            # Reusable component styles (cards, buttons, modals, forms)
│   └── animations.css            # All CSS3 keyframe animations, transitions, glitch effects
├── js/
│   ├── app.js                    # AngularJS module definition, route config, run block
│   ├── services/
│   │   ├── workout.service.js    # Workout CRUD, localStorage read/write
│   │   ├── exercise.service.js   # Exercise library data & custom exercise management
│   │   ├── routine.service.js    # Routine templates CRUD
│   │   ├── stats.service.js      # Statistics calculations, PR detection, streaks
│   │   ├── timer.service.js      # Rest timer & workout duration timer logic
│   │   ├── storage.service.js    # Generic localStorage wrapper with JSON parse/stringify
│   │   └── body.service.js       # Body measurements & muscle group mapping
│   ├── controllers/
│   │   ├── dashboard.controller.js
│   │   ├── workout.controller.js
│   │   ├── log.controller.js
│   │   ├── exercise.controller.js
│   │   ├── routine.controller.js
│   │   ├── stats.controller.js
│   │   ├── profile.controller.js
│   │   ├── history.controller.js
│   │   └── calendar.controller.js
│   ├── directives/
│   │   ├── body-heatmap.directive.js    # SVG body diagram with muscle highlighting
│   │   ├── rest-timer.directive.js      # Circular countdown timer
│   │   ├── progress-ring.directive.js   # Animated circular progress bar
│   │   ├── streak-counter.directive.js  # Animated streak display
│   │   ├── exercise-card.directive.js   # Reusable exercise card component
│   │   └── stat-counter.directive.js    # Animated number counter
│   └── filters/
│       ├── muscle-group.filter.js       # Filter exercises by muscle group
│       ├── time-ago.filter.js           # "2 hours ago" style time formatting
│       ├── duration.filter.js           # Seconds → "1h 23m" formatting
│       └── weight.filter.js             # kg/lbs formatting
├── views/
│   ├── dashboard.html
│   ├── workout-log.html
│   ├── exercise-library.html
│   ├── exercise-detail.html
│   ├── routines.html
│   ├── routine-editor.html
│   ├── history.html
│   ├── stats.html
│   ├── profile.html
│   ├── calendar.html
│   ├── body-map.html
│   └── settings.html
└── assets/
    └── (any static SVG files for body diagram if separated)
```

---

## FEATURE SPECIFICATIONS

### 1. DASHBOARD VIEW (`/dashboard` — Default Route)

**Layout:** Full-width dark dashboard with card-based grid layout.

**Components to build:**
- **Welcome Header** — Shows user name (from profile), current date, motivational quote that rotates daily
- **Weekly Activity Body Heatmap** — SVG body diagram (front view) showing which muscles were trained in the last 7 days. Muscles light up from dim cyan (1 set) to bright magenta/red (20+ sets). This is the hero visual of the app.
- **Quick Stats Row** — 4 stat cards in a horizontal row:
  - Total Workouts (all time) — animated counter on load
  - Current Streak (consecutive weeks with ≥1 workout) — with flame icon
  - This Week's Volume (total kg/lbs lifted) — with weight icon  
  - Workouts This Week — circular progress ring showing X/target
- **Recent Workouts Feed** — Last 3-5 workouts shown as cards with:
  - Workout title, date (using `timeAgo` filter), duration
  - Muscle groups targeted (colored tags)
  - Total volume, number of sets completed
  - Expand to see exercise details
- **Quick Actions** — Floating action buttons: "Start Empty Workout", "Start Routine", "Log Past Workout"

**AngularJS concepts to demonstrate:**
- `ng-repeat` for workout feed
- `ng-click` for quick actions
- Custom `stat-counter` directive with animation
- `timeAgo` custom filter
- Service injection for data

---

### 2. WORKOUT LOGGING VIEW (`/workout/new` and `/workout/active`)

This is the **core feature** — replicate Hevy's workout logging experience.

**Start Workout Screen (`/workout/new`):**
- Option to "Start Empty Workout" or "Start from Routine" (shows routine list)
- When started, shows active workout screen with running duration timer at top

**Active Workout Screen (`/workout/active`):**
- **Top Bar:**
  - Workout title (editable inline — `contenteditable` or input)
  - Running duration timer (HH:MM:SS) — uses `timer.service.js`
  - "Finish Workout" button (neon green glow)
  - "Discard" button (red)

- **Exercise List** (main content, scrollable):
  - Each exercise block shows:
    - Exercise name + muscle group tags
    - Set table with columns: SET # | PREVIOUS (last time's data) | KG | REPS | ✓ (complete checkbox)
    - Each row is a set. User fills in kg and reps, taps checkmark to complete
    - Completed sets get a neon highlight animation
    - "Add Set" button below the table
    - Set type badges: Normal, Warmup (W), Drop Set (D), Failure (F) — toggle on tap
    - Per-exercise notes (expandable textarea)
    - Three-dot menu: Replace Exercise, Remove Exercise, Reorder
  - **Rest Timer:** When a set is completed, auto-start a countdown rest timer (configurable per exercise, default 90s). Show as a circular animated overlay or bottom bar. Audio beep on completion using HTML5 Audio API.
  
- **Bottom Actions:**
  - "Add Exercise" button → opens exercise picker modal
  - "Cancel Workout" link

- **Exercise Picker Modal:**
  - Search bar with live filtering (`ng-model` + filter)
  - Filter chips: by muscle group (Chest, Back, Legs, Shoulders, Arms, Core, Cardio)
  - Filter by equipment type (Barbell, Dumbbell, Machine, Cable, Bodyweight)
  - Exercise list with muscle group icons
  - "Create Custom Exercise" button at bottom
  - Multi-select support (add several exercises at once)

**On Finish Workout:**
- Show workout summary screen:
  - Total duration, total volume, total sets
  - Muscle distribution (mini body heatmap)
  - Personal Records achieved (highlighted in gold/neon)
  - "Save Workout" button → saves to localStorage via `workout.service.js`
  - Optional: Add workout title and notes

**AngularJS concepts:**
- Two-way data binding (`ng-model`) on every input
- `ng-repeat` for exercises and sets
- `ng-show`/`ng-hide` for conditional UI (rest timer, modals)
- `ng-class` for set type styling
- `$interval` for timers
- Form validation (`ng-required`, `ng-pattern` for numbers)
- Custom `rest-timer` directive
- `$broadcast`/`$on` for timer events

---

### 3. EXERCISE LIBRARY VIEW (`/exercises`)

**Replicate Hevy's exercise database** with 50+ pre-loaded exercises.

**Layout:**
- Search bar at top with instant filtering
- Filter row: muscle group chips + equipment type dropdown
- Exercise cards in a grid/list view (toggle)
- Each card shows: Exercise name, primary muscle group, equipment type, small muscle icon

**Exercise Detail View (`/exercises/:id`):**
- Exercise name and description
- Primary & secondary muscle groups (highlighted on body SVG)
- How-to instructions (text-based, step by step)
- Equipment needed
- Exercise history: all logged sets across all workouts (table + chart)
- Performance chart (Chart.js line chart): best weight over time, volume over time, estimated 1RM over time
- Personal Records section: heaviest weight, most reps, best volume, estimated 1RM

**Custom Exercise Creator:**
- Form with fields: Name, Equipment Type (dropdown), Primary Muscle Group (multi-select), Secondary Muscle Group, Exercise Type (weight & reps, bodyweight, duration, cardio/distance)
- Save to localStorage

**Pre-loaded Exercise Database** (store as JSON in `exercise.service.js`):

Include at minimum these exercises organized by muscle group:
```
CHEST: Bench Press (Barbell), Bench Press (Dumbbell), Incline Bench Press (Barbell), Incline Bench Press (Dumbbell), Decline Bench Press, Chest Fly (Dumbbell), Cable Crossover, Push Up, Chest Dip

BACK: Deadlift (Barbell), Bent Over Row (Barbell), Bent Over Row (Dumbbell), Lat Pulldown, Seated Cable Row, T-Bar Row, Pull Up, Chin Up, Face Pull

SHOULDERS: Overhead Press (Barbell), Overhead Press (Dumbbell), Lateral Raise (Dumbbell), Front Raise, Rear Delt Fly, Arnold Press, Upright Row, Shrug (Barbell), Shrug (Dumbbell)

LEGS: Squat (Barbell), Front Squat, Leg Press, Lunges (Dumbbell), Romanian Deadlift, Leg Extension, Leg Curl, Calf Raise (Standing), Calf Raise (Seated), Bulgarian Split Squat, Hip Thrust (Barbell), Goblet Squat

ARMS: Bicep Curl (Barbell), Bicep Curl (Dumbbell), Hammer Curl, Preacher Curl, Concentration Curl, Tricep Pushdown, Overhead Tricep Extension, Skull Crusher, Close Grip Bench Press, Dip

CORE: Plank, Crunch, Hanging Leg Raise, Cable Crunch, Ab Wheel Rollout, Russian Twist, Bicycle Crunch, Mountain Climber

CARDIO: Treadmill Running, Cycling, Rowing Machine, Elliptical, Jump Rope, Stairmaster
```

Each exercise object should have:
```javascript
{
  id: 'bench_press_barbell',
  name: 'Bench Press (Barbell)',
  primaryMuscle: 'chest',
  secondaryMuscles: ['triceps', 'shoulders'],
  equipment: 'barbell',
  type: 'weight_reps', // weight_reps | bodyweight_reps | duration | cardio
  instructions: [
    'Lie on a flat bench with feet flat on the floor',
    'Grip the bar slightly wider than shoulder width',
    'Unrack the bar and lower it to your mid-chest',
    'Press the bar back up to full arm extension',
    'Keep your back slightly arched and shoulder blades retracted'
  ],
  category: 'compound'
}
```

---

### 4. ROUTINE BUILDER VIEW (`/routines`)

**Routines List:**
- Grid of routine cards showing: Routine name, number of exercises, muscle groups targeted (colored dots), last used date
- "Create New Routine" button
- Routine folders (like Hevy) — user can organize routines into folders (e.g., "Push Pull Legs", "5x5 Program")

**Routine Editor (`/routines/edit/:id`):**
- Routine name input
- Folder selector dropdown
- Exercise list (drag-and-drop reorder using HTML5 Drag & Drop API):
  - Each exercise shows: name, target sets × reps, rest time
  - Editable: sets count, target reps, target weight, rest timer duration
  - Superset grouping: drag exercises together to create supersets (visually linked with a bracket/line)
  - "Add Exercise" button → opens exercise picker
  - Remove exercise (X button with confirm)
- Notes field
- "Save Routine" button
- "Start Routine" button → pre-populates workout log

**Pre-built Routine Templates** (include 4-5 for demo):
1. **Push Pull Legs (3-day)** — Push: Bench, OHP, Lateral Raise, Tricep Pushdown, Dips. Pull: Deadlift, Pull Up, Barbell Row, Bicep Curl, Face Pull. Legs: Squat, RDL, Leg Press, Leg Curl, Calf Raise.
2. **Upper Lower (4-day)** — Upper A, Lower A, Upper B, Lower B split
3. **Full Body (3-day)** — Squat, Bench, Row, OHP, Curl, Plank
4. **5×5 Stronglifts** — Workout A (Squat, Bench, Row), Workout B (Squat, OHP, Deadlift)
5. **Bro Split (5-day)** — Chest, Back, Shoulders, Legs, Arms

---

### 5. WORKOUT HISTORY VIEW (`/history`)

**Layout:**
- Reverse-chronological list of all saved workouts
- Each workout card shows:
  - Workout title + date + duration
  - Exercises performed (abbreviated list)
  - Total volume, total sets
  - Muscle groups targeted (colored pills)
  - "PR" badge if any personal records were set
- Expandable: click to see full workout details (every exercise, every set, every rep)
- Search/filter: by date range, by exercise name, by muscle group
- Delete workout option (with confirmation modal)
- "Repeat Workout" button → starts a new workout pre-filled with same exercises

---

### 6. STATISTICS & ANALYTICS VIEW (`/stats`)

This is where the charts and data visualizations live. Use **Chart.js** for all charts.

**Dashboard Sections:**

**A. Overview Stats:**
- Total workouts, total volume lifted (all time), total time in gym, average workout duration
- All displayed with animated counter effect on page load

**B. Workout Frequency Chart:**
- Bar chart: workouts per week for the last 12 weeks
- Color-coded bars (neon cyan)

**C. Volume Over Time:**
- Line chart: total volume (kg) per week for last 12 weeks
- Gradient fill under the line (neon to transparent)

**D. Muscle Group Distribution:**
- Doughnut/Pie chart: percentage of sets per muscle group
- Time filter: Last 30 days / 3 months / All time (radio buttons with `ng-model`)
- Neon-colored segments

**E. Set Count Per Muscle Group:**
- Horizontal bar chart: total sets per muscle group
- Same time filters as above

**F. Body Heatmap (Full — front + back):**
- Full SVG body diagram (front and back view)
- Muscles colored by training frequency/volume
- Toggle between front/back views
- Time filter: Last 7 days / 30 days / 3 months

**G. Exercise Performance (Per Exercise):**
- Dropdown to select any exercise
- Line chart: weight progression over time (plot best set from each workout)
- Line chart: estimated 1RM over time (calculate using Epley formula: `1RM = weight × (1 + reps/30)`)
- Line chart: total volume per workout
- Table: all-time records — heaviest weight, most reps at a weight, best volume

**H. Personal Records Feed:**
- List of all PRs achieved, sorted by date
- Each PR shows: exercise name, new record value, date, improvement over previous

**Chart.js Styling (Cyberpunk theme):**
```javascript
// Apply to all charts
Chart.defaults.color = '#a0aec0';
Chart.defaults.borderColor = 'rgba(0, 255, 255, 0.1)';
Chart.defaults.font.family = 'Rajdhani';

// Neon color palette for datasets
const neonColors = {
  cyan: '#00f0ff',
  magenta: '#ff00ff',
  green: '#39ff14',
  orange: '#ff6600',
  purple: '#bf00ff',
  pink: '#ff1493',
  yellow: '#ffff00'
};
```

---

### 7. PROFILE VIEW (`/profile`)

**Layout:**
- User avatar placeholder (initials-based, generated from name)
- User name, join date, bio
- Stats summary: total workouts, current streak, total volume
- **Body Measurements Section:**
  - Track: Body Weight, Body Fat %, Chest, Waist, Hips, Biceps (left/right), Thighs (left/right), Calves, Neck
  - Each measurement has a history chart (line chart over time)
  - "Add Measurement" form with date picker
  - Chart shows trend over time
- **Calendar View** (linked to `/calendar`):
  - Monthly calendar grid
  - Days with workouts are highlighted in neon cyan
  - Click a date → shows that day's workout
  - Streak counter displayed above calendar
  - Week start day selector (Monday/Sunday)
- **Settings Section:**
  - Display name, units (kg/lbs), rest timer default, week start day
  - Theme accent color picker (cyan, magenta, green, orange)
  - Export data (download all localStorage data as JSON)
  - Import data (upload JSON to restore)
  - Clear all data (with confirmation)

---

### 8. CALENDAR VIEW (`/calendar`)

- Full month grid calendar
- Each day cell shows:
  - Dot indicator if workout exists
  - On hover: mini workout summary tooltip
- Click on a day: expand to show full workout details in a side panel or modal
- Navigation: previous/next month arrows
- Streak indicator at top
- "Log Past Workout" button for any past date
- Color intensity of day cells based on workout volume (darker = more volume)

---

### 9. BODY HEATMAP VIEW (`/body-map`)

**Full-page interactive body diagram.** This is the showpiece directive.

**Implementation:**
- SVG-based human body diagram with separate paths for each muscle group
- BOTH front view and back view (tab toggle or side-by-side on desktop)
- Muscle groups as SVG paths:
  ```
  FRONT: chest, abs, obliques, quads, hip flexors, front delts, biceps, forearms, tibialis
  BACK: traps, rear delts, lats, lower back, glutes, hamstrings, calves, triceps
  ```
- Each path has a unique ID and `ng-class` binding
- Color scale: no training = dim gray (#1a1a2e), light training = cool blue (#0066ff), moderate = cyan (#00f0ff), heavy = magenta (#ff00ff), intense = hot red (#ff0044)
- On hover: tooltip showing muscle name, sets this week, last trained date
- On click: navigate to filtered exercise list for that muscle group
- Time filter: Last 7 days, 30 days, 3 months

**SVG Body Diagram** — Build an inline SVG with anatomically reasonable paths. Each muscle group should be a `<path>` or `<polygon>` element with smooth curves. Style with CSS transitions for color changes (0.5s ease). Add a subtle pulsing glow animation on muscles that were trained today.

---

### 10. REST TIMER (Custom Directive)

**`<rest-timer>` Directive:**
- Circular SVG countdown timer
- Configurable duration (30s, 60s, 90s, 120s, 180s, custom)
- Visual: circular arc that depletes as time runs out
- Color transitions: cyan → yellow → red as time runs low
- Shows remaining time in center (large, Share Tech Mono font)
- Sound effect on completion (HTML5 Audio — use a generated beep or oscillator via Web Audio API)
- Auto-starts when a set is completed
- Can be paused, resumed, reset, or skipped
- "+30s" and "-30s" quick adjust buttons
- Appears as a floating overlay or bottom sheet during workout

---

## DESIGN SYSTEM — CYBERPUNK THEME

### CSS Variables (define in `:root`)

```css
:root {
  /* Background layers */
  --bg-primary: #0a0a0f;
  --bg-secondary: #12121a;
  --bg-card: #1a1a2e;
  --bg-card-hover: #22223a;
  --bg-input: #16162a;
  
  /* Neon accent colors */
  --neon-cyan: #00f0ff;
  --neon-magenta: #ff00ff;
  --neon-green: #39ff14;
  --neon-orange: #ff6600;
  --neon-red: #ff0044;
  --neon-yellow: #ffff00;
  --neon-purple: #bf00ff;
  
  /* Text */
  --text-primary: #e0e0e0;
  --text-secondary: #a0aec0;
  --text-muted: #4a5568;
  --text-accent: var(--neon-cyan);
  
  /* Borders */
  --border-color: rgba(0, 240, 255, 0.15);
  --border-glow: rgba(0, 240, 255, 0.4);
  
  /* Shadows & Glows */
  --glow-cyan: 0 0 10px rgba(0, 240, 255, 0.3), 0 0 40px rgba(0, 240, 255, 0.1);
  --glow-magenta: 0 0 10px rgba(255, 0, 255, 0.3), 0 0 40px rgba(255, 0, 255, 0.1);
  --glow-green: 0 0 10px rgba(57, 255, 20, 0.3), 0 0 40px rgba(57, 255, 20, 0.1);
  
  /* Typography */
  --font-display: 'Orbitron', sans-serif;
  --font-body: 'Rajdhani', sans-serif;
  --font-mono: 'Share Tech Mono', monospace;
  
  /* Spacing */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  
  /* Transitions */
  --transition-fast: 0.15s ease;
  --transition-normal: 0.3s ease;
  --transition-slow: 0.5s ease;
}
```

### Typography Rules

```css
/* Page titles — Orbitron, bold, uppercase, letter-spacing */
h1 { font-family: var(--font-display); font-weight: 900; text-transform: uppercase; letter-spacing: 3px; }

/* Section headers — Orbitron, medium weight */
h2, h3 { font-family: var(--font-display); font-weight: 700; letter-spacing: 1px; }

/* Body text, labels — Rajdhani */
body, p, label, span { font-family: var(--font-body); font-weight: 500; }

/* Numbers, timers, data — Share Tech Mono */
.stat-number, .timer-display, .data-value { font-family: var(--font-mono); }
```

### Key Visual Effects (CSS3)

**1. Neon Glow Text:**
```css
.neon-text {
  color: var(--neon-cyan);
  text-shadow: 0 0 7px var(--neon-cyan), 0 0 10px var(--neon-cyan), 0 0 21px var(--neon-cyan), 0 0 42px rgba(0, 240, 255, 0.5);
}
```

**2. Card Hover Effect:**
```css
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  transition: all var(--transition-normal);
}
.card:hover {
  border-color: var(--neon-cyan);
  box-shadow: var(--glow-cyan);
  transform: translateY(-2px);
}
```

**3. Scanline Overlay (on body or specific sections):**
```css
.scanlines::after {
  content: '';
  position: fixed;
  top: 0; left: 0; width: 100%; height: 100%;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 240, 255, 0.03) 2px,
    rgba(0, 240, 255, 0.03) 4px
  );
  pointer-events: none;
  z-index: 9999;
}
```

**4. Glitch Text Animation (for headers):**
```css
@keyframes glitch {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}
```

**5. Grid Background:**
```css
body {
  background-color: var(--bg-primary);
  background-image:
    linear-gradient(rgba(0, 240, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 240, 255, 0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}
```

**6. Animated Progress Ring (SVG + CSS):**
```css
.progress-ring circle {
  transition: stroke-dashoffset 1s ease;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
}
```

**7. Set Completion Animation:**
```css
@keyframes setComplete {
  0% { background: var(--bg-card); }
  50% { background: rgba(0, 240, 255, 0.2); box-shadow: inset 0 0 20px rgba(0, 240, 255, 0.3); }
  100% { background: rgba(0, 240, 255, 0.05); }
}
```

**8. Neon Button:**
```css
.btn-neon {
  background: transparent;
  border: 2px solid var(--neon-cyan);
  color: var(--neon-cyan);
  padding: 10px 24px;
  font-family: var(--font-display);
  text-transform: uppercase;
  letter-spacing: 2px;
  cursor: pointer;
  transition: all var(--transition-normal);
  position: relative;
  overflow: hidden;
}
.btn-neon:hover {
  background: rgba(0, 240, 255, 0.1);
  box-shadow: var(--glow-cyan);
  text-shadow: 0 0 5px var(--neon-cyan);
}
```

---

### Navigation — Bottom Tab Bar (Mobile-First)

Replicate Hevy's bottom navigation with 5 tabs:

```
[ 🏠 Dashboard ] [ 🏋️ Workout ] [ 📋 Routines ] [ 📊 Stats ] [ 👤 Profile ]
```

- Fixed bottom bar with glassmorphism background (`backdrop-filter: blur(20px)`)
- Active tab has neon underline + icon glow
- `ng-class` binding for active route detection
- On desktop (>768px): convert to side navigation rail on the left
- Smooth icon transitions on tab change

---

## DATA MODELS (localStorage Schema)

### Workout Object
```javascript
{
  id: 'wkt_1711234567890',
  title: 'Push Day',
  date: '2026-03-28T10:30:00Z',  // ISO string
  duration: 4520,                  // seconds
  notes: 'Felt strong today',
  exercises: [
    {
      exerciseId: 'bench_press_barbell',
      notes: 'Went heavier than last week',
      restTimerSeconds: 120,
      sets: [
        { setNumber: 1, type: 'warmup', weight: 40, reps: 12, completed: true, isPersonalRecord: false },
        { setNumber: 2, type: 'normal', weight: 60, reps: 10, completed: true, isPersonalRecord: false },
        { setNumber: 3, type: 'normal', weight: 80, reps: 8, completed: true, isPersonalRecord: true },
        { setNumber: 4, type: 'drop', weight: 60, reps: 12, completed: true, isPersonalRecord: false },
        { setNumber: 5, type: 'failure', weight: 40, reps: 15, completed: true, isPersonalRecord: false }
      ]
    }
    // ... more exercises
  ],
  muscleGroups: ['chest', 'triceps', 'shoulders'],  // auto-calculated
  totalVolume: 12500,  // auto-calculated (sum of weight × reps for all sets)
  totalSets: 24        // auto-calculated
}
```

### Routine Object
```javascript
{
  id: 'rtn_1711234567890',
  name: 'Push Day',
  folder: 'Push Pull Legs',
  createdAt: '2026-03-01T00:00:00Z',
  lastUsed: '2026-03-25T00:00:00Z',
  exercises: [
    {
      exerciseId: 'bench_press_barbell',
      targetSets: 4,
      targetReps: 10,
      targetWeight: 80,
      restTimerSeconds: 120,
      notes: ''
    }
  ]
}
```

### Body Measurement Object
```javascript
{
  id: 'msr_1711234567890',
  date: '2026-03-28',
  bodyWeight: 75.5,       // kg
  bodyFat: 15.2,          // percentage
  chest: 100,             // cm
  waist: 80,
  hips: 95,
  bicepLeft: 35,
  bicepRight: 35.5,
  thighLeft: 58,
  thighRight: 58,
  calf: 38,
  neck: 40
}
```

### User Profile Object
```javascript
{
  name: 'User',
  joinDate: '2026-03-01',
  bio: '',
  units: 'kg',            // kg or lbs
  weekStartDay: 'monday', // monday or sunday
  defaultRestTimer: 90,   // seconds
  accentColor: 'cyan',    // cyan, magenta, green, orange
  weeklyGoal: 4           // target workouts per week
}
```

---

## ANGULARJS ARCHITECTURE DETAILS

### Module & Route Configuration (`app.js`)

```javascript
// Module declaration with dependencies
var app = angular.module('nexusFit', ['ngRoute', 'ngAnimate']);

// Route configuration
app.config(function($routeProvider, $locationProvider) {
  $routeProvider
    .when('/dashboard', { templateUrl: 'views/dashboard.html', controller: 'DashboardController' })
    .when('/workout/new', { templateUrl: 'views/workout-log.html', controller: 'WorkoutController' })
    .when('/workout/active', { templateUrl: 'views/workout-log.html', controller: 'LogController' })
    .when('/exercises', { templateUrl: 'views/exercise-library.html', controller: 'ExerciseController' })
    .when('/exercises/:id', { templateUrl: 'views/exercise-detail.html', controller: 'ExerciseController' })
    .when('/routines', { templateUrl: 'views/routines.html', controller: 'RoutineController' })
    .when('/routines/edit/:id', { templateUrl: 'views/routine-editor.html', controller: 'RoutineController' })
    .when('/history', { templateUrl: 'views/history.html', controller: 'HistoryController' })
    .when('/stats', { templateUrl: 'views/stats.html', controller: 'StatsController' })
    .when('/profile', { templateUrl: 'views/profile.html', controller: 'ProfileController' })
    .when('/calendar', { templateUrl: 'views/calendar.html', controller: 'CalendarController' })
    .when('/body-map', { templateUrl: 'views/body-map.html', controller: 'DashboardController' })
    .when('/settings', { templateUrl: 'views/settings.html', controller: 'ProfileController' })
    .otherwise({ redirectTo: '/dashboard' });
});

// Run block — initialize default data on first load
app.run(function(StorageService) {
  StorageService.initDefaults();
});
```

### Services Pattern

All services should follow this pattern:
```javascript
app.factory('WorkoutService', function(StorageService) {
  var STORAGE_KEY = 'nexusfit_workouts';
  
  return {
    getAll: function() { /* ... */ },
    getById: function(id) { /* ... */ },
    save: function(workout) { /* ... */ },
    delete: function(id) { /* ... */ },
    getByDateRange: function(start, end) { /* ... */ },
    calculateVolume: function(workout) { /* ... */ },
    detectPRs: function(workout) { /* ... */ }
  };
});
```

### Custom Directives Pattern

```javascript
app.directive('bodyHeatmap', function() {
  return {
    restrict: 'E',           // Element directive
    scope: {
      muscleData: '=',       // Two-way binding for muscle intensity data
      view: '@',              // 'front' or 'back'
      interactive: '='        // Boolean: clickable or display-only
    },
    templateUrl: 'directives/body-heatmap.html', // or inline template
    link: function(scope, element, attrs) {
      // DOM manipulation, SVG coloring, event handlers
    }
  };
});
```

---

## IMPORTANT IMPLEMENTATION NOTES

### 1. localStorage Strategy
- Use a prefix for all keys: `nexusfit_`
- Keys: `nexusfit_workouts`, `nexusfit_routines`, `nexusfit_exercises_custom`, `nexusfit_measurements`, `nexusfit_profile`, `nexusfit_settings`
- Always JSON.stringify on save, JSON.parse on read
- Wrap in try-catch for safety
- Include data export/import functionality

### 2. PR Detection Logic
When saving a workout, compare each exercise's sets against all previous workouts:
- **Weight PR:** Heaviest weight used for ≥1 rep
- **Volume PR:** Highest total volume (weight × reps) in a single set
- **Rep PR:** Most reps at a given weight
- **1RM PR:** Highest estimated 1RM (Epley formula)
Flag PRs with a gold neon highlight

### 3. Streak Calculation
- A streak = consecutive weeks where at least 1 workout was logged
- Week boundary based on user's `weekStartDay` setting
- Display with a flame icon and animated counter

### 4. Responsive Design
- Mobile-first approach (320px minimum)
- Breakpoints: 480px (small), 768px (tablet), 1024px (desktop), 1440px (wide)
- Bottom nav on mobile → side rail on desktop
- Cards stack vertically on mobile → grid on desktop
- Touch-friendly: minimum 44px tap targets

### 5. Performance
- Lazy load Chart.js only on Stats page
- Use `ng-if` over `ng-show` for heavy components
- Debounce search inputs
- Limit `ng-repeat` with `track by` for performance
- Use one-time bindings (`::`) where data doesn't change

### 6. Demo Data
On first launch, seed localStorage with 2-3 weeks of sample workout data so the app looks populated. This is crucial for demo/presentation purposes. Include varied workouts hitting all muscle groups so charts and heatmaps look impressive.

---

## BUILD INSTRUCTIONS FOR CLAUDE CODE

Build this project step by step in this order:

### Phase 1: Foundation
1. Create the folder structure
2. Set up `index.html` with all CDN links, `ng-app`, `ng-view`, and navigation shell
3. Create `main.css` with the full cyberpunk design system (CSS variables, global styles, grid background, scanlines)
4. Create `components.css` with reusable component styles (buttons, cards, modals, forms, inputs)
5. Create `animations.css` with all keyframe animations
6. Create `app.js` with module definition, all route configurations

### Phase 2: Services (Data Layer)
7. Build `storage.service.js` — generic localStorage wrapper
8. Build `exercise.service.js` — full exercise database (50+ exercises)
9. Build `workout.service.js` — workout CRUD + volume calculation + PR detection
10. Build `routine.service.js` — routine CRUD
11. Build `stats.service.js` — all statistics calculations
12. Build `timer.service.js` — countdown and stopwatch logic
13. Build `body.service.js` — body measurement CRUD + muscle mapping

### Phase 3: Core Directives
14. Build `body-heatmap.directive.js` — SVG body with muscle highlighting
15. Build `rest-timer.directive.js` — circular countdown timer
16. Build `progress-ring.directive.js` — animated SVG ring
17. Build `stat-counter.directive.js` — animated number counter
18. Build `exercise-card.directive.js` — reusable card
19. Build `streak-counter.directive.js` — streak display

### Phase 4: Filters
20. Build all 4 custom filters

### Phase 5: Views & Controllers (Feature Pages)
21. Dashboard — view + controller
22. Workout Log — the full logging experience (this is the biggest piece)
23. Exercise Library — browse, search, filter, detail pages
24. Routine Builder — create, edit, organize routines
25. Workout History — browse past workouts
26. Statistics — all Chart.js visualizations
27. Profile — user settings, measurements, calendar
28. Calendar View — monthly grid
29. Body Map — full-page interactive heatmap
30. Settings — preferences, export/import

### Phase 6: Polish
31. Seed demo data (2-3 weeks of realistic workouts)
32. Add page transition animations
33. Add loading states / skeleton screens
34. Final responsive testing and fixes
35. Add comments throughout code explaining AngularJS concepts

---

## WHAT MAKES THIS PROJECT IMPRESSIVE FOR COLLEGE

This project demonstrates:
- **HTML5:** Semantic elements, localStorage, Audio API, SVG, Drag & Drop API, form validation, data attributes
- **CSS3:** Custom properties, Grid & Flexbox, keyframe animations, transitions, transforms, gradients, backdrop-filter, media queries, pseudo-elements, calc(), clamp(), responsive design
- **JavaScript:** DOM manipulation, JSON handling, date/time calculations, array methods (map, filter, reduce), event handling, closures, timer functions, Web Audio API
- **AngularJS:** Module system, dependency injection, routing (ngRoute), controllers, services/factories, custom directives (element & attribute), custom filters, two-way data binding, `$scope`, `$rootScope`, `$interval`, `$timeout`, `ng-repeat`, `ng-model`, `ng-class`, `ng-show/ng-hide/ng-if`, `ng-click`, `ng-change`, `ng-animate`, form validation directives, `$broadcast`/`$on` event system

**Total estimated files:** 30+
**Total estimated lines of code:** 5000-8000+
**Visual complexity:** High (cyberpunk theme, charts, SVG heatmap, animations)
**Feature complexity:** High (full CRUD, real-time timers, data analytics, PR tracking)

---

## FINAL NOTE

When building, prioritize making the app **functional and visually stunning**. Every page should feel like a cyberpunk control center. The body heatmap and the workout logger are the two hero features — spend extra time making them polished. Add subtle animations everywhere — hover effects, page transitions, set completion celebrations, PR achievement animations (confetti-like neon particles).

The app name "NEXUS FIT" should appear in the header with the glitch text effect and neon glow. The tagline below it: "BEYOND HUMAN LIMITS" in small caps with letter spacing.

**Good luck — build something legendary. 💪⚡**
