# Conventions

Rules for all code in this project. The ones marked **(lint)** are checked by ESLint, so breaking them fails the pipeline. The rest is checked in code review.

## TypeScript

- No type assertions: no `as`, no `<Type>value` **(lint)**. Only `as const` is allowed. To narrow a type, use `instanceof`, `typeof`, `in` or a small function that checks the value.
- An item read from a list by its index may be missing, and TypeScript checks it (`noUncheckedIndexedAccess`).
- No `!` after a value that can be empty **(lint)**. Handle the empty case: `?.`, `??`, or an error with a clear message.
- No `any` **(lint)**. Use `unknown` and narrow it.
- No `let` **(lint)**. Compute a value once with `const`, an array method or a small function. A value that really changes over time, such as an animation clock, lives in one typed `const state` object.
- No type argument on `querySelector`, because it is a hidden assertion **(lint)**. Use `find` from `src/lib/dom.ts`, which checks the element.
- No `enum` **(lint)**. Use a union: `'light' | 'dark'`.
- `interface` for the shape of an object, `type` for unions and computed types **(lint)**.
- Import types with `import type` or `type` **(lint)**.
- Let TypeScript infer what is obvious. Write types for component props, exported data and function parameters.
- Use `satisfies` to check a constant without losing its exact type.
- No `@ts-ignore` **(lint)**. Fix the type instead.

## Functions and names

- One function does one thing. Return early instead of nesting conditions.
- At most three parameters **(lint)**. More go into one object.
- Arrow functions assigned to `const`.
- Do not change the arguments you receive. Use `map`, `filter`, `reduce` and `toSorted` to create new values.
- `===`, never `==` **(lint)**.
- Names are full words that say what the value is. Booleans read like a statement: `visible`, `paused`.
- Name a number when its meaning is not clear from the line it is in.
- No comments. A clearer name or a smaller function replaces them. Reasons for a decision go into the commit message.
- No dead code, and nothing added "for later".

## Components

- One component per file, named in PascalCase. Other files start with a lowercase letter.
- Props are described by `interface Props`.
- Content lives in `src/data`, labels in `src/i18n/ui.ts`. Components contain no texts of their own, except proper names and labels inside a drawing.
- Read the language with `getLang(Astro.currentLocale)`.
- Line icons come from `src/data/icons.ts` through `Icon`.
- Before adding something, look for it in `src/components`, `src/lib` and `src/styles/global.css`.
- A new dependency needs a reason that a few lines of code cannot cover.

## HTML and accessibility

- The right element first: `button` for actions, `a` for addresses, `details`, `popover`, lists and headings in order. ARIA only when HTML has no answer.
- Everything works with a keyboard, and focus is always visible.
- Every label for screen readers exists in English and Polish.
- Decorative graphics have `aria-hidden="true"`.
- Text contrast is at least 4.5:1, icons and focus at least 3:1, in both themes.

## CSS

- Styles are scoped to their component. Only shared tokens and classes go to `global.css`.
- A colour used in more than one place is a custom property in `global.css`. Plain white and the canvas in `stream.ts` are the exceptions.
- Phone first, then `min-width` queries. `max-width` only for a correction that larger screens do not need. The narrowest supported width is 320 px.
- `rem` for sizes, `gap` for spacing. `px` only for thin lines, drawings and widths shared with a script. No `!important`.

## JavaScript in the browser

- Content is complete without JavaScript. Scripts only add to it.
- All movement stops with `prefers-reduced-motion: reduce`.
- Content never starts an animation from transparent on page load.
- Animations do not run off screen.

## Tests

- New logic comes with a test that fails without it.
- Calculations go to Vitest, behaviour in the browser to Playwright.
- Find elements the way a user does: by role and name. CSS selectors only for decoration and measurements.
- Wait for a state, not for a number of milliseconds. The exception is checking that something does or does not move.

## Git

- Work goes from a feature branch to `dev`, then to `main`, through pull requests.
- Commit messages are short and in English, with a type: `feat`, `fix`, `test`, `docs`, `chore`.
- All checks from the README pass before a push.
