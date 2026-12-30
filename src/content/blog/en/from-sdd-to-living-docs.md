---
title: Why I left SDD and how I work with AI agents now
description: My specs were six times longer than the code. This is the workflow that replaces them, explained through an example and with every file you need to set it up.
category: AI development
pubDate: 2026-12-30
translationKey: from-sdd-to-living-docs
---

I have coded with AI agents in two ways. For anything important I used **SDD** (Spec-Driven Development): spec, plan, tasks and, finally, code. When that felt like too much, I switched to something closer to **vibe coding**: asking for things, reviewing what came out and asking for more changes.

This workflow replaces both. This post explains it through an example and gives you **the complete files** to set it up on your machine.

## Why I left SDD

In one of my projects, the specs, plans and tasks added up to about 113,000 words. The production code was about 18,000. And size was not the worst part:

- **Specs describe the past.** To know how something worked today, I had to read several in order.
- **Decisions got lost** among plans, closed specs and memory files.
- **Outdated documentation misleads the agent.** In [a test with 40 projects](https://arxiv.org/abs/2610.30571), agents followed instructions that the code already contradicted 90.1% of the time.

I am keeping two things from SDD: **thinking first** and **defining what done means**.

## The idea

Document **how the project is now, by area**, instead of keeping one document per change. There are five pieces:

```text
~/.claude/skills/develop/             installed once, for every project
  SKILL.md                            the /develop command, with the whole workflow
  scripts/check-docs.mjs              warns when documents go stale

your-project/
  AGENTS.md                           project map and global rules
  .claude/rules/shopping-list.md      one document per area
  work/at-home.md                     contract and plan of a change; deleted when done
```

Tests hold the exact behavior and Git holds the history.

I use Claude Code. The idea works with other agents too, but you will have to adapt the command and the automatic loading of areas.

## The example: a recipe app

The app stores recipes and generates the shopping list. I want the list to leave out what I already have at home. The conversation is invented and condensed.

### The starting point

The agent always reads `AGENTS.md` at the start. It is short, and its area table says what else to read:

```md
# Recipe app

Plan recipes and generate the shopping list. Mobile web app that works offline.

## How to work
- Use `/develop` for any change.
- Read the affected areas before planning.
- Areas describe the present; Git keeps the history. If an area contradicts the code, report it.
- `work/` holds pending and unfinished work.

## Areas
| Read | Before changing |
|---|---|
| `.claude/rules/shopping-list.md` | Shopping list, amounts, offline use |

## Commands
- Run: `npm run dev`
- Test: `npm test`

## Conventions
- Code and project documents in English.
- Keep this file and each area under 100 lines.

## Ask first
- Adding dependencies or changing the format of stored data.
- Deploying, pushing or any other action outside this folder.

## Never
- Read, write or print secrets.
- Touch production data.
```

For now there is a single area, `.claude/rules/shopping-list.md`:

```md
---
paths:
  - "src/shopping/**"
---
# Shopping list

## Today
- Adding a recipe adds its ingredients to the list.
- The same ingredient from two recipes appears once, with the total amount.

## Decisions
- D1. The list is stored on the device, not on a server.
  Why: it must work in shops without coverage.
  Revisit if: lists need to be shared.

## Rejected
- Converting between units: the results were wrong too often.

## Traps
- Amounts are decimals. Rounding before adding gives wrong totals.
```

It says how the list works today, what was decided and why, what was ruled out and what looks right but fails. Thanks to `paths`, Claude Code [loads this document](https://code.claude.com/docs/en/memory.md) when it reads a file in that folder. The map covers the moment before that, when the agent is planning and has not opened any files yet.

### 1. I ask for the change

```text
/develop I don't want the list to include what I already have at home
```

I do not say what to read or how to do it. That is the job of `~/.claude/skills/develop/SKILL.md`, which contains the whole workflow:

```md
---
name: develop
description: Develop any change in a project - feature, fix, refactor, performance, upgrade or pending work - with a short contract, a reviewed implementation plan, verified slices and living documentation by area. Also prepares a project to work this way.
argument-hint: <what you want | continue NAME | note IDEA | setup>
---
Request: $ARGUMENTS

Reply in the user's language. Write project documents in English.
Work in this session; do not split roles between subagents.

The project's own instructions win over this file.

- Empty request: list `work/` with each status and ask what to do.
- `note` (or "anota"): save the idea in `work/<name>.md` with status `idea`, and stop.
- `continue` (or "continúa"): read that work file and resume where its status says: at the pending approval, or at the first unfinished slice.
- `setup`: follow "Prepare a project" below.

## 1. Understand
- Use the map in `AGENTS.md` to choose the affected areas. Read them before planning, then the code and tests. Check `work/` for related items.
- If the request contradicts a decision, say which one and ask whether to keep or replace it.
- If a document contradicts the code, report it. Do not assume either is right.
- If there is no area map, use the instructions and documents the project has. Trivial changes and fixes need no preparation. For anything else, offer to prepare the project as part of the contract.

## 2. Agree
Choose by risk, not by type:
- **Trivial and reversible:** no contract; do it and verify it.
- **Fix:** reproduce it and find the root cause first; use the `systematic-debugging` skill if available. Ask only if the fix changes agreed behavior, is risky or has several reasonable solutions.
- **Everything else:** show a contract of about 20 lines and wait for approval:
  - Goal, in one sentence
  - Done when: observable results and how each will be checked
  - Decisions that apply, by area and number, and any new or replaced one
  - Not included
  - Questions only the user can answer, each with a default
  - Slices, each working end to end
  - Actions that need permission

If the user replies with a question, answer it and add one line saying that approval is still pending. Do not repeat the contract unless it changed.

For a refactor, state what must stay the same. For performance, measure first and set a target. For an upgrade, state what may break and how to go back.

If the user asks, or the session may end before approval, save the contract in `work/<name>.md` at this point.

## 3. Plan
The contract says what; the plan says how. Write one after every approved contract, unless the user says to go without it. Trivial changes need none, and neither do fixes, unless step 2 made you ask: then the root cause and the agreed solution take the place of the contract.

- Read the affected code and tests in depth. Do not change any code until the plan is approved.
- Save the contract and the plan in `work/<name>.md`; approving the contract covers creating this file. Then show the whole plan in the chat, not a summary, so that the user can review it there. End with the points where their opinion matters most, and wait for approval.
- There is no length limit. The user must be able to spot a wrong approach without opening the code, and another session must be able to build it without deciding anything important again.
- Include code only where it clarifies a decision. Leave out points that do not apply.

General part:
- How the affected part works today, with `file:line` references
- Chosen approach and why; reasonable alternatives rejected and why
- Changes to data, interfaces and dependencies, with any migration
- Risks and how to go back

For each slice of the contract, in order:
- Files to create, change or delete, and what changes in each
- New or changed functions, types or endpoints, with their signatures
- Flow step by step, edge cases and errors
- Tests and what each one proves; the manual check where a test cannot reach
- Slices it depends on

When the user proposes changes, update the file and show in the chat only the parts that changed. Questions work as in step 2: answer, and say that approval is still pending. If the plan shows that the contract is wrong, say so and agree the new contract first.

Without a plan, save the contract in `work/<name>.md` only if the work will not fit in one session or the user asks.

## 4. Build
- Follow the plan. Adjust minor details and mention them in the report; if the approach has to change, stop and ask.
- If there is a work file, keep its status and slices current.
- One slice at a time. See a test fail for the right reason before making it pass.
- If a test cannot cover something, say so and try the real behavior another way.
- Stop for a new product decision, an unlisted dependency or any action that needs permission.

## 5. Review
- Review the complete diff once with fresh context: use `/code-review` if available, or one subagent that has not seen this conversation. Skip it for trivial changes.
- Fix real problems within scope. For the rest, offer to save each one in `work/`, so that it does not stay only in the chat.

## 6. Consolidate
- Put knowledge in the first place that fits: a test or constraint; the area file; `AGENTS.md` if it affects everything; the commit message if it is only history.
- Add a decision only if it had a reasonable alternative and limits future work. Include why. If you deduced the reason, write "Why (inferred)" until the user confirms it; if it is unknown, write "original reason not recorded".
- Replace outdated text; do not append a history. Document nothing if nothing durable changed.
- Create an area only when there is something to record, and add it to the map.
- Do not write personal paths, such as this skill's folder, in project documents.
- Delete the finished work file and check the documents from the project root: `node scripts/check-docs.mjs` if the project has it, otherwise `node "${CLAUDE_SKILL_DIR}/scripts/check-docs.mjs"`.

## 7. Report
First, go through every "done when" item. Complete any check that is missing; if you cannot, the work is not finished until the user accepts it. Remove the temporary files you created and check `git status`.

Briefly: what changed, the evidence, what was not verified and what was documented. Commit or push only if the user asks.

## Formats
`AGENTS.md`, under 100 lines:
- What the project is and who it is for, in one or two sentences.
- `## How to work`: use `/develop` for any change; read the affected areas before planning; areas describe the present and Git keeps the history; `work/` holds pending and unfinished work.
- `## Areas`: a table with the columns "Read" (path of the area file, in backticks) and "Before changing" (topics it covers).
- `## Commands`: run, test and any other check.
- `## Conventions`: only what the code does not show.
- `## Ask first` and `## Never`: the project's limits.

Area, in `.claude/rules/<area>.md`, under 100 lines:
- Front matter with `paths`: a list of quoted globs for the files it covers.
- `## Today`: how it behaves now.
- `## Decisions`: numbered `- D1.`, `- D2.`, with "Why" and, if useful, "Revisit if".
- `## Rejected`: ideas ruled out, and why.
- `## Traps`: what looks right but fails.

Work item, in `work/<name>.md`:
- `Status:` idea, waiting for contract approval, waiting for plan approval, in progress or blocked. An older "waiting for approval" means the contract.
- `Areas:` area names separated by commas.
- `## Contract`: with its slices as checkboxes, the only place that tracks progress.
- `## Plan`: `### Approach` for the general part, then one `### Slice N: <name>` per slice, without checkboxes.

## Prepare a project
Read what exists, then propose the changes and wait for approval before writing. Never overwrite existing instructions: add to them.

- **`AGENTS.md`:** if missing, create it with the format above and commands you have verified. If it exists, add only what is missing: how to work and the `## Areas` table. If the project only has a `CLAUDE.md`, put them there; if it has both, make sure `CLAUDE.md` contains `@AGENTS.md`.
- **New project:** leave the area table empty. Create areas as decisions appear.
- **Existing code:** propose the product areas it really has, eight at most, but document only the one or two that will change soon. Take behavior from the code and tests, and ask the user for reasons you cannot find. If another document already covers an area, link it in the map instead of copying it.
- **Existing SDD (`specs/`, `docs/constitution.md`, `MEMORY.md`):** ask whether to freeze it. If so, say in `AGENTS.md` that those files are history, not rules, and delete nothing. Extract only decisions that still hold in the code, and move pending work to `work/`.
```

### 2. We agree on a contract

The agent reads the area, looks at the code and proposes:

```text
Goal: keep what I already have at home off the list
Done when:
  - I can mark and unmark an ingredient as "at home"
  - when I add a recipe, marked ingredients stay off the list
  - tests pass and it has been tried in the app while offline
Decisions that apply:
  - shopping-list/D1 (on the device) → also covers these marks
Not included: expiry dates
You decide: for each ingredient, do I store only whether you have it
  ("flour: yes") or also how much ("flour: 200 g")? Default: only whether
  you have it
Slices: 1) mark and unmark  2) leave it out when adding a recipe
```

The contract says **what** will be done and replaces the spec. I correct what is missing and approve it:

```text
Only whether I have it: with amounts I'd have to record everything I use.
And tell me what was left out, in case I marked it months ago.
With that, go ahead.
```

Read "done when" carefully: if it is wrong, the agent will do a great job of building the wrong thing.

### 3. I review the plan

With the contract approved, the agent does not code yet. It reads the affected code in depth and writes **how** it intends to do it: which files it will touch, which functions change, what the edge cases are and what each test proves. It shows me the whole plan in the chat, so that I can review it right there, and saves it next to the contract in `work/at-home.md`:

```md
# At home

