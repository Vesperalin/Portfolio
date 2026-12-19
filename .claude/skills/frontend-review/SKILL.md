---
name: frontend-review
description: Code review for this portfolio site against CONVENTIONS.md. Use before every commit that changes code, and whenever Klaudia asks for a code review, a check of a change, or "przejrzyj kod".
---

# Frontend review

Review the change, not the whole project, unless asked for more.

## 1. Collect

1. Read `CONVENTIONS.md`.
2. Take the diff: uncommitted changes, or `git diff dev...HEAD` for the whole branch.
3. Read every changed file in full, and the places that use what changed.

## 2. Run the checks

Run `npm run format:check`, `npm run lint`, `npm run check`, `npm test` and `npm run test:e2e`. Report failures with their output.

## 3. Look for

In this order:

1. **Bugs:** empty values, wrong conditions, missing cleanup, behaviour on narrow screens, in the dark theme, in Polish, without JavaScript, with reduced motion.
2. **Accessibility:** element choice, names for screen readers, keyboard, focus, contrast, text that fades in on page load.
3. **Types:** anything that gets around the compiler, also where ESLint cannot see it, such as types that are too wide.
4. **Conventions:** every rule in `CONVENTIONS.md` that is not marked (lint).
5. **Simplicity:** code that repeats something existing, is not used, or can be shorter and still clear.
6. **Tests:** does new logic have a test, and would that test fail without the change?
7. **Privacy:** the repository is public. No phone number, no client names, no secrets.

Check each suspicion in the code or by running it before reporting it. Leave out matters of taste.

## 4. Report

In Polish, shortest useful form, most important first:

- `file:line`, what is wrong, what it causes, how to fix it
- **Musi być poprawione** for bugs, accessibility and broken conventions, **Warto** for the rest
- what was run and what was not checked

When there is nothing to fix, say so in one line. Fix problems only when asked, or when reviewing your own change before a commit.
