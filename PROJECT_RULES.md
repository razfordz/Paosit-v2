# PROJECT_RULES.md

## Project

PaoSit — AI Proactive Welfare Platform

---

# Core Principle

This is **NOT** a welfare lookup website.

This is an AI-powered platform that proactively discovers citizens who are eligible for welfare.

Every UI, animation, component, and interaction should reinforce this concept.

---

# Design Philosophy

Follow an Apple-like product philosophy.

The interface should feel:

* Minimal
* Premium
* Human-centered
* Government technology
* Trustworthy
* Calm
* Spacious

Avoid dashboard clutter.

Less is more.

---

# Design System

Primary Color

* Blue
* Cyan
* White

Neutral

* White
* Gray

Avoid

* Bright red
* Neon colors
* Heavy shadows
* Busy layouts

Use

* Soft shadows
* Large spacing
* Rounded corners
* Glassmorphism only when appropriate

---

# Typography

Use large typography.

Hierarchy:

Hero

48–72px

Section Title

32–48px

Subtitle

20–24px

Body

16–18px

Never make the interface text-heavy.

---

# Layout

Every page must use:

PageLayout

Never repeat page wrappers.

Maximum content width:

1280px

Generous whitespace.

Responsive by default.

---

# Folder Structure

src/

components/

common/

layout/

home/

problem/

solution/

citizen/

officer/

pipeline/

impact/

pages/

data/

hooks/

utils/

styles/

assets/

Do not create random folders.

---

# Components

Every reusable UI must become a component.

Examples:

Button

Card

Section

Badge

Timeline

Hero

Never duplicate JSX.

---

# Data

Never hardcode business text.

Store content inside

src/data

Examples

home.js

problem.js

solution.js

citizen.js

impact.js

Components should only render data.

---

# Page Structure

One page

↓

One main section component

↓

Smaller reusable components

Avoid huge files.

---

# File Size

Preferred

100–200 lines

Maximum

300 lines

If larger,

split into components.

---

# React Rules

Use

Functional Components

Use hooks only when necessary.

No class components.

Keep components pure.

---

# Tailwind Rules

Use Tailwind only.

No inline CSS.

Avoid repeated utility classes.

Extract reusable UI when needed.

---

# Naming Convention

Components

PascalCase

Example

HeroSection.jsx

Functions

camelCase

Variables

camelCase

Constants

UPPER_CASE

---

# Animation

Use subtle motion.

Preferred

Fade

Slide

Scale

Blur

Duration

200–500ms

Never use flashy animations.

---

# Icons

Use Lucide React.

Avoid mixing icon libraries.

---

# Routing

One page per route.

Pages should not contain business logic.

Pages compose sections only.

---

# Business Logic

Business logic belongs inside

utils

hooks

Never inside UI components.

---

# Mock Data

Store all mock data inside

src/data

Never hardcode arrays inside components.

---

# Comments

Only comment when necessary.

Write self-explanatory code.

---

# AI Coding Rules

When generating code:

* Never rewrite unrelated files.
* Never rename existing folders.
* Reuse existing components first.
* Keep architecture consistent.
* Preserve design language.
* Prefer composition over duplication.
* Build incrementally.
* Do not refactor the entire project unless explicitly requested.

---

# Scope Rule

Only implement what is requested.

Do not create extra pages.

Do not create future features.

Do not over-engineer.

---

# Product Vision

Every page should answer one question:

"How can the city discover citizens before citizens ask for help?"

Every design decision should support that vision.