Status: waiting for plan approval
Areas: shopping-list

## Contract
Goal: keep ingredients the user already has at home off the shopping list.

Done when:
- An ingredient can be marked and unmarked as "at home".
- Adding a recipe leaves marked ingredients off the list.
- Adding a recipe tells the user what was left out.
- Tests pass and it has been tried in the app while offline.

Decisions:
- shopping-list/D1 stays: the marks are also stored on the device.
- New: "at home" is yes or no, without amounts. Amounts would mean recording everything that gets used.

Not included: expiry dates.

Slices:
- [ ] 1. Mark and unmark an ingredient
- [ ] 2. Leave marked ingredients out when adding a recipe, and say which

## Plan
### Approach
- Today `addRecipe` (`src/shopping/list.ts:24`) adds every ingredient, and `src/shopping/storage.ts` saves the list on the device.
- The marks are saved on their own, as a set of ingredient names.
  Rejected: a field in each list item, because clearing the list would delete the marks.
- Saved lists do not change, so there is no migration. To go back, stop reading the marks.

### Slice 1: Mark and unmark an ingredient
- `src/shopping/storage.ts`: add `getAtHome(): Set<string>` and `setAtHome(name: string, atHome: boolean): void`.
- `src/shopping/ListItem.tsx`: add an "I have it at home" button that calls `setAtHome`.
- Edge case: marking an ingredient does not remove it from the current list.
- Tests: a mark survives a reload; unmarking deletes it.
- By hand: mark and unmark while offline.

