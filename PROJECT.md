# Later, Me — Decision Time Capsule

## Project title
**Later, Me — Decision Time Capsule**

## Problem statement
People make everyday decisions and often forget what they expected, what mattered to them, or why they chose a particular path. Without that context, it is hard to reflect on outcomes and learn from past choices. Later, Me lets a person save a brief decision note and return to it on a date they choose.

## Target users and purpose
The app is for students and adults making personal, study, or work decisions who want a lightweight private journal. Its purpose is to preserve the reasoning and prediction behind a decision, then prompt reflection after time has passed.

## Basic features
1. Capture a decision, life category, perceived stakes, personal context, and a revisit date.
2. Compare two possible paths, record a prediction, rate confidence from 1–10, and note what could change the user's mind or what is within their control.
3. Add quick check-ins while a capsule is waiting to be revisited.
4. When revisiting, record the outcome, what was surprising, what was learned, and confidence now.
5. View private summaries of recurring categories and how confidence changes after revisiting decisions.
6. Filter capsules into all, ready to revisit, and revisited views; remove entries when desired.

## Simple wireframe
```text
┌──────────────────────────────────────────────────────────────┐
│ ✳ later, me                         A little clarity...  DATE │
├──────────────────────────────┬───────────────────────────────┤
│ YOUR PERSONAL JOURNAL        │  Decorative capsule artwork  │
│ Make a choice.               │   [ NOTE TO FUTURE ME ]       │
│ Meet it later.               │                               │
│ Short explanation            │                               │
├──────────────────────────────┴───────────────────────────────┤
│ START A CAPSULE               │ YOUR TIME CAPSULES            │
│ What’s on your mind?          │ Thoughts across time           │
│ Decision          [________]  │ [All] [Ready] [Revisited]      │
│ Category / stakes [________]  │ Private pattern summary        │
│ Why it matters    [________]  │ ┌───────────────────────────┐ │
│ Two possible paths[________]  │ │ Decision, category, stakes │ │
│ Prediction/confid.[________]  │ │ Check-in before review     │ │
│ Change mind/control[_______]  │ │ Outcome + guided reflection│ │
│ Open on [date] [Seal capsule] │ └───────────────────────────┘ │
└──────────────────────────────┴───────────────────────────────┘
```

## Technology
- **HTML, CSS, JavaScript:** responsive interface and interactive behavior.
- **Browser localStorage:** stores capsules on the user's current device without a server.
- **Google Fonts:** DM Sans, DM Mono, and Playfair Display for the visual style.

## Working prototype
Open `index.html` in a modern browser. Add a capsule with today's date to try the guided reflection flow immediately. Data stays in that browser's local storage; it is not synced between devices. Pattern summaries use only entries saved in that browser.
