---
name: add-lesson
description: Author a new Design Pattern Academy lesson (exercises/<id>.js plus its reference sheet, glossary entries and tests), verify it against a reference solution, package the VSIX, and install it into the "Design Patterns" VS Code profile that K:\per\design-patterns opens with. Use whenever the user wants to add, write, create, redo or rework a pattern lesson/exercise in this repo ("add Singleton", "make an Observer lesson", "redo the Strategy lesson"), or to rebuild, repackage, reinstall or ship the extension, even if they only say "ship it" or "install it in design-patterns".
---

# Add a lesson

The job has three parts: author the lesson, verify it, then ship it. To rework an existing lesson, do the same parts but only touch what changes. To ship without editing anything, jump to **Ship**.

## Author

Read these before writing anything. They are the house rules, and the tests enforce several of them:

- `README.md`: the sections "Adding an exercise", "Authoring guidance" and "Node type-stripping traps"
- `exercises/_template.js`: every field, and the contract each check must follow
- `exercises/factory-method.js`: the model to copy. It uses a probe subclass to test a base class, compares display names loosely, has an intro built from code, and puts client code in the finale.

Next, look at how the pattern is usually taught, on its Wikipedia and Refactoring.Guru pages. Learners check what they build against those pages. A lesson whose structure or names don't match them reads as wrong, even when it's correct.

The user rejected the first Factory Method redo for exactly this reason. Its factory was hidden behind `Dungeon.factoryMethod()` and called "too abstract". The fix was to make the factory visible: a `MonsterFactory` with `createMonster()`, introduced the way Wikipedia introduces `PersonFactory`. Name each role the way the references do (`XFactory`, `XStrategy`, `XBuilder`...).

What the user has asked for, and why:

- **Pick a simple, familiar domain that no other lesson uses.** Taken so far:
  - sandwiches: Builder
  - shipping: Strategy
  - monsters: Factory Method
  - furniture: Abstract Factory

  Every exercise shares one global TypeScript scope, so a new domain also keeps top-level names unique. A test checks this.
- **Show code in the intro instead of describing it.** `meta.intro` has four beats:
  - a lede
  - the problem: the naive code first, then the pattern's version. Use short `<pre class="snippet">` blocks, and write the word "problem", because a test looks for it.
  - the cast table
  - when to reach for it, and when to skip it
- **One role per step**, in the order of the cast table.
- **Client code goes in the finale** as an ungraded "Try it out", not as a graded step.
- **Self-contained.** Link public sources only. Never mention the user's blog, repos or notes; a test greps for this.
- **Don't frame the GoF version as wrong.** Explain when to use the pattern and when to skip it.
- **Grade behaviour, not typography.** Display strings compare loosely; numbers and identity compare exactly. Say so in the prose.

Mechanics that have bitten before:

- HTML lives inside JS strings. In snippets, write `&lt;` for `<` and `=&gt;` for `=>`.
- The panel prints every logged value on one line. Node wraps arrays and objects longer than about 72 characters. So checkpoints should log fields or counts, never big arrays, or the "expected" block won't match what the learner sees. `verify.js` catches this.
- Node only strips types. `enum` and constructor parameter properties fail at runtime. `abstract` is fine, and `new` on an abstract class still runs: the type-checker is the only gate.
- Quiz: three questions, options of similar length, and an explanation for each answer.

Besides `exercises/<id>.js` (use the next four-digit `meta.number`), update these:

- `reference/<id>-pattern.md`: a cheat sheet modelled on an existing one, listed in `meta.references`.
- `reference/design-patterns-glossary.md`: the role definitions, the pattern entry, and the "Exercises so far" line.
- `README.md`: add `<id>/<id>.ts` to the "Where your files go" tree.
- `test/run-tests.js`:
  - add the id to the order assertion and the reference-sheet assertion
  - add a grading section modelled on the existing ones: scaffold fails step 1, full marks, logs match `node`, and 2–4 targeted mistakes caught, each asserted on its message
  - add the solution to the shared-global-scope list
- Other lessons that mention the pattern, such as Abstract Factory's intro, if names change.

## Verify

Write the reference solution to `scratch/<id>.solution.ts` (gitignored, never shipped). Put a `// -- try it out` line above the checkpoint and demo code, so mutations are judged by the checks alone.

Then write `scratch/<id>.mutations.json`. Include an entry for:

- each mistake the lesson warns about
- each role skipped or done wrong
- a wrong value

Format: `[{ "label": "...", "find": "...", "replace": "..." }]`. Optional fields: `regex`, `flags`, and `expectFatal` for intended traps such as parameter properties.

Run both of these:

```bash
node .claude/skills/add-lesson/scripts/verify.js <id> scratch/<id>.solution.ts scratch/<id>.mutations.json
node test/run-tests.js
```

`verify.js` checks five things:

- the scaffold fails cleanly
- the solution gets full marks
- the panel's logs equal `node`'s output
- the solution type-checks under the tsconfig and globals the extension scaffolds (taken straight from `extension.js`)
- every mutation is caught by a check rather than by a crash

Read the messages printed for caught mutations. Each one is what a learner will see, so it should say what to do next.

## Ship

```bash
node .claude/skills/add-lesson/scripts/ship.js --bump minor
```

Use `minor` for a new lesson and `patch` for fixes. The script does the following, in order:

1. runs the tests, and bumps nothing if they fail
2. bumps `package.json`
3. packages with vsce, restoring the version if packaging fails
4. removes older `*.vsix` builds (pass `--keep-old` to keep them)
5. prints the install commands

Install into the **Design Patterns** profile. That is the profile the `K:\per\design-patterns` window uses. A plain `code --install-extension` goes to the Default profile and retires the copy that profile was using, which once made the academy vanish there.

Run the install in the user's terminal, not the Bash tool. In the Claude desktop app, use the terminal tool (`run_in_terminal`); otherwise hand the user the commands. The desktop app sandboxes writes under `%APPDATA%`, where VS Code keeps each profile's extension list, so an install from the Bash tool can land somewhere VS Code never reads.

```powershell
code --install-extension "K:\per\design-pattern-academy\design-pattern-academy-<version>.vsix" --profile "Design Patterns" --force
code --list-extensions --show-versions --profile "Design Patterns"
```

Then tell the user to run **Developer: Reload Window**, because a running window keeps the old copy loaded. If a lesson's scaffold changed, they also need **Reset Exercise** on it, because their old file and quiz answers won't fit.

Commit only when the user asks.
