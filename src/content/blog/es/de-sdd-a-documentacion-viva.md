---
title: Por qué dejé SDD y cómo trabajo ahora con agentes de IA
description: Mis specs ocupaban seis veces más que el código. Este es el flujo que las sustituye, explicado con un ejemplo y con todos los archivos para montarlo.
category: Desarrollo con IA
pubDate: 2026-12-30
translationKey: from-sdd-to-living-docs
---

He programado con agentes de IA de dos formas. Para lo importante usaba **SDD** (*Spec-Driven Development*): spec, plan, tareas y, por fin, código. Cuando me parecía demasiado, pasaba a algo más cercano al **vibe coding**: pedir cosas, revisar lo que salía y pedir más cambios.

Este flujo sustituye a los dos. Aquí lo explico con un ejemplo y te dejo **los archivos completos** para que lo montes en tu equipo.

## Por qué dejé SDD

En uno de mis proyectos, las specs, los planes y las tareas sumaban unas 113.000 palabras. El código de producción, unas 18.000. Y el tamaño no era lo peor:

- **Las specs cuentan el pasado.** Para saber cómo funcionaba algo hoy, tenía que leer varias en orden.
- **Las decisiones se perdían** entre planes, specs cerradas y archivos de memoria.
- **La documentación obsoleta engaña al agente.** En [una prueba con 40 proyectos](https://arxiv.org/abs/2610.30571), los agentes siguieron unas instrucciones que el código ya contradecía el 90,1 % de las veces.

De SDD me quedo con dos cosas: **pensar antes** y **definir qué significa terminar**.

## La idea

Documentar **cómo es el proyecto ahora, por áreas**, en vez de guardar un documento por cada cambio. Son cinco piezas:

```text
~/.claude/skills/develop/             se instala una vez, para todos los proyectos
  SKILL.md                            el comando /develop, con todo el flujo
  scripts/check-docs.mjs              avisa si los documentos se quedan obsoletos

tu-proyecto/
  AGENTS.md                           mapa del proyecto y reglas globales
  .claude/rules/shopping-list.md      un documento por área
  work/at-home.md                     contrato y plan de un cambio; se borra al terminar
```

Los tests guardan el comportamiento exacto y Git, el historial.

Uso Claude Code. Con otro agente, la idea sirve igual, pero tendrás que adaptar el comando y la carga automática de las áreas.

## El ejemplo: una aplicación de recetas

La aplicación guarda recetas y genera la lista de la compra. Quiero que la lista no incluya lo que ya tengo en casa. La conversación es inventada y está resumida.

### El punto de partida

El agente siempre lee `AGENTS.md` al empezar. Es corto, y su tabla de áreas le dice qué más debe leer:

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

De momento hay una sola área, `.claude/rules/shopping-list.md`:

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

Cuenta cómo funciona la lista hoy, qué se decidió y por qué, qué se descartó y qué parece correcto pero falla. Gracias a `paths`, Claude Code [carga este documento](https://code.claude.com/docs/en/memory.md) cuando lee un archivo de esa carpeta. El mapa cubre el momento anterior, cuando está planificando y aún no ha abierto ninguno.

### 1. Pido el cambio

```text
/develop no quiero que la lista incluya lo que ya tengo en casa
```

No le digo qué leer ni cómo hacerlo. De eso se encarga `~/.claude/skills/develop/SKILL.md`, que contiene todo el flujo:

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

### 2. Acordamos un contrato

El agente lee el área, mira el código y propone:

```text
Objetivo: que la lista no incluya lo que ya tengo en casa
Hecho cuando:
  - puedo marcar y desmarcar un ingrediente como «lo tengo en casa»
  - al añadir una receta, los marcados no entran en la lista
  - los tests pasan y se ha probado en la aplicación sin conexión
Decisiones que aplican:
  - shopping-list/D1 (en el dispositivo) → también para estas marcas
No incluido: caducidades
Decide tú: de cada ingrediente, ¿guardo solo si lo tienes («harina: sí»)
  o también cuánto («harina: 200 g»)? Por defecto: solo si lo tienes
Entregas: 1) marcar y desmarcar  2) descontarlo al añadir una receta
```

El contrato dice **qué** se va a hacer y sustituye a la spec. Yo corrijo lo que falta y apruebo:

```text
Solo si lo tengo: con cantidades tendría que apuntar todo lo que gasto.
Y avísame de lo que se ha quedado fuera, por si lo marqué hace meses.
Con eso, adelante.
```

Lee bien el «hecho cuando»: si está mal, el agente construirá muy bien algo equivocado.

### 3. Reviso el plan

Con el contrato aprobado, el agente todavía no programa. Lee a fondo el código afectado y escribe **cómo** piensa hacerlo: qué archivos toca, qué funciones cambian, qué casos límite hay y qué demuestra cada test. Me enseña el plan entero en el chat, para que lo revise ahí mismo, y lo guarda junto al contrato en `work/at-home.md`:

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

Al final me señala los puntos donde más le interesa mi opinión. No hay límite de líneas: debo poder detectar un mal enfoque sin abrir el código. Corregirlo aquí cuesta una frase; después, rehacer código.

```text
El botón ponlo también en la receta, no solo en la lista.
Con eso, adelante. Hoy haz solo la primera entrega.
```

El agente actualiza el plan, me enseña lo que cambia y empieza. A diferencia de los planes de SDD, este no se acumula: se borra al terminar. Y si el cambio es sencillo, al aprobar el contrato puedo decirle que lo haga sin plan.

### 4. Construye por entregas

Cada entrega funciona de principio a fin. El agente escribe un test que falla, lo hace pasar y prueba el resultado en la aplicación. Si descubre que hay que cambiar el enfoque del plan, para y me pregunta.

La segunda queda para otro día. En `work/at-home.md`, el estado pasa a `in progress` y la primera entrega queda marcada. Al día siguiente, en una sesión nueva, basta con esto:

```text
/develop continue at-home
```

### 5. Revisa y consolida

Al terminar, una revisión que no ha visto la conversación mira todos los cambios, una sola vez. Después, el agente borra `work/at-home.md` y actualiza el área, que queda así:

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

También comprueba los documentos con `~/.claude/skills/develop/scripts/check-docs.mjs`. Avisa si una ruta ya no coincide con ningún archivo, si falta un área en el mapa, si se repite una decisión o si un documento supera las 100 líneas:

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

No puede saber si una frase es cierta: eso lo reviso yo, igual que el código. Y recibo un informe corto:

```text
Hecho: la lista descuenta lo que tienes en casa y te avisa.
Comprobado: tests en verde y probado sin conexión.
Revisión: un fallo corregido («Harina» y «harina» contaban como distintos).
Sin comprobar: listas de cientos de ingredientes.
Documentado: shopping-list, con D2 y un descarte nuevo.
```

### 6. Meses después

Si pido «descuenta los 200 gramos de harina que me quedan», el agente encuentra D2 y me recuerda por qué lo descarté. Puedo cambiar de opinión, pero sabiendo lo que ya pensé. **Para eso sirve todo lo anterior.**

### ¿Y si es un error?

```text
/develop al sumar dos recetas sale mal la cantidad de harina
```

Lo reproduce con un test, busca la causa y lo corrige. Normalmente no hace falta contrato, plan ni documentación: queda el test.

## Móntalo en tu entorno

Necesitas Claude Code y, para el script, Node 22 o posterior.

### 1. Instala el comando, una sola vez

Copia dos archivos de este post, tal cual, en tu carpeta de usuario:

- `~/.claude/skills/develop/SKILL.md`
- `~/.claude/skills/develop/scripts/check-docs.mjs`

En Windows, `~` es `C:\Users\tu-usuario`. Con esto, `/develop` funciona en todos tus proyectos.

### 2. Prepara cada proyecto

Abre Claude Code en la carpeta del proyecto, mejor en una rama, y ejecuta:

```text
/develop setup
```

El agente mira lo que hay, te propone qué crear y espera tu aprobación. No tienes que copiar `AGENTS.md`, `shopping-list.md` ni `at-home.md`: son del ejemplo, y `/develop` crea los tuyos con el mismo formato.

Lo que propone depende del proyecto:

- **Si es nuevo**, un `AGENTS.md` con la tabla de áreas vacía. Las áreas aparecen con las primeras decisiones.
- **Si ya existe**, sus áreas, ocho como mucho, pero solo documenta la una o dos que vayas a tocar pronto. El código dice qué hace, pero no por qué, así que te preguntará los motivos que no encuentre.
- **Si usa SDD**, te pregunta si quieres congelar las specs. No borra nada: extrae las decisiones que siguen vigentes en el código y pasa lo pendiente a `work/`.

Claude Code te pedirá permiso para escribir en la carpeta `.claude/` del proyecto, donde van las áreas: acéptalo. Revisa bien lo que escriba, porque influirá en todos los cambios posteriores. Si tus instrucciones globales obligan a usar SDD, quítalo también de ahí.

### 3. Trabaja

```text
/develop <lo que quieres>       cualquier cambio
/develop note <idea>            guarda una idea para otro día
/develop continue <nombre>      retoma un trabajo a medias
/develop                        muestra lo pendiente
```

Para comprobar que funciona, abre una sesión nueva y pide algo que contradiga una decisión guardada. El agente debería avisarte antes de programar.

## Qué se pierde

- **Trazabilidad:** ya no puedo seguir un requisito numerado hasta su tarea. Si tienes que demostrar el cumplimiento de cada uno, SDD sigue siendo mejor opción.
- **Aprobaciones intermedias:** solo quedan dos, la del contrato y la del plan. Debes leer ambos con atención, y también el resultado.
- **No añade seguridad:** lo que aparece en «Never» es una petición. Lo que no deba ocurrir nunca, bloquéalo con permisos.