### Slice 2: Leave marked ingredients out when adding a recipe, and say which
- Depends on: slice 1.
- `src/shopping/list.ts`: `addRecipe(recipe: Recipe): { leftOut: string[] }` skips the marked ingredients and returns their names.
- `src/recipes/AddButton.tsx`: show the names in `leftOut`, if there are any.
- Edge case: if everything is at home, the list does not change and the message still appears.
- Tests: a marked ingredient stays out and is returned; the others are added with the right total.
```

At the end it points out where my opinion matters most. There is no line limit: I must be able to spot a wrong approach without opening the code. Correcting it here takes one sentence; later, it means redoing code.

```text
Put the button in the recipe too, not only in the list.
With that, go ahead. Only do the first slice today.
```

The agent updates the plan, shows me what changes and starts. Unlike SDD plans, this one does not pile up: it is deleted when the work is done. And if the change is simple, I can say when I approve the contract that it should go without a plan.

### 4. It builds in slices

Each slice works from end to end. The agent writes a failing test, makes it pass and tries the result in the app. If it finds that the approach in the plan has to change, it stops and asks me.

The second slice is for another day. In `work/at-home.md`, the status becomes `in progress` and the first slice is checked off. The next day, in a new session, this is enough:

```text
/develop continue at-home
```

### 5. It reviews and consolidates

At the end, a review that has not seen the conversation looks at all the changes, once. Then the agent deletes `work/at-home.md` and updates the area, which ends up like this:

```md
---
paths:
  - "src/shopping/**"
---
# Shopping list

## Today
- Adding a recipe adds its ingredients to the list.
- The same ingredient from two recipes appears once, with the total amount.
- Ingredients marked as "at home" are left out, and the user is told which.

## Decisions
- D1. The list and the "at home" marks are stored on the device, not on a server.
  Why: they must work in shops without coverage.
  Revisit if: lists need to be shared.
- D2. "At home" is yes or no, without amounts.
  Why: amounts would mean recording everything that gets used.

## Rejected
- Converting between units: the results were wrong too often.
- Tracking pantry amounts: too much work for the user (see D2).

## Traps
- Amounts are decimals. Rounding before adding gives wrong totals.
```

It also checks the documents with `~/.claude/skills/develop/scripts/check-docs.mjs`. The script warns when a path no longer matches any file, an area is missing from the map, a decision number is repeated or a document goes over 100 lines:

```js
// Checks that the project documents still match the project.
// Usage, from the project root: node check-docs.mjs (Node 22 or later)
import { existsSync, globSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const MAX_LINES = 100;
const SKIP = new Set(["node_modules", "build", "dist", "target", ".git"]);
const problems = [];

const read = (path) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
const list = (dir) =>
  existsSync(join(root, dir)) ? readdirSync(join(root, dir)).filter((f) => f.endsWith(".md")) : [];
const matches = (pattern) =>
  globSync(pattern, { cwd: root, exclude: (entry) => SKIP.has(entry.name ?? entry) }).length > 0;
const checkLength = (path, text) => {
  const lines = text.trimEnd().split("\n").length;
  if (lines > MAX_LINES) problems.push(`${path}: ${lines} lines (maximum ${MAX_LINES})`);
};

const mapFile = ["AGENTS.md", "CLAUDE.md"].find((file) => existsSync(join(root, file)));
if (!mapFile) {
  console.error("No AGENTS.md or CLAUDE.md here. Run this from the project root.");
  process.exit(1);
}
const agents = read(mapFile);
for (const [, path] of agents.matchAll(/`(\.claude\/rules\/[^`]+\.md)`/g)) {
  if (!existsSync(join(root, path))) problems.push(`${mapFile}: ${path} does not exist`);
}

const areas = list(".claude/rules").map((file) => file.slice(0, -3));
for (const area of areas) {
  const path = `.claude/rules/${area}.md`;
  const text = read(path);
  checkLength(path, text);
  if (!agents.includes(`\`${path}\``)) problems.push(`${path}: missing from the map in ${mapFile}`);

  const header = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? "";
  const patterns = [...header.matchAll(/^\s*- ["']?(.+?)["']?\s*$/gm)].map((m) => m[1]);
  if (!patterns.length) problems.push(`${path}: no paths, so it loads in every session`);
  for (const pattern of patterns) {
    if (!matches(pattern)) problems.push(`${path}: no file matches "${pattern}"`);
  }

  const ids = [...text.matchAll(/^- (D\d+)\./gm)].map((m) => m[1]);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) {
    problems.push(`${path}: decision ${id} is repeated`);
  }
}

const work = list("work");
for (const file of work) {
  const text = read(`work/${file}`);
  if (!/^Status: \S/m.test(text)) problems.push(`work/${file}: missing status`);
  const named = text.match(/^Areas: (.+)$/m)?.[1].split(",").map((area) => area.trim()) ?? [];
  for (const area of named) {
    if (!areas.includes(area)) problems.push(`work/${file}: unknown area "${area}"`);
  }
}

if (problems.length) {
  console.error(problems.map((problem) => `- ${problem}`).join("\n"));
  process.exit(1);
}
console.log(`OK: ${areas.length} areas, ${work.length} work items`);
```

It cannot know whether a sentence is true: I review that myself, just like the code. And I get a short report:

```text
Done: the list leaves out what you have at home and tells you.
Checked: tests pass and it was tried offline.
Review: one bug fixed ("Flour" and "flour" counted as different).
Not checked: lists with hundreds of ingredients.
Documented: shopping-list, with D2 and a new rejected idea.
```

### 6. Months later

If I ask it to "subtract the 200 grams of flour I have left", the agent finds D2 and reminds me why I ruled that out. I can still change my mind, but knowing what I had already thought through. **That is what all of this is for.**

### What if it is a bug?

```text
/develop adding two recipes gives the wrong amount of flour
```

It reproduces the bug with a test, finds the cause and fixes it. There is usually no need for a contract, a plan or documentation: the test stays.

## Set it up in your environment

You need Claude Code and, for the script, Node 22 or later.

### 1. Install the command, just once

Copy two files from this post, as they are, into your user folder:

- `~/.claude/skills/develop/SKILL.md`
- `~/.claude/skills/develop/scripts/check-docs.mjs`

On Windows, `~` is `C:\Users\your-user`. With this, `/develop` works in all your projects.

### 2. Prepare each project

Open Claude Code in the project folder, preferably on a branch, and run:

```text
/develop setup
```

The agent looks at what is there, proposes what to create and waits for your approval. You do not need to copy `AGENTS.md`, `shopping-list.md` or `at-home.md`: they belong to the example, and `/develop` creates yours in the same format.

What it proposes depends on the project:

- **If it is new**, an `AGENTS.md` with an empty area table. Areas appear with the first decisions.
- **If it already exists**, its areas, eight at most, but it only documents the one or two you will change soon. The code says what it does, but not why, so it will ask you for any reasons it cannot find.
- **If it uses SDD**, it asks whether you want to freeze the specs. It deletes nothing: it extracts the decisions that still hold in the code and moves pending work to `work/`.

Claude Code will ask for permission to write in the project's `.claude/` folder, where the areas go: accept it. Review what it writes carefully, because it will influence every later change. If your global instructions require SDD, remove that from there too.

### 3. Work

```text
/develop <what you want>        any change
/develop note <idea>            save an idea for another day
/develop continue <name>        resume unfinished work
/develop                        show what is pending
```

To check that it works, open a new session and ask for something that contradicts a saved decision. The agent should warn you before coding.

## What you lose

- **Traceability:** I can no longer follow a numbered requirement to its task. If you have to prove compliance with each one, SDD is still the better option.
- **Approvals along the way:** only two are left, the contract and the plan. You need to read both carefully, and the result too.
- **It adds no safety:** what is under "Never" is a request. If something must never happen, block it with permissions.
