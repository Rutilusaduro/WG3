# Ordinance Seven — implementation design

Audience: the coder and the erotic-fiction author who will build this next. The game is a dating sim first. Weight gain is what the relationships do, not a second game running underneath them.

Everyone in the fiction is an adult. Ages stay fixed: Mira Chen 24, Sable Voss 31, June Hale 27, Liora Venn 36, Rosa Delgado 29, player 32. All sex, feeding, and move-in is consensual. A refusal ends the action. No new character under 21. The rival named below is 25 and is never a sexual partner.

Do not invent a parallel content format. Every new scene is a date node: `prose` (string or `(ctx) => string`), `choices[]` of `{ label, effects, reply, next }`, optional `end: true`. `resolveText` already substitutes `{you}`, `{name}`, and `{stage}`. New prose lives only in the slots in the author brief.

Ship the slices in order. Each slice leaves `npm test` green and the game playable. `npm test` is `node --test src/game/engine.test.js`. Extend `validateContent()` in the same slice that adds a prose slot, so a missing slot fails that test.

## 1. Verified current game

Vite + React. State lives in one object. `state.ui.mode` is the screen: `intro`, `home`, `visit`, `scene`, `queue`, `clinic`, `supplies`, `phone`, `status`.

Save key is `ordinance-seven-save-v1` in `src/game/storage.js`. Payload `version` is 1. `normalize` returns null unless `version === 1`. `engine.test.js` asserts `normalize({ version: 2 })` is null. That assertion is replaced in Slice A.

`newGame` starts day 1 with §120, inventory `pastry` 1 and `honey` 1, clinic tier 0, and all five women already met. Starting stats are the `start` blocks in each character file (affection already in the teens or higher). Stages: Mira 1, Sable 3, June 1, Liora 2, Rosa 4. Base weights 112, 148, 136, 140, 158. Metabolism 3, 4, 5, 3, 6.

Stats, 0–100: `affection`, `trust`, `dependency`, `acceptance`, `hunger`.

Twelve stages in `src/data/meta.js`: Slender, Lean, Softening, Soft & Rounded, Pleasantly Chubby, Plump, Fat, Massive, Obese, Super Obese, Near-Immobile, Immobile Blob. `THRESHOLDS` has 11 numbers (points to leave the current stage). `ADDED_MASS` has 12. `gainWeight` stops at 12 and caps points at 200. `bandOf` / `bandIndex`: early stages 1–4, mid 5–8, late 9–12.

`advanceDay` calls `computeGain` for every woman and always applies at least 1 point (`Math.max(1, Math.round(gain))`). Gain is `metabolism * activity * rate multipliers`, plus flat bonuses from dependency, acceptance, hunger, stage ≥ 10, and +8 if `pendingMeal`. Hunger then rises by 14, plus 6 if dependency ≥ 55, plus 4 if stage ≥ 9, minus 18 if a meal was pending. A stipend of §22 (§32 if clinic tier ≥ 1) is added. Phone texts are pushed for everyone. Absence of 5 days costs 1 affection. Stage ≥ 7 and dependency ≥ 40 adds 1 acceptance on even days.

`takeShift` pays §28 once per day and sets `daily.shift`. It does not spend a shared action budget. Dates, talk, care, intimacy, and feeds have their own once-per-day flags. Feed cap is 3. The long table (`src/data/table.js`) costs §25, opens on day 5, cools down 4 days, and applies `effects.all` to all five women.

Clothes are strings on each stage: `outfitName`, `clothing`, `mobility`, `mobilityTag`. Nothing is owned. `fitOf` in `src/game/selectors.js` is a ratio of `points / THRESHOLDS`.

Each woman has six dates, a 12-long `stages[]` (body, clothing, talk, event, intimacy), item `reactions` of 3 lines indexed by `bandIndex`, `texts` and `ambients` for early/mid/late, plus `overnight(woman, day)` and `tableLine(woman)`. Item reactions and the 12 existing stage bundles stay. This design adds slots; it does not ask for a rewrite of those bundles.

`effects.flag` appends to `woman.flags`. Flags already in data: `recipe`, `claimed`, `funded`, `waiver`, `subject_zero`, `refitted`, `sling`. `applyEffects` is the only writer for stats, weight, flags, rates, money, inventory, and journal.

## 2. Save version 2

Keep the localStorage key `ordinance-seven-save-v1`. The version lives in the payload. Renaming the key would hide existing saves from `loadGame`.

New games write `version: 2` and `stageScale: 12`. Slice G sets `stageScale: 16` and rewrites older v2 payloads. Do not remap stage numbers in Slice A. The 16-stage prose does not exist yet; remapping now would index off the end of `stages[]` and crash.

`normalize(raw)`:

1. If `raw.version === 1`, replace `raw` with `migrateV1toV2(raw)`.
2. If `raw.version !== 2`, return null.
3. Fill every missing field from the defaults below. Clamp numbers. Unknown `ui.mode` becomes `home`.
4. From Slice G onward, if `stageScale === 12`, run `migrateStageScale(raw)` and set `stageScale` to 16.
5. Return `withDerived(state)`.

`migrateV1toV2` does not call `gainWeight` and does not change `totalGained`, money, inventory, flags, `program`, `rates`, journal, or texts.

Per woman in a v1 save:

- Keep her stage number. Clamp to 1–12. Clamp points to `>= 0`. If a threshold exists and `points >= threshold`, set `points` to `threshold - 1` so load does not cross a stage.
- `phase = 'dating'`. The v1 text already put all five in the player's life. Do not demote them to strangers.
- `residence = 'own'`.
- `courtStrikes = 0`, `estrangedUntil = 0`, `datesDone = []`, `gifted = false`, `pendingVisit = false`, `grievances = []`, `deepPersistence = false`, `stuckSeen = {}`.
- Call `grantFittedOutfit(def, stage)` so she is wearing a garment that fits. No strain scene on load.
- Rates: if `name === 'Stillpoint'`, set `suppress: true` and delete `mult`. If `flat` is missing and the name is Spike, Keel, or Room bloom, set `flat` to 3, 4, or 2.

Top level:

- `home = { wideDoors: false, recent: [] }`.
- `career.civilian = { rank: 0, shifts: 0 }`. `career.helix = { rank: clinicTier >= 1 ? 1 : 0, shifts: 0 }`.
- `tech.unlocked = clinicTier >= 1 ? ['badge'] : []`.
- `bonds = { exclusiveId: null, open: false }`.
- `stageScale = 12`.
- If `daily.shift` was true, set `daily.slots.morning = { kind: 'work', track: 'civilian' }` and `daily.worked.civilian = true`.
- Missing women are created with `blankWoman` and then forced to `phase: 'dating'` and a fitted outfit, because v1 knew all five.

Slice C adds one normalize rule, idempotent, and only when `state.tech.programGrantDone` is not true: if any woman has `program`, push `persistence-1` into `tech.unlocked`. Then set `programGrantDone` true. New games created after Slice C set `programGrantDone: true` and do not grant the node. This keeps a pre-C enrollment from going cold when the node becomes the switch, and it does not make a later enrollment free.

## 3. State added across the whole build

`blankWoman` gains the woman fields. `newGame` gains the top-level fields. `emptyDaily` gains the daily fields in the slice named on each one. `normalize` backfills anything missing so a save from an earlier slice still loads.

```js
// woman, stored under state.women[id]
{
  phase: 'unknown',          // A. 'unknown'|'met'|'pursuing'|'dating'|'partner'|'estranged'
  courtStrikes: 0,           // A
  estrangedUntil: 0,         // A. day number; 0 means not estranged
  datesDone: [],             // A. date ids completed
  gifted: false,             // A
  pendingEvents: [],         // A. stage numbers whose event waits for dating
  pendingVisit: false,       // B. phone reply 'visit' not yet honored
  grievances: [],            // B. string ids, currently only 'stood-up'
  deepPersistence: false,    // C
  wardrobe: {                // D
    owned: [],               // { id, ruined, strainBonus? }
    wearing: null,           // garment id
    borrowed: null,          // { id, from, untilDay } or null
    strainSeen: {},          // garmentId -> true
    outBurst: {},            // garmentId -> true once an outing burst has fired
  },
  stuckSeen: {},             // E. siteId -> stage number when the scene played
  residence: 'own',          // F. 'own' | 'player'
}

// state
{
  version: 2,
  stageScale: 12,
  home: { wideDoors: false, recent: [] },   // recent: household beat ids, max 4
  career: {
    civilian: { rank: 0, shifts: 0 },
    helix: { rank: 0, shifts: 0 },
  },
  tech: { unlocked: [], programGrantDone: false },
  bonds: { exclusiveId: null, open: false, polySeen: false, polyDeclined: false, introduced: [] },
}

// daily, reset by emptyDaily()
{
  feeds: {}, dates: {}, intimacy: {}, care: {}, talk: {},
  places: {},                              // A. placeId -> true
  slots: { morning: null, afternoon: null, evening: null }, // B
  worked: { civilian: false, helix: false },                // B
  looks: {},                               // E. womanId -> true
}
```

`setPhase(woman, next)` is the only phase writer. `applyOne` calls it when `effects.phase` is set. Illegal edges leave the phase unchanged and prepend a journal line `Phase change blocked`.

```js
export const PHASE_EDGES = {
  unknown: ['met'],
  met: ['pursuing', 'estranged'],
  pursuing: ['dating', 'estranged'],
  dating: ['partner', 'estranged'],
  partner: ['estranged', 'dating'],
  estranged: ['met'],
};
```

New scene kinds, all resolved by `resolveScene` / `presentQueue`: `court`, `career`, `strain`, `burst`, `stuck`, `look`, `household`, `witness`. Meeting uses kind `court` and beat `meeting`. Queue types use the same names. `chooseScene` and `resolveQueueChoice` already apply `effects` and chain `next`. Use them.

`effects.phase` is legal on a choice. `effects.guests` is a woman-effect bundle applied only to `tableGuests(state)`, the same way `effects.all` applies to every woman. Leave `effects.all` in place. The long table switches to `effects.guests`.

Constants to add in `src/data/meta.js` in Slice A, so later slices do not hunt magic numbers:

```js
export const STAGE_COUNT = 12;     // Slice G sets 16
export const MID_AT = 5;           // bandOf: stage >= MID_AT is mid
export const LATE_AT = 9;          // Slice G sets 10. stage >= LATE_AT is late
export const PATRON_MASS = 162;    // patron if any woman's ADDED_MASS[stage-1] >= this
export const FINAL_POINTS_CAP = 200;
```

Replace the stage cap `12` in `gainWeight`, `normalize`, `stageName`, `massOf`, `progressToNext`, `StageTrack`, `MassLine`, and `Portrait` (the `Math.min(12, …)` and the title `of 12`) with `STAGE_COUNT`. Leave prose that happens to contain the number 12 alone. `bandOf` and `bandIndex` read `MID_AT` and `LATE_AT`. Patron stops using `stage >= 8` and uses `PATRON_MASS`, which is Massive on both scales (old stage 8, new stage 9).

## 4. Relationship phases

A new game knows nobody. The district is places. Women appear on the home roster only at phase `met` or later.

Day-1 stats for `newGame` only. Migration does not touch stats.

| id | stage | affection | trust | dependency | acceptance | hunger |
| --- | --- | --- | --- | --- | --- | --- |
| mira | 1 | 4 | 6 | 0 | 12 | 34 |
| sable | 3 | 8 | 10 | 2 | 40 | 36 |
| june | 1 | 2 | 8 | 0 | 10 | 32 |
| liora | 2 | 3 | 18 | 0 | 22 | 30 |
| rosa | 4 | 6 | 12 | 2 | 34 | 38 |

`hunger` still starts in the 30s so the meter is alive. `acceptance` here is how she feels about her body at her start stage, before she feels anything about the player.

### Places

New file `src/data/places.js`.

| id | name | woman | her work slot |
| --- | --- | --- | --- |
| shelf | Second Shelf | mira | evening |
| preserve | River gate | june | afternoon |
| cazuela | Cazuela | rosa | evening |
| orbit | Low Orbit | sable | evening |
| helix | Helix atrium | liora | afternoon |
| apartment | Your apartment | none | none |

`openPlace(state, placeId)`:

- Unknown woman at that place, and `daily.places[placeId]` is empty: open court beat `meeting`. Slice A does not spend a slot. Slice B spends the place's `slot` (apartment spends `evening`).
- Phase `met` or later: `go` to `visit`. Slice B spends a slot and refuses when she is not free (section 6).
- Second meeting attempt the same day: error `You already came by today.`

Meeting choices set `effects.phase` to `met`. The badge is not gated on Liora. `activateBadge` stays on the clinic screen. Her meeting may also offer a choice whose effects call the same result as `grantBadge`: `clinicTier` at least 1, helix rank at least 1, tech node `badge`, journal line, and one `nectar` if they do not already have it. `grantBadge(state)` is the shared function. Calling it twice returns the existing error `Your badge is already live.`

### Action gates

`feedCap(woman)` is 0 for `unknown` and `estranged`, 1 for `met` and `pursuing`, 3 for `dating` and `partner`. Mild items only below `dating`. Strong and extreme use the existing `refusal()` and also require `dating` or `partner`. Error strings, tested by equality:

| Situation | Error |
| --- | --- |
| Any private action on `unknown` | `You have not met her.` |
| Strong or extreme item below `dating` | `That is not a first gift.` |
| Feed cap reached | existing "enough handed to her today" string |
| Talk, date, care, intimacy, look on `estranged` | `She asked for space.` |
| Intimacy below `dating` | `You are not there yet.` |
| Care below `dating` | `That kind of help comes after she has said yes.` |
| Regular or late date below `dating` | `Ask her to make this something first.` |
| First date below `pursuing` | `She has not agreed to be courted.` |
| Enroll below `dating` | `Enrollment is a thing you ask a partner, not a stranger.` |
| Move-in below `partner` | `She has not said she is yours to live with.` |

Talk at `met` or `pursuing` opens court beat `smallTalk`, not `stages[n].talk`. Stage talk, care, and intimacy stay behind `dating`, because the existing lines already assume a lover. Intimacy keeps `intimacyBlock`. Treat the thresholds as the forward pair (affection 18, trust 12) when she is Sable, Rosa, or phase `partner`. Everyone else at `dating` uses affection 28 and trust 16, and the existing acceptance check at stage ≥ 6.

Stage-crossing still queues the body card (`type: 'stage'`). It queues `type: 'event'` only when `phase` is `dating` or `partner` and that stage object has an `event`. Otherwise push the stage number onto `woman.pendingEvents` (array; default `[]`). When `setPhase` lands on `dating` or `partner`, move `pendingEvents` into the queue as event items and clear the array.

Ambients and the long table only consider `dating` and `partner`. `tableGuests(state)` is that set. `openTable` lock order: day < 5 uses the existing day string; else if Rosa is not a guest or guests are fewer than 2, return `Rosa will not lay the long table until she is seeing you and one other woman is too.`; else the existing money and cooldown strings. Table prose maps `tableLine` over guests only. Table choices use `effects.guests`, not `effects.all`.

Phone threads render for `pursuing`, `dating`, and `partner`. `advanceDay` pushes a text on that cadence: pursuing when `nextDay % 3 === 0`, dating and partner every night. Unknown, met, and estranged get no new texts. Absence affection −1 applies only at `dating` and `partner`. Hunger ticks only at `met` or later. Unknown women stay frozen at their start stats until the meeting.

### Court numbers

`courtCheck(def, woman, state, beat)` returns `{ ok: true }` or `{ ok: false }`. The caller opens a scene on failure, not a toast, except for the hard errors in the table above (estranged, exclusive boundary, cooldown).

Cooldown key `court` uses the existing `cooldowns` map and `tickMap`. A rejection sets `court` to 3. While it is set, `askOut` returns error `Give her a few days.`

| id | gift to reach pursuing (affection, trust) | dating | partner | move-in | exclusive |
| --- | --- | --- | --- | --- | --- |
| mira | 14, 12 | 18, 16 | 40, 32 | 48, 45 | accepts |
| sable | 10, 8 | 14, 12 | 34, 24 | 42, 36 | refuses |
| june | 16, 18 | 20, 20 | 42, 36 | 50, 48 | prefers |
| liora | 12, 20 | 16, 22 | 36, 40 | 44, 50 | accepts |
| rosa | 12, 12 | 16, 14 | 38, 28 | 46, 40 | accepts |

`askOut` from `met`: if the pursuing pair is met and `cooldowns.court` is empty and `bonds.exclusiveId` is null or is this woman, open beat `accept`. The accept choice sets `phase: 'pursuing'`. If the pair is not met, open beat `reject`.

`proposeDating` from `pursuing`: requires `datesDone` to include her first-date id and the dating pair. Opens beat `official`. The yes choice sets `phase: 'dating'`. Otherwise beat `reject`.

`proposePartner` from `dating`: requires the partner pair. Opens beat `commit`.

Exclusive is a choice inside `commit`, not a default.

- Choice "Be with me" sets `phase: 'partner'` and does not set `exclusiveId`.
- Choice "Be with me, only you": if `exclusive` is `accepts`, set `phase: 'partner'` and `bonds.exclusiveId` to her id. If `exclusive` is `refuses` (Sable), her `exclusiveCounter` node plays instead; one choice sets `partner` with exclusive left null, the other leaves her at `dating`. If `exclusive` is `prefers` (June) and trust < 40, she stays `dating` via the reject reply inside the commit node. If trust ≥ 40 she takes `partner` without exclusive and the engine pushes flag `knows-others`.
- While `exclusiveId` is set, `askOut` and `proposeDating` on anyone else return error `You told ${name} this was only her.` Breakup clears `exclusiveId` when it matches.

Rejection engine, after the reject choice resolves: `courtStrikes += 1`, affection −1, cooldown 3. On the third strike, `setPhase(estranged)`, `estrangedUntil = day + 6`, affection −6 more, and append `def.courtScenes.reject.final` to the reply. The author writes `final`. The author does not write a branch for the count.

`breakUp` from `dating` or `partner` opens beat `breakup`. Engine effects, not authored numbers: affection −12, trust −6, dependency −4, `phase: 'estranged'`, `estrangedUntil = day + 6`, `residence` back to `own` if she lived with the player, clear exclusive if it was her. The kind choice adds trust +2 on top. The blunt choice adds affection −4 on top.

`returnScene` is available from the map when phase is `estranged` and `day >= estrangedUntil`. Success choice: `phase: 'met'`, `courtStrikes = 0`, cooldown `court` 2.

First-date ids, field `tier: 'first'` on the existing date. `tier: 'regular'` on the rest. `tier: 'late'` on mira `platform-night`, sable `court`, june `transfer`, liora `dictation`, rosa `throne`. First dates: mira `shelf`, sable `vip`, june `ridge`, liora `lab-tour`, rosa `market`. `openDate` checks tier against phase, then the existing `date.locked`.

`giveGift` once per woman (`gifted`). Price comes off money. Usable at `met` through `partner`. Effects at `met` or `pursuing`: affection +3, trust +2, weight 0. At `dating` or `partner`: affection +1, trust +1. Opens beat `gift`. Gifts:

| id | name | price |
| --- | --- | --- |
| mira | Used copy of the feast novel she cites | 12 |
| sable | A thin gold chain | 18 |
| june | A paper map of the ridge | 8 |
| liora | A bound blank notebook that is not Helix stock | 14 |
| rosa | A wooden spoon from another kitchen | 10 |

Rival, Mira only. On `advanceDay`, if `day >= 10`, her phase is `met` or `pursuing`, `datesDone` has no `shelf`, and flags lack `rival-seen`: push flag `rival-seen` and queue court beat `rival`. Eliot is 25, a classmate, offscreen. He asks her to a reading. Choices: tell her to go (if phase is `pursuing`, affection −2), ask her not to (trust +1 if trust ≥ 12, else she goes and affection −1), or go with her as a friend (affection +2, does not set `pursuing` by itself). No sex, no weight.

Poly. The first time a second woman reaches `dating`, `bonds.open` is false, `bonds.exclusiveId` is null, and `bonds.polySeen` is false, queue court beat `poly` and set `polySeen` true. Choices: "We are open" sets `bonds.open = true`. "I need to think" sets nothing. "I should stop" sets `bonds.polyDeclined = true` and does not break anyone. The queue does not repeat because `polySeen` is already true. Jealousy prose in Slice F reads `bonds.open`.

Introductions. If Rosa is `dating` or `partner` and Sable is `unknown`, the map shows `Rosa says come to the club`. It opens Sable's meeting at node `rosa` instead of `a`. One alternate paragraph. No other introduction chains.

### Court scene ids

Stored on the character as `courtScenes[beat]`, same node shape as a date. Beats: `meeting`, `smallTalk`, `accept`, `reject`, `official`, `commit`, `breakup`, `return`, `gift`. Sable also has `exclusiveCounter` as a node id inside `commit`. Mira also has `rival`. Sable's meeting also has node `rosa`. Shared poly scene lives in `src/data/court.js` as `POLY`, with a one-line insert per woman id chosen from `POLY.lines[id]` for each woman currently at `dating` or `partner`.

Choice effect caps for these beats: each of affection, trust, dependency, acceptance moves by at most 4. Weight is 0 except one food choice on Mira's or Rosa's meeting or smallTalk, maximum weight 4. The engine does not clamp; `validateContent` fails a court choice outside those caps.

## 5. Weight

Nights add no weight unless a source is on. Hunger still rises. Feeds, date choices, care's shared plate, phone `encourage` (instant weight 4 plus `pendingMeal`), the long table, and item `effects.weight` still apply immediately through `gainWeight`.

`computeGain` after Slice A, before the Slice C handoff:

```js
export function computeGain(state, womanId) {
  const def = byId[womanId];
  const woman = state.women[womanId];
  const phase = woman.phase;
  if (phase === 'unknown' || phase === 'estranged') {
    return { gain: 0, meal: false, absence: false, sources: [] };
  }
  const rates = [...(woman.rates || []), ...(state.globalRates || [])];
  const suppressed = rates.some((rate) => rate.suppress);
  const sources = [];
  if (!suppressed) {
    for (const rate of rates) {
      if (rate.flat) sources.push({ name: rate.name, flat: rate.flat });
    }
    if (woman.program) sources.push({ name: 'Helix program', flat: def.metabolism });
  }
  const flat = sources.reduce((sum, source) => sum + source.flat, 0);
  let mult = 1;
  if (flat > 0) {
    for (const rate of rates) if (rate.mult) mult *= rate.mult;
  }
  let gain = flat > 0 ? Math.round(flat * mult) : 0;
  const meal = !!woman.pendingMeal;
  if (meal) gain += 8;
  const absence = (phase === 'dating' || phase === 'partner')
    && state.day - (woman.lastSeen || state.day) >= 5;
  return { gain, meal, absence, sources };
}
```

Delete the metabolism × activity base, the dependency / acceptance / hunger / high-stage flats, and `Math.max(1, …)`. `def.activity` stays in the character files and is unused until Slice C. `advanceDay` still calls `gainWeight(woman, preview.gain)` when gain is 0; `gainWeight` already adds 0 and crosses nothing. Hunger math is unchanged for phases `met` and above. The morning report lists a woman only if her phase is `met` or later. When her gain is 0 the line is `No weight tonight. Hunger still moves.` When gain is above 0 it names the sources. Home and Status use that same sentence in place of `If you do nothing else: about +N`.

Item edits in Slice A, so multipliers have a flat to act on:

| item | rate change |
| --- | --- |
| Stillpoint | `{ name: 'Stillpoint', suppress: true, days: 4 }`. Remove `mult`. |
| Spike | add `flat: 3` beside `mult: 1.55`, days 3 |
| Keel | `flat: 4`, `mult: 1.5`, days 3 |
| Room bloom | `{ name: 'Room bloom', flat: 2, days: 4 }`. Remove `mult`. Applies in `computeGain` only because global rates are included; women at `unknown` or `estranged` already return 0. |

Program enrollment remains the early opt-in passive: flat equal to her metabolism (Mira 3, Sable 4, June 5, Liora 3, Rosa 6). Slice C moves that flat behind node `persistence-1`. Until Slice C, the A formula stands.

Expected numbers for Rosa, program metabolism 6: fresh gain 0. Program plus Stillpoint suppress yields 0. Program plus Spike `flat 3` and `mult 1.55`, with program flat 6, yields `Math.round(9 * 1.55) = 14` if both flats add before the mult. Spike's mult multiplies the whole flat pool. `6 + 3 = 9`, times 1.55, rounds to 14. The existing test only requires Spike-above-program to exceed the no-program baseline. Update that test to the numbers in Slice A rather than leaving it vague.

## 6. Time and career

A day has three slots: `morning`, `afternoon`, `evening`. `spendSlot(state, slot, payload)` returns `{ state, error }`. Errors: `That part of the day is taken.` and `The day is full.` Payload is `{ kind, track, womanId, placeId }`.

Slot kinds: `work`, `date`, `visit`, `meeting`, `table`, `fair`. Free, and they must stay free: buying items, buying tech, buying clothes, using items, phone replies, equipping clothes. Feeding during a visit does not spend a second slot.

`openPlace`, `openDate`, `openTalk`, `openCare`, `openIntimacy`, and `openTable` spend a slot once Slice B is in. Talk, care, and intimacy do not each spend a slot if `daily.slots` already contains a `visit` for that woman today; the first of those actions spends it, the others ride along. A date spends its own slot even after a visit. The long table spends `evening`. The river fair spends `afternoon`.

`takeShift(state, track, slot, variantId)`:

- Helix with `career.helix.rank < 1`: error `Helix will not pay you until the badge is live.`
- `daily.worked[track]` already true, unless the overtime node allows a second civilian shift: error `You already worked that job today.`
- Otherwise spend the slot, set `worked[track]`, increment `career[track].shifts`, add pay, then `promoteIfReady`, then open a `career` scene if this shift crossed a rank or if `variantId` is a workplace scene.

One shift per track per day. Civilian and Helix can both be worked. Node `career-overtime` allows a second civilian shift in a different slot.

Pay:

| track | rank | name | pay | promotion |
| --- | --- | --- | --- | --- |
| civilian | 0 | Odd jobs | 22 | 3 shifts → rank 1 |
| civilian | 1 | Clerk | 34 | 8 shifts → rank 2 |
| civilian | 2 | Coordinator | 48 | 14 shifts → rank 3 |
| civilian | 3 | District lead | 64 | none |
| helix | 1 | Liaison | 40 | 6 shifts → rank 2 |
| helix | 2 | Field officer | 58 | 12 shifts → rank 3 |
| helix | 3 | Ordinance handler | 80 | none |

`grantBadge` sets helix rank to 1 if it was 0. It does not increment `shifts`. Rank 3 does not require Liora. `promoteIfReady` queues one `career` scene per new rank, prose from `src/data/career.js` keys `civilian-1`, `civilian-2`, `civilian-3`, `helix-2`, `helix-3`. Badge activation remains the helix-1 scene.

Delete the overnight stipend inside `advanceDay`. Morning journal is `Day N.` plus woman lines. Money from work is paid when the shift starts.

### Schedules

`(day - 1) % 7` is Monday at 0. `isStorm(day)` is Friday: `(day - 1) % 7 === 4`.

`freeSlots(def, day)` returns the arrays below. A date or visit needs the chosen slot in that list, or a date with `duringWork: true` whose `place` equals her workplace and whose slot equals her work slot.

| id | workplace | work slot | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| mira | shelf | evening | aft, eve | eve | eve | eve | eve | aft, eve | all |
| june | preserve | afternoon | all | eve | eve | eve | eve | eve | all |
| rosa | cazuela | evening | all | morn, aft | morn, aft | morn | morn | morn | morn |
| sable | orbit | evening | aft, eve | aft, eve | aft, eve | aft | aft | aft | aft, eve |
| liora | helix | afternoon | eve | eve | eve | eve | eve | all | all |

June on a storm Friday: `['afternoon']` only, and `ridge` is locked with `The ridge is closed. She is on the gate.` If June's phase is `met` or later, the morning report includes her `weather` line.

`duringWork: true` on mira `shelf`, sable `vip`, rosa `tasting`, liora `lab-tour`. Add `place` to every date:

| woman | date id | place | home |
| --- | --- | --- | --- |
| mira | shelf | shelf | |
| mira | library | street | |
| mira | bakery | street | |
| mira | fitting | street | |
| mira | couch | apartment | yes |
| mira | platform-night | apartment | yes |
| sable | vip | orbit | |
| sable | dance | orbit | |
| sable | penthouse | orbit | yes |
| sable | shoot | street | |
| sable | immersion | orbit | |
| sable | court | orbit | |
| june | ridge | preserve | |
| june | lake | preserve | |
| june | cabin | apartment | yes |
| june | supply | preserve | |
| june | porch | preserve | yes |
| june | transfer | apartment | yes |
| liora | lab-tour | helix | |
| liora | trial-dinner | street | |
| liora | overnight-obs | helix | |
| liora | apartment | apartment | yes |
| liora | protocol | helix | |
| liora | dictation | apartment | yes |
| rosa | market | street | |
| rosa | lesson | cazuela | yes |
| rosa | tasting | cazuela | |
| rosa | sunday | cazuela | yes |
| rosa | catering | street | |
| rosa | throne | cazuela | yes |

`date.home === true` ignores the wardrobe public-clothes lock from Slice D. `date.locked` stage locks stay as they are until Slice G rewrites the numbers.

Workplace variants on the work screen, only if her phase is `dating` or `partner`. Same pay as the track. The scene is the shift.

| variant id | track | requires |
| --- | --- | --- |
| shelf-shift | civilian | Mira dating+ |
| cazuela-shift | civilian | Rosa dating+ |
| preserve-shift | civilian | June dating+ |
| orbit-shift | civilian | Sable dating+ |
| helix-shift | helix | Liora dating+, helix rank ≥ 1 |

Stood up. Phone reply `visit` sets `pendingVisit`. `advanceDay`: if `pendingVisit` and phase is `pursuing` or higher and `lastSeen < day` (the day being ended), push grievance `stood-up` if absent, affection −3, trust −2, clear `pendingVisit`. The next `openTalk` plays beat `stood-up` first and removes the grievance.

## 7. Tech tree

File `src/data/tech.js`. Screen: a third tab `Ordinance` on the clinic page, component `src/components/TechTree.jsx`. A node is buyable when every `requires` id is in `tech.unlocked`, any `requiresRank` / `requiresAnyRank` passes, and money covers `techPrice`. The UI shows locked, available, and owned. Owned nodes stay on the tree with their parents visible. This is not a second shop list of isolated buttons.

```js
{
  id, name, branch, cost, blurb,
  requires: [],                 // node ids
  requiresRank: null,           // { track, rank } or null
  requiresAnyRank: null,        // [{ track, rank }, ...] or null
}
```

`hasTech(state, id)` is `state.tech.unlocked.includes(id)`.

`techPrice(state, node)`:

- Start from `node.cost`.
- Helix rank ≥ 2 and branch in `metabolism`, `observation`, `career`, `wardrobe`: `Math.round(cost * 0.8)`.
- Civilian rank ≥ 3 and branch in `housing`, `cover`: `Math.round(cost * 0.85)`.
- Both can apply. Patron discount stays on clinic items only (`priceOf`), not on nodes.

`buyTech(state, nodeId)` spends `techPrice`, appends the id, applies one-shot side effects below. Errors: `Already owned.`, `Missing a prerequisite.`, `Your rank does not open that yet.`, `You need §N.`

```
badge (0, clearance)
├─ persistence-1 (90, metabolism)
│  └─ persistence-2 (160, metabolism)
│     └─ persistence-3 (280, metabolism, helix rank ≥ 2)
├─ observe-notes (50, observation)
│  └─ observe-sensor (130, observation, helix rank ≥ 1)
├─ loom-chart (70, wardrobe)
│  └─ loom-reinforcement (150, wardrobe)
│     └─ loom-custom (240, wardrobe, helix rank ≥ 2)
├─ career-liaison-kit (100, career, helix rank ≥ 1)
│  └─ career-grant (180, career, helix rank ≥ 2)
cover-rumor (60, cover)          // no parent
└─ cover-press (140, cover, civilian ≥ 2 OR helix ≥ 1)
   └─ cover-ordinance (220, cover, helix rank ≥ 3)
apartment-widen (120, housing, civilian ≥ 1 OR helix ≥ 1)
├─ second-room (200, housing)
│  └─ third-room (320, housing)
└─ kitchen-scale (100, housing)
career-overtime (40, career, civilian rank ≥ 1)
```

Side effects and the mechanical reads:

| id | what changes in the engine |
| --- | --- |
| badge | `grantBadge`. Cost 0. The clinic button and this node call the same function. |
| persistence-1 | `computeGain` may add program flat. See formula below. |
| persistence-2 | program flat gains +2, and if `def.activity(stage) > 1` add `Math.round((activity - 1) * 2)`. |
| persistence-3 | Unlocks `openDeepPersistence(state, womanId)`. One woman. Sets `deepPersistence` and clears it on whoever held it. She must be `dating` or `partner`, trust ≥ 40, acceptance ≥ 30, else error `She will not sign this yet.` Scene uses the shared template in `tech.js` plus `reactionLine`. +6 flat while the flag is on. |
| observe-notes | Look appends the source list from `computeGain`. |
| observe-sensor | Morning report lists each source name and flat for women whose trust ≥ 30. If trust < 30, skip her numbers and use the line `She will not wear the sensor.` |
| loom-chart | Wardrobe screen shows `recommendSize(stage)`. |
| loom-reinforcement | A garment bought while this is owned stores `strainBonus: 1` on the owned record. Fit treats `fitsThrough` as one stage higher for the strain check only. Burst still happens at `fitsThrough + 2 + strainBonus`. |
| loom-custom | One commission: a copy of her current size family with `fitsThrough` equal to her stage + 2, price 200, `strainBonus` 1. |
| cover-rumor | Stuck and fair scenes use the staff/stranger `polite` string. |
| cover-press | Stuck choices include `Handle the room` when the player has §30. It spends §30 and uses the help effects. |
| cover-ordinance | Removes stuck sites `turnstile`, `stool`, and `shelf-door`. Booth, truck, cab, stairs, pass, and the apartment door still happen. |
| apartment-widen | `home.wideDoors = true`. Apartment-door stuck minStage becomes 99. |
| second-room | `homeCapacity` becomes 2. |
| third-room | `homeCapacity` becomes 3. |
| kitchen-scale | Household breakfast gains the choice `Cook the large pot` (weight 10 for each resident). |
| career-overtime | A second civilian shift is legal. |
| career-liaison-kit | Helix shift pay +15. The extra 15 counts toward `spentAtClinic`. |
| career-grant | Work screen shows `Weekly grant` if `day - (state.career.lastGrantDay || 0) >= 7`. Spends `evening`, pays §80, sets `lastGrantDay`. No weight. |

Slice C replaces the program block inside `computeGain`:

```js
if (woman.program && hasTech(state, 'persistence-1')) {
  let flat = def.metabolism;
  if (hasTech(state, 'persistence-2')) {
    flat += 2;
    const activity = def.activity?.(woman.stage) ?? 1;
    if (activity > 1) flat += Math.round((activity - 1) * 2);
  }
  if (woman.deepPersistence && hasTech(state, 'persistence-3')) flat += 6;
  sources.push({ name: 'Helix program', flat });
} 
```

Until `persistence-1` is owned, `program: true` adds no weight. Visit copy when that is the case: `She is on the list. The regimen is not hot yet.` June's `activity` function stays as written until Slice G changes its breakpoints. Call it as it stands.

Clinic item `loom` stops granting acceptance +14 and flag `refitted`. Using it sets `state.tech.loomVoucher = true`. The next `buyGarment` costs `Math.round(price * 0.5)` and clears the flag. If Slice D has not landed, `useItem` on `loom` still opens no shop; it only sets the flag and shows the existing blurb. `sling` still sets flag `sling` and, once Slice D exists, also grants her support garment at the current recommend size.

## 8. Wardrobe

Clothes are owned records. The stage's `clothing` string stops being the live outfit in Slice D. Visit's body article renders `stage.body` only. The fit line renders the worn garment's name and `fitOf(woman)`.

File `src/data/wardrobe.js`.

```js
{
  id: 'mira-2',
  womanId: 'mira',
  name: 'Ivory cardigan and high-waisted jeans',
  fitsThrough: 2,     // stage number on the current stageScale
  price: 20,
  shop: 'street',     // 'street' | 'loom'
  public: true,
  strain: '',         // author, 30–50 words
  burst: '',          // author, 30–50 words
}
```

Fit, function `garmentFit(owned, stage)`:

- `stage <= fitsThrough + (owned.strainBonus || 0)` → `fits`
- `stage === fitsThrough + (owned.strainBonus || 0) + 1` → `strains`
- else → `bursts`

`recommendSize(stage)` is the smallest `fitsThrough` on sale for her that is `>= stage`. The wardrobe screen shows that number only when `loom-chart` is owned. Purchases are allowed without the node, including a size that will strain today.

Sizes on sale in Slice D (stageScale 12). Slice G adds rows; it does not renumber these ids.

| fitsThrough | price | shop | Mira | Sable | June | Liora | Rosa |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 20 | street | Ivory cardigan and high-waisted jeans | Black dress, gold at the throat | Ranger greens and a belt | Lab coat over a blouse | Chef's coat and blacks |
| 4 | 28 | street | Soft tee and the size-up jeans | Satin that is losing | Let-out greens | Coat worn open | Blacks let out once |
| 6 | 40 | street | Knit dress | Reinforced black | Soft flannel and stretch work pants | Knit and the trousers she measured | Stretch blacks and the apron |
| 8 | 64 | loom | Dark wrap | Gold-trim lounge set | Gatehouse sweats | The cape coat | Terracotta dress |
| 10 | 90 | loom | Home drape | Receiving robe | Fleece that does not button | Chair drape | Ties and panels |
| 12 | 140 | loom | Loom membrane | Sling and sheath | Blanket-weight flannel | Sensor membrane | Kitchen wrap |

Support garments, shop `loom`, `slot: 'support'`, do not satisfy the public-outfit check. They add flag `sling` when worn. One per woman, `fitsThrough` 8, price 100: Mira's reading sling, Sable's gold weave, June's gate brace, Liora's lab harness, Rosa's kitchen brace. Strain line only; support `burst` copy is a failure-to-hold line, and the garment becomes `ruined` the same way.

`grantFittedOutfit(def, stage)` owns the smallest garment with `fitsThrough >= stage`, wearing it, not ruined. If a smaller row exists, own that too: `ruined: true` when `garmentFit` would be `bursts`, otherwise owned and not worn. New game and v1 migration both call this.

`buyGarment(state, womanId, garmentId)` spends price (voucher halves it once), pushes `{ id, ruined: false, strainBonus: hasTech('loom-reinforcement') ? 1 : 0 }`. It does not auto-equip. `equipGarment` refuses a ruined id and refuses a garment that would already be `bursts`. Equipping a straining garment is allowed. Error: `That cannot be worn.`

`isStuckIn(woman)` is true when the worn outfit is missing, ruined, `public === false`, or `bursts`. `openDate` adds, in front of `date.locked`: if `!date.home && isStuckIn(woman)`, return `She has nothing she can wear out the door.`

`openDate` order once D and E both exist: phase, slot, and schedule errors; then the `isStuckIn` error; then `date.locked`; then, if the worn outfit `strains` and the date is public and `outBurst[id]` is unset, queue `burst` with `where: 'out'` and do not open the date node; then `maybeStuck`; then the date node. A straining outfit bursts before a stuck scene. A fitting outfit can stick.

Strain scene, queued once per owned id when a stage cross moves that worn garment into `strains` (`wardrobe.strainSeen[id]`). Choices:

- Keep wearing it. No stat change.
- Buy the recommended size, if money allows and a row exists. Calls `buyGarment` and `equipGarment`.
- Borrow, only if `borrowCandidates` is non-empty.

Burst scene, type `burst`, field `where: 'home' | 'out'`:

- Home: the worn outfit reaches `bursts` on a stage cross and `outBurst[id]` is not set. Ruin it, clear `wearing`.
- Out: `openDate` on a public date while the outfit `strains`, and `outBurst[id]` is not set. Set the flag, ruin it, do not start the date node until the choice returns.

Out choices:

- `Take her home.` Refund the date cost. The slot stays spent. No date node.
- `She changed into …` only if another owned garment `fits`. Equip it and continue the date.
- `Stay out in what's left` only if `cover-ordinance` is owned or acceptance ≥ 60. Continue the date. Set `daily.underdressed = womanId` so the stranger line for that scene uses its `underdressed` string.

`borrowGarment(state, womanId, lenderId, garmentId)` requires the lender's phase to be `partner` or her `residence` to be `player`, and the garment `fits` the borrower. Sets `borrowed` and `wearing` through the end of `day + 1`. `advanceDay` clears it. The lender keeps her own record. Court beat `borrow` is one short node on the borrower.

Player shirt: garment id `player-shirt`, `public: false`, `fitsThrough: 99`, not for sale. The home burst choice `Find her something of yours` sets `borrowed: { id: 'player-shirt', from: 'player', untilDay: day + 1 }`. Public dates stay locked. Home dates open.

`checkWardrobe(state, womanId, crossedStages)` is called from `advanceDay` and from `applyEffects` after any weight change. It returns queue items. `applyEffects` and `advanceDay` both pass those items into the queue ahead of stage cards.

## 9. Witness

Witnessing is a scene with choices. The tag name is never shown in the UI.

### Reaction tag

```js
export function reactionTag(woman, def) {
  const rule = def.reactionRules;
  if (woman.hunger >= 75) return 'hunger';
  if (woman.dependency >= 70 && woman.trust >= 40) return 'dependency';
  if (woman.acceptance <= rule.embarrassBelow) return 'embarrassed';
  if (woman.acceptance <= rule.denialBelow && woman.trust >= rule.denialTrust) return 'denial';
  if (woman.acceptance >= rule.prideAbove && woman.trust >= (rule.prideTrust ?? 30)) return 'pride';
  if (woman.trust < rule.defyBelowTrust) return 'defiance';
  return rule.fallback;
}
```

First match wins.

| id | fallback | embarrassBelow | denialBelow | denialTrust | prideAbove | prideTrust | defyBelowTrust |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mira | denial | 28 | 48 | 36 | 70 | 30 | 28 |
| sable | pride | 12 | 22 | 30 | 30 | 0 | 18 |
| june | defiance | 8 | 16 | 40 | 80 | 30 | 70 |
| liora | denial | 14 | 40 | 16 | 66 | 30 | 20 |
| rosa | pride | 10 | 22 | 28 | 32 | 10 | 8 |

Day-1 tags under the new-game stats: Mira embarrassed, Sable pride, June defiance, Liora denial, Rosa pride. Hunger at 75 or above overrides all of them.

`reactionLine(def, woman)` returns `stage.reactions[tag]` when that object exists (Slice G). Until then it returns `def.reactionLines[bandOf(stage)][tag]`. Missing copy throws in development and fails `validateContent`. Item `def.reactions[itemId]` stays the three-line band array. `reactionFor` keeps serving items. Do not merge the two.

`stage.commentary` overrides `def.commentary[band]` the same way.

Look, `openLook(state, womanId)`, requires phase `met` or later. The first look of a visit sets `daily.looks[id]` and does not spend a slot if a visit slot for her is already open; from the map it spends a slot. Second look today: error `You already took her in today.`

`composeLook` joins, with blank lines:

1. `stage.body`
2. `reactionLine`
3. commentary
4. worn garment name and strain or burst line if the fit is not `fits`
5. if `observe-notes` is owned, a sentence listing `computeGain(...).sources`
6. if another woman shares the place or the apartment, one `onHer` line

Two choices, effects fixed by tag, replies from `def.lookReplies[tag]` (one line per tag per woman, not per stage):

| tag | Say what you see | Say nothing and stay |
| --- | --- | --- |
| embarrassed | trust −2, acceptance −1 | trust +2 |
| denial | acceptance −1 | trust +1 |
| pride | affection +2, acceptance +2 | affection +1 |
| hunger | hunger −4, weight +4, dependency +1 | affection +1 |
| dependency | dependency +2, affection +1 | trust +1 |
| defiance | trust −3 | trust +2 |

The hunger choice is an active feed. It counts toward `feedCap`.

### Stuck

File `src/data/stuck.js`. `minStage` is keyed by `stageScale` so Slice E can ship before Slice G.

| id | who | place | group | min at 12 | min at 16 |
| --- | --- | --- | --- | --- | --- |
| shelf-stairs | mira | shelf | stair | 6 | 7 |
| shelf-door | mira | shelf | door | 8 | 10 |
| ridge-step | june | preserve | stair | 4 | 4 |
| turnstile | june | preserve | public | 5 | 6 |
| truck | june | preserve | vehicle | 7 | 9 |
| booth | sable | orbit | seat | 7 | 8 |
| pass | rosa | cazuela | door | 7 | 9 |
| stool | liora | helix | seat | 6 | 7 |
| cab | any | street | vehicle | 9 | 12 |
| apartment-door | any | apartment | door | 10 | 14 |

`cover-ordinance` drops `turnstile`, `stool`, and `shelf-door`. `wideDoors` drops `apartment-door`.

`maybeStuck(state, womanId, placeId)` returns one site or null: among sites for that place and woman whose `minStage[stageScale] <= stage` and whose `stuckSeen[id]` is missing or `<= stage - 3`, pick the greatest minStage. `openDate` and move-in arrival queue that scene ahead of the date. On resolve, set `stuckSeen[id] = stage`.

Stuck prose is `def.stuck[siteId][band].setup`. Bands required are whichever of `mid` and `late` can occur at or above the site's minStage. `early` is optional. Choices are engine-owned:

- Help. Reply key `help`. Effects: trust +3, affection +1, and acceptance +2 if the tag is `embarrassed` or `defiance`.
- Watch. Reply key `watch`. If tag is `pride` or `hunger`: affection +2, acceptance +2. If `embarrassed` or `defiance`: trust −3, affection −1. If `denial`: acceptance −1, trust −1. If `dependency`: dependency +2, affection +1.
- Turn back. Reply key `leave`. Refund date cost if a date was pending. Slot stays spent. Trust +1 if tag is `embarrassed` or `defiance`. Affection −1 if tag is `pride`.

`Handle the room` is added by `cover-press` and uses the help effects after spending §30.

NPC lines come from `src/data/witness.js`, not from the woman's stuck setup. Order in the scene: one NPC paragraph, then her `setup`, then choices. NPC pick: if the place has staff and `(seed + day) % 2 === 0`, use `staff[place][band]`, else `strangers[place][band]`. Each entry is `{ plain, polite, underdressed }`. `cover-rumor` selects `polite`. `daily.underdressed` selects `underdressed`. Otherwise `plain`. Places: shelf, preserve, orbit, cazuela, helix, street. Bands: mid and late.

`def.onHer[otherId][band]` is one sentence. Used at the long table (one ordered pair, stable pick `(day + seed) % pairs.length`) and in Look when both are present. 5 × 4 others × 3 bands.

Her commentary replaces the phone text on the morning after a stage cross (`texts[0]` is commentary, not the band pool).

River fair. `src/data/fair.js`. When `day % 14 === 0` and at least one woman is `met` or later, the map shows `River fair` for the afternoon slot. One setup paragraph, then one authored line per attending woman (`fair.lines[id][band]`), then `maybeStuck` for place `street` if anyone's stage qualifies (run it for the highest stage among attendees). Two choices: walk the row with them (affection +2 for each attendee, weight 0) or buy the fry stand (weight +8, hunger −10, affection +1, for each). Attendees are phase `met` or higher and `afternoon` free. Cap the scene at four women; if all five qualify, drop the one with the lowest affection.

Public-couple. Sable's commit node includes a choice `Let the room know` which sets her flag `public-couple`. June's commit includes `Keep it off the ridge` which sets `private-couple`. Stranger `polite` is used for Sable at `orbit` when `public-couple` is set, even without `cover-rumor`. June at `preserve` with `private-couple` always uses `plain`.

## 10. Household

`homeCapacity(state)` is 1, plus 1 if `second-room` is owned, plus 1 if `third-room` is owned. Residents are women with `residence === 'player'`.

`canAskMoveIn(def, woman, state)` requires phase `partner`, affection and trust at the move-in pair in section 4, `residence === 'own'`, and `residents.length < homeCapacity` OR the ask is allowed to play the refusal scene. Stage is not an input. A partner at stage 1 and a partner at the final stage use the same gate.

`openMoveIn`:

- If residents would exceed capacity, open household beat `need-room`. Her residence stays `own`. The scene names the missing node. Buying the node and asking again is the success path.
- Else if there is already a resident, open `consent` first. Welcome if that resident's affection ≥ 40 and she lacks flag `jealous`. Otherwise the objection node. Objection choice `Wait` aborts. Choice `Talk it through` sets flag `talked-${incomingId}` on the resident and does not move anyone in yet. The next day's ask skips consent if that flag is set.
- Else open her `arrival` node. The yes choice sets `residence: 'player'`.

Flag `jealous` is set in `advanceDay` when `bonds.open` is false, she is `partner`, and yesterday's slots contain a visit or date with a different woman. It clears when a consent scene's talk-it-through choice resolves, or when `bonds.open` becomes true.

Arrival prose is `def.household.arrival[band]` plus `stage.mobility` plus, when `maybeStuck` returns `apartment-door`, that stuck scene queued in front. Three bands, not seven stages. The body is already on the visit screen; do not paste `stage.body` into the arrival.

Morning beat, `householdBeat(state)`, queued after the morning report:

- 0 residents: nothing.
- 1 resident: when `day % 3 === 0`, queue type `household` with no choices, prose `def.household.solo[band]`.
- 2 or more: every morning, one beat, id not in `home.recent`. Push the id, slice to 4.

Candidate beats: `breakfast`, `comment`, `help`, `space`, `jealousy`, `quiet`. Drop `jealousy` unless some resident has flag `jealous` or (bonds.open is false and yesterday included a non-resident date). Drop `help` unless two residents differ by 2 or more stages. If the candidate list is empty, use `quiet`.

| beat | prose source | choices |
| --- | --- | --- |
| breakfast | `household.js` `BREAKFAST[day % 4]` | Share it (weight +6 each resident, hunger −12). Let her feed you (affection +2 for the cook, weight 0). Large pot only if `kitchen-scale` (weight +10 each). |
| comment | speaker `onHer[target][band]` | Agree (speaker affection +1, target acceptance +1 or −1 if target tag is `embarrassed` or `defiance`). Change the subject (trust +1 for the target). |
| help | `household.js` `pairs[key].help` | Let them (higher-stage trust +2, lower-stage trust +2). Step in yourself (player spends nothing, both affection +1). |
| space | `pairs[key].space` | Rearrange (trust +1 each). Promise a room (no stat; journal). |
| jealousy | `pairs[key].jealousy`, or `jealousyMild` if `bonds.open` | Reassure (jealous flag cleared, trust +2). Admit the other date (jealous flag stays, trust −1, affection −2). |
| quiet | `QUIET[day % 3]` | none |

`key` is the two ids sorted and joined with `-`. 10 keys. Author writes `help`, `space`, `jealousy`, and `jealousyMild` for each key: setup ≤ 90 words, two replies ≤ 30 words. Effects are the table, not the prose file.

Introduce. The first time two specific women are both `dating` or `partner`, queue household beat `introduce` once (`bonds.introduced` is an array of keys). Prose `pairs[key].introduce`. Choices: dinner at your apartment (affection +2 each, weight +4 each) or keep them apart (no stats, flag `apart-${key}` blocks their shared household beats until a later introduce is not available; they can still both move in, and the morning beat uses `quiet` instead of `comment` for that pair).

A breakup sets `residence` back to `own` and queues one exit line from `def.household.exit` (one sentence, all bands).

## 11. Sixteen stages

Sixteen is the count because the arc asked for has seven beats and the fantasy spends the most time in fat and super-obese, where clothes fail and outings stick. Two stages each for thin, soft, chubby, obese, and immobile, and three each for fat and super-obese, is 16. Twelve cannot add a beat without flattening one. Twenty would add bridge stages the stuck table does not use.

The writing stays finite because the 12 existing scene bundles move, they are not rewritten, and the four new stages are bridges. A bridge has no event, talk, or intimacy. `stageContent(def, stage, key)` walks backward until `stages[i][key]` exists. `seenEvent` is keyed by the owner stage, not by the bridge the player happened to be standing on. `openEvent` uses the owner. `crossingsToItems` pushes `type: 'event'` only when `stages[crossed - 1].event` exists.

Validator after G:

- `stages.length === 16`.
- Non-bridge: today's rules (body ≥ 220, event, talk, intimacy) plus `reactions` and `commentary`.
- Bridge: `bridge: true`, body 90–140 words, `mobility` one sentence, `mobilityTag`, `reactions` with all six tags, `commentary`. No event required.
- Every reaction string in the game is unique.
- Each reaction is one or two sentences, 45 words or fewer, contains a quoted line, and names a body part or a garment.

`reactionLine` prefers `stage.reactions[tag]`.

### Names, mass, thresholds

`STAGE_NAMES` in order:

| stage | name | arc | bundle |
| --- | --- | --- | --- |
| 1 | Slender | thin | keep index 0 |
| 2 | Lean | thin | keep |
| 3 | Softening | soft | keep |
| 4 | Soft | soft | keep (display name shortens; prose stays) |
| 5 | Chubby | chubby | keep |
| 6 | Plump | chubby | keep |
| 7 | Fat | fat | keep |
| 8 | Heavy | fat | new bridge |
| 9 | Massive | fat | old index 7 |
| 10 | Obese | obese | old index 8 |
| 11 | Deeply Obese | obese | new bridge |
| 12 | Super Obese | super | old index 9 |
| 13 | Vast | super | new bridge |
| 14 | Barely Mobile | super | new bridge |
| 15 | Near-Immobile | immobile | old index 10 |
| 16 | Immobile | immobile | old index 11 |

Display name of the last stage is Immobile. Existing prose that says "blob" stays in that bundle. New prose uses "blob" only in Sable's voice, and only if she would say it out loud.

`ADDED_MASS` (pounds above `baseWeight` at the start of the stage):

```js
[0, 12, 26, 44, 66, 92, 124, 143, 162, 208, 235, 262, 284, 306, 326, 400]
```

Old masses land on the same bodies: old Massive 162, Obese 208, Super Obese 262, Near-Immobile 326, Immobile 400.

`THRESHOLDS` (points to leave stages 1–15):

```js
[30, 36, 42, 50, 58, 68, 78, 84, 90, 102, 110, 116, 124, 132, 146]
```

Old stages that move keep the threshold they had: Massive 90, Obese 102, Super Obese 116.

`LATE_AT` becomes 10 so late texts and item-reaction index 2 begin at Obese, which is where they began before the insert. `MID_AT` stays 5. `bandOf(1..4)` early, `5..9` mid, `10..16` late.

`gainWeight` loops while `stage < STAGE_COUNT`. The guard becomes `STAGE_COUNT + 4`. At the final stage, points cap at `FINAL_POINTS_CAP`.

`Portrait` uses `(stage - 1) / (STAGE_COUNT - 1)` and titles `of ${STAGE_COUNT}`. `StageTrack` renders `STAGE_COUNT` pips.

June's activity, used only when `persistence-2` is owned:

```js
(stage) => (stage <= 4 ? 0.55 : stage <= 6 ? 0.8 : stage <= 9 ? 1 : stage <= 11 ? 1.25 : 1.5)
```

### migrateStageScale

Run from `normalize` when `version === 2` and `stageScale === 12`.

```js
const STAGE_MAP = { 1:1, 2:2, 3:3, 4:4, 5:5, 6:6, 7:7, 8:9, 9:10, 10:12, 11:15, 12:16 };
```

Per woman: remember `oldStage` and the fit of the worn garment (`fits`, `strains`, or `bursts`) computed on the old scale. Set `stage` from the map. Clamp points to the new threshold minus 1 when a threshold exists. Do not call `gainWeight`. Do not queue events.

Wardrobe, so a fitted outfit does not burst because the index jumped:

- Old fit `fits`: set that garment's `fitsThrough` to the new stage.
- Old fit `strains`: set `fitsThrough` to `newStage - 1`.
- Old fit `bursts` or `ruined`: set `fitsThrough` to `newStage - 2` so it stays unwearable.

Then set `stageScale` to 16. Slice G also adds garments at `fitsThrough` 14 (price 180, loom) and 16 (price 220, loom) for each woman:

| fitsThrough | Mira | Sable | June | Liora | Rosa |
| --- | --- | --- | --- | --- | --- |
| 14 | Split drape | Platform black | Chair flannel | Open study robe | Low kitchen drape |
| 16 | Full membrane | Receiving membrane | Quilted rest | Sensor membrane, full | Throne wrap |

Date locks to rewrite in the same slice. Locks not listed keep their current expression.

| woman | date | new lock |
| --- | --- | --- |
| mira | shelf | `stage >= 12` |
| mira | library | `stage >= 9` |
| mira | bakery | `stage >= 13` |
| mira | fitting | `stage < 3` unchanged; upper becomes `stage >= 13` |
| mira | platform-night | `stage < 12` |
| sable | vip | `stage >= 16` |
| sable | court | `stage < 10` |
| june | lake | `stage >= 10` |
| june | supply | `stage >= 12` |
| june | transfer | `stage < 10` |
| rosa | market | `stage >= 10` |
| rosa | lesson | `stage >= 12` |
| rosa | catering | `stage >= 9` |
| liora | dictation | `stage < 9` |

Acceptance overnight tick stays `stage >= 7` (Fat and above on both scales). Hunger's late bump uses `LATE_AT`.

Stuck mins read `minStage[16]` from the table in section 9 once `stageScale` is 16.

Spot-check strings that must survive the move: Mira stage 1 body still contains `wrists the café watch keeps sliding down`. Mira's old final event title `The platform` lives on stage 16.

## 12. Other ideas

Keep means it is in a slice above. Defer means it is not in this build.

| idea | verdict | reason |
| --- | --- | --- |
| Explicit open-or-exclusive talk when a second dating relationship starts | keep | A scene with a choice that later changes jealousy and household prose. |
| Breakup, estranged cooldown, and a return scene | keep | Ends and reopens a relationship instead of a hidden number. |
| One non-food gift per woman | keep | A courtship scene that does not add weight. |
| Eliot asks Mira to a reading if the player lingers | keep | A clock and a choice. He is 25 and stays offscreen. |
| Rosa can bring the player to Sable's door | keep | One alternate meeting node, one relationship causing another. |
| Phone promise "I'm coming" that can be broken overnight | keep | A grievance scene on the next talk. |
| A shift worked beside each woman | keep | The job and the relationship share a scene. |
| Friday storms close June's ridge | keep | The schedule changes and a date locks with a reason. |
| Public couple for Sable, private couple for June | keep | One commit choice that selects which NPC paragraph plays. |
| River fair every 14 days | keep | One repeating scene with a guest list and a stuck check. |
| Breakfast where she can feed the player | keep | A household choice. No new meter. |
| An introduce scene for each pair before they share a house | keep | A relationship scene with a stay-apart consequence. |
| Pregnancy or breeding | defer | A different story, and it would replace the dating structure. |
| A full weight-loss track with its own stages | defer | Doubles every prose slot. Stillpoint already suppresses passive gain. |
| The player gaining weight | defer | Moves the camera off the five relationships. |
| Extra meters (mood, lust, energy, reputation) | defer | A number with no scene of its own. |
| A random encounter generator | defer | Unguided lines go generic. The stuck and fair tables are the authored version. |
| Photo album or codex percentages | defer | A gallery and a score, no new choice. |
| Wedding | defer | Partner and move-in already carry the commitment scenes. |
| Social-media posts | defer | The phone thread already delivers that beat. |
| Medical crisis, injury, or a disease scare | defer | Changes the tone from consensual appetite to clinical harm. |
| Debt, loans, or a new economy stat | defer | Money already has jobs, dates, and the tree. |
| Kink toggles in a settings menu | defer | A preference panel, not a scene. |
| Furniture slots and apartment decoration | defer | Housing nodes already open rooms and doors. |
| A second rival for each woman | defer | Five clocks would crowd the courtship. Mira's one rival is the pattern. |
| Secret Helix morality score | defer | Tech is a set of tools she can refuse, not a corruption meter. |

## 13. Build slices

Implement in this order. Do not start a slice by deleting the previous slice's save fields. After each slice the title screen, a new game, visit, feed, end day, and the old clinic still run.

### Slice A — phases, meeting, no baseline gain

Playable means: a new game shows places and an empty roster; meeting Mira sets `met`; asking too early plays the reject scene and leaves the phase at `met`; a pursued first date can open; ending the day adds no `totalGained` unless a program or a timed flat is on; hunger still rises for women at `met` or later; a pastry still adds weight the moment it is used; a v1 payload loads.

State: every field tagged A in section 3. `version: 2`, `stageScale: 12`. New-game stats from section 4. `pendingEvents: []` on the woman.

Functions to add: `migrateV1toV2`, `setPhase`, `courtCheck`, `feedCap`, `tableGuests`, `grantBadge`, `openPlace`, `askOut`, `proposeDating`, `proposePartner`, `breakUp`, `giveGift`, `openCourt`.

Functions to change:

- `newGame`, `blankWoman`, `emptyDaily`, `normalize`.
- `computeGain` and `advanceDay` as in section 5. Keep the stipend in this slice.
- `useItem`, `enroll`, `openTalk`, `openDate`, `openCare`, `openIntimacy`, `openEvent`, `openTable` gain the gates in section 4.
- `applyEffects` / `applyOne` honor `effects.phase` and `effects.guests`.
- `intimacyBlock` uses the forward numbers for `partner` as well as Sable and Rosa.
- Item rate fields in section 5.
- `withDerived` patron uses `PATRON_MASS`.
- Stage caps read `STAGE_COUNT`. Behavior stays 12.

UI: `src/components/Map.jsx`, mode `map`. Chrome gains `Places`. Home roster lists phase `met` and later, with the phase name under the role. Visit hides or disables buttons using the error strings, and shows those strings in `.reason`. Phone hides threads below `pursuing`. Inventory targets hide `unknown` and `estranged`. Intro reads `src/data/intro.js` exports `PARAGRAPHS` (3 strings) and `JOURNAL_DAY1`. Table component is unchanged; the guest filter is in data resolution.

Files to add: `src/data/places.js`, `src/data/court.js`, `src/data/intro.js`. Character files gain `courtScenes`, `reactionRules` (the thresholds in section 9, so Slice E does not relocate them), and `tier` on each date. `reactionLines` wait for E. The field is `reactionRules`, not `reactions`. `reactions` is already the item-line map.

Tests that fail if the slice is wrong:

- `newGame('Alex').women.mira.phase === 'unknown'` and `version === 2`.
- `advanceDay` on that state leaves every `totalGained` unchanged and raises hunger for nobody (nobody is met). After setting Mira's phase to `met` and her hunger to 10, `advanceDay` raises her hunger and leaves `totalGained` unchanged.
- `useItem` pastry on a `dating` Mira with high acceptance increases `totalGained` by 10 the same day.
- `askOut` on a fresh met Mira (affection 4) sets `ui.scene.kind === 'court'` and `beat === 'reject'`, and phase stays `met`. A Mira with affection 14 and trust 12 gets beat `accept`.
- `openDate` for rosa `sunday` at phase `pursuing` returns `Ask her to make this something first.` At phase `dating` it opens, which is the update the existing date test needs.
- `normalize` of a v1 object `{ version: 1, playerName: 'Alex', day: 3, money: 50, women: { mira: { stage: 8, points: 10, totalGained: 40 } }, daily: { shift: true } }` returns version 2, `stageScale` 12, Mira stage still 8, `totalGained` 40, phase `dating`, a worn garment, and the other four women present. It does not throw. `normalize({ version: 3 })` is null. `normalize` of a full v2 `newGame` round-trips.
- Existing bloom test sets `mira.phase = 'dating'` before `useItem`.
- Existing "day moves every woman" test is replaced by the hunger and zero-gain assertions. Money may still rise by the stipend in this slice.
- Program formula: with Rosa `program: true` and a Spike rate `{ flat: 3, mult: 1.55, days: 2, name: 'Spike' }`, `computeGain` is 14. With Stillpoint suppress and program, gain is 0. Baseline is 0.

Author slots that land in this slice are marked A in the brief. `validateContent` requires each beat's start node, the poly lines, the intro paragraphs, and the court effect caps.

### Slice B — career and slots

Playable means: the player can spend morning on a civilian shift, afternoon on a visit, evening on a date, and a fourth slot action fails. Ending the day no longer pays a stipend. A promotion queues a scene.

State: `career`, `daily.slots`, `daily.worked`, `pendingVisit`, `grievances`. Remove the stipend. `takeShift(state, track, slot, variantId)` replaces the old signature. Keep a one-argument call from failing tests out; update the test.

Functions to add: `spendSlot`, `freeSlots`, `isStorm`, `promoteIfReady`, workplace variant lookup.

Functions to change: `advanceDay` (no income; stood-up grievance; storm line), `openDate`, `openPlace`, `openTalk`, `openCare`, `openIntimacy`, `openTable` (slot spending), `takeShift`.

UI: `src/components/Work.jsx`, opened from a home button `Work`, not a new chrome item. Home shows three slot labels and what fills them. The old `Remote shift +§28` button is removed. Work screen lists civilian, helix, grant (disabled until Slice C's node; the button may be omitted until C), and any workplace variant the phase gates allow. Rank and shifts are visible as text.

Tests:

- Three `spendSlot` calls fill the day; the fourth returns `The day is full.`
- `takeShift(state, 'civilian', 'morning')` adds §22 at rank 0 and sets `slots.morning.kind === 'work'`. A second civilian shift the same day errors. A helix shift errors before the badge.
- After 3 civilian shifts, rank is 1 and the queue or scene kind is `career`.
- `advanceDay` does not change money and the journal string does not contain `Stipend`.
- `openDate` with no free slot returns `The day is full.` A date on Rosa's Thursday evening returns `She is working then.` Her Monday evening date does not.
- Phone reply `visit`, then `advanceDay` without a visit, pushes `stood-up` and drops affection by 3.
- Existing "shift pays once" test is replaced by the rank-0 pay test.

`src/data/career.js` holds promotion prose and the five workplace scenes. Character files gain `weather` for June only, and `courtScenes['stood-up']`.

### Slice C — tech tree

Playable means: the Ordinance tab buys `cover-rumor` with no badge, refuses `persistence-2` without `persistence-1`, and a programmed woman gains overnight weight only after `persistence-1`.

State: `tech`, `deepPersistence`, and the `programGrantDone` normalize rule.

Functions to add: `hasTech`, `techPrice`, `buyTech`, `openDeepPersistence`. Change `computeGain` to the Slice C program block. `enroll` no longer implies weight by itself.

UI: `TechTree.jsx` as the clinic tab `Ordinance`. Nodes show cost, a locked reason, or `Owned`.

Tests:

- Fresh `computeGain` is 0. `program: true` without the node is still 0. After `buyTech('persistence-1')`, Rosa's program gain equals 6.
- `buyTech('persistence-2')` without the parent returns `Missing a prerequisite.`
- With helix rank 2, `techPrice` of `persistence-1` is `Math.round(90 * 0.8)` = 72. With helix rank 1 it is 90.
- A v2 save with `program: true` and no `programGrantDone` loads with `persistence-1` owned. A second `normalize` does not duplicate the id. A new game does not start with the node.
- Replace the Slice A assertion that a program alone produces metabolism points. After this slice that gain is 0 until `persistence-1` is owned.
- `career-overtime` owned: two civilian shifts in one day succeed; pay stacks.

Author slots: node blurbs are one sentence each in `tech.js` and can ship in the coder's voice. Optional `def.deepLine` is not validated.

### Slice D — wardrobe

Playable means: a new garment can be bought and worn; a stage cross into strain queues a strain scene; a public date in straining clothes queues a burst and ruins the garment; ending the day does not change `fitsThrough` or swap the outfit.

State: `wardrobe` on the woman. `grantFittedOutfit` from `newGame` and from v1 migrate.

Functions to add: `garmentFit`, `recommendSize`, `grantFittedOutfit`, `buyGarment`, `equipGarment`, `borrowGarment`, `isStuckIn`, `checkWardrobe`. Change `fitOf` to the garment wording in section 8. Change `openDate` to refuse `isStuckIn` on dates that are not `home`. Change Visit to stop rendering `stage.clothing`. `useItem('loom')` sets `tech.loomVoucher`.

UI: `src/components/Wardrobe.jsx`, mode `wardrobe`, linked from Visit and from the clinic page. It lists owned garments, fit, and the shop rows. Recommended size is visible only with `loom-chart`.

Tests:

- New Mira wears `mira-2` and `garmentFit` is `fits` at stage 1.
- Force stage to `fitsThrough + 1` via `gainWeight` while she wears it: the queue contains `type: 'strain'` and the garment is not ruined.
- Set fit to `strains`, call `openDate` on mira `shelf`: the queue or scene is `burst` with `where: 'out'`, and after the ruin choice the garment is `ruined` and a second public date returns `She has nothing she can wear out the door.`
- `openDate` on mira `couch` (`home: true`) still opens while she is stuck in.
- `advanceDay` with no weight change leaves `wearing` and `fitsThrough` untouched.
- Buying the garment whose `fitsThrough >= stage` and equipping it clears the public lock.

Author slots: `strain` and `burst` on each garment row, plus beat `borrow` on each woman.

### Slice E — witness scenes

Playable means: Look on a met woman opens a scene whose prose contains her commentary; a date at a stuck place queues the stuck scene first; help and watch apply different trust deltas.

State: `stuckSeen`, `daily.looks`, flags `public-couple` and `private-couple`.

Functions to add: `reactionTag`, `reactionLine`, `openLook`, `composeLook`, `maybeStuck`. Change `presentQueue` / `resolveScene` for `look`, `stuck`, and `witness`. Fair button on the map when `day % 14 === 0`.

UI: Visit button `Look`. No new mode. Fair is a map button.

Tests:

- `reactionTag` on new-game stat blocks equals the five day-1 tags in section 9. Raising Mira's acceptance to 80 and trust to 40 at hunger 0 changes her tag to `pride`. The two `reactionLine` strings differ.
- `openLook` prose includes `def.commentary[band]`.
- June at stage 7, phase `dating`, wearing a garment with `fitsThrough` 8 so `garmentFit` is `fits`, `openDate` `supply`: the stuck scene is queued ahead of the date and `siteId` is `truck`. Ridge-step (4) and turnstile (5) also qualify; the greatest minStage wins. A straining outfit would have queued `burst` instead, which is the D rule, not this test.
- Resolving help at tag `embarrassed` adds 3 trust. Resolving watch at that tag subtracts 3.
- `reactionLine` for two tags on Mira's mid band are different strings, and neither string is reused on Sable.

Author slots: `reactionLines` 3 bands × 6 tags, `commentary` 3 bands, `lookReplies` 6, `stuck` setups for the sites she can actually hit, `onHer`, witness NPC paragraphs, fair lines. Item `reactions` arrays stay at length 3.

### Slice F — move-in and household

Playable means: a dating woman at stage 16 is refused move-in; a partner who meets the affection and trust pair moves in with no tech and no stage check; a second partner does not move in until `second-room` is owned; two residents produce a morning household item.

State: `residence`, `home.recent`, `bonds.introduced`, flag `jealous`.

Functions to add: `homeCapacity`, `canAskMoveIn`, `openMoveIn`, `householdBeat`. `breakUp` clears residence. `advanceDay` queues the beat and sets `jealous`.

UI: `src/components/Household.jsx`, mode `household`, chrome button only when `residents.length >= 1`. It lists residents, capacity, and today's last beat title. Move-in is a Visit button `Ask her to live here`.

Tests:

- Phase `dating`, stage 16, affection 90, trust 90: `openMoveIn` returns `She has not said she is yours to live with.` and residence stays `own`.
- Phase `partner` with the move-in pair, stage 1, no tech: residence becomes `player`.
- A second partner, `second-room` absent: scene beat `need-room`, residence stays `own`. With `second-room` owned and the current resident's affection at 40, `openMoveIn` opens beat `consent`. The welcome choice queues her `arrival`. The arrival yes-choice sets `residence` to `player`. The objection choice `Wait` leaves `residence` as `own`.
- `advanceDay` with two residents queues a household item. With one resident on a day not divisible by 3, it does not.
- `canAskMoveIn` does not read `stage`. A unit call with stage 1 and stage 16 and otherwise equal partners returns the same `ok`.

Author slots: arrivals, solo lines, exit line, pair files, introduce.

### Slice G — sixteen stages and per-stage reactions

Playable means: the stage track shows 16 names; `gainWeight` can reach 16; a v2 save at `stageScale` 12 with stage 12 loads at stage 16 with the platform event still on that stage; reaction lines at stage 5 and stage 6 are different strings. Do not flip `STAGE_COUNT` until the four bridge objects exist in all five files, or `stages[stage - 1]` crashes.

Order inside the slice:

1. Insert the four bridge objects and move the old objects as in section 11. Add `reactions` and `commentary` on all 16 stages.
2. Set `STAGE_COUNT` to 16 and `LATE_AT` to 10. Replace thresholds, added mass, and names.
3. Enable `migrateStageScale` in `normalize`.
4. Rewrite the date locks in the table. Point stuck sites at `minStage[16]` by setting `stageScale` on new games to 16.
5. Update June's `activity`. Update Portrait and StageTrack.
6. Add the fitsThrough 14 and 16 garments.

`reactionLine` already prefers `stage.reactions`. Delete nothing from `reactionLines`; they remain the fallback if a tag is missing, and the validator should fail a missing tag so the fallback is only a safety net.

Tests:

- `STAGE_NAMES.length === 16` and `stageName(16) === 'Immobile'` and `stageName(8) === 'Heavy'`.
- `gainWeight` from stage 15 with enough points reaches stage 16 and then caps at 200.
- A v2 fixture `stageScale: 12`, Mira `stage: 12`, `totalGained: 50`, wearing a garment that `fits` at 12, normalizes to stage 16, `totalGained` 50, fit still `fits`, and `stages[15].event.title === 'The platform'`.
- The same fixture at stage 8 becomes stage 9 (Massive), not Heavy.
- `reactionTag` unchanged from E, and `reactionLine` at stage 5 versus stage 6 for the same tag and the same stats are different strings.
- `validateContent()` is empty, including unique reaction strings.
- Existing cap test that expected stage 12 now expects stage 16. The normalize clamp test that expected 12 now expects 16.

Author slots: four bridge bundles × five women, plus six reaction lines and a commentary on every stage including the twelve that moved.

## 14. Author brief

Write in the character's voice. Second person for the player. Player dialogue is the choice label, not a paragraph of their speech. She can refuse, and the refusal is the end of that action. Sex stays in the existing intimacy nodes; new slots are not sex scenes unless a choice already in that node leads there. Do not add a new stat, a new choice schema, or a new file per mood.

Voice:

- Mira, 24. Precise, then suspicious of her own metaphor. Humor as a dodge. Short sentences when embarrassed. She will say "don't narrate it." She wants to be seen and flinches when she is.
- Sable, 31. Host, gold, velvet. Shame is something she turns toward the room. Polished sentences, affectionate insults. She will not be a secret. She enjoys her size earlier than the others. "Blob" is allowed in her mouth and nowhere else in new prose.
- June, 27. Blunt, concrete, outdoor nouns. Few adjectives. She hates fuss and asks for help like a work order. Anger before softness. She says "I'm stuck" or "I'm fat." She does not say "blob."
- Liora, 36. Full clinical sentences that break into a short human one. Consent and the record matter. She will not be an undocumented effect. Once it is named, she can be eager.
- Rosa, 29. Kitchen verbs, warmth, direct hunger. She feeds people as a way to say stay. Jealousy comes out as an extra plate and then a pout. She calls the player honey when she forgets to be careful.

New slots. Word caps are ceilings. A line over the cap fails validation.

| slot | where | cap | slice |
| --- | --- | --- | --- |
| Intro, 3 paragraphs, plus `JOURNAL_DAY1` | `src/data/intro.js` | 180 words total | A |
| Meeting node `a`, 2 choices | `courtScenes.meeting` | 180 words | A |
| Sable meeting node `rosa` | same | 60 words | A |
| `smallTalk`, `accept`, `reject`, `official`, `commit`, `breakup`, `return`, `gift` | `courtScenes` | 80 words setup, replies 40 | A |
| `reject.final` | one sentence | 25 words | A |
| Sable `exclusiveCounter` | inside commit | 80 words | A |
| Mira `rival` | `courtScenes.rival` | 120 words | A |
| Poly setup and `POLY.lines[id]` | `src/data/court.js` | setup 80, each line 25 | A |
| `stood-up` | `courtScenes` | 40 words | B |
| June `weather` | one sentence on `june` | 20 words | B |
| Promotion scenes `civilian-1` through `civilian-3`, `helix-2`, `helix-3` | `src/data/career.js` | 70 words | B |
| Workplace scenes, 5 | `career.js`, 2 choices each | 60 words | B |
| `strain` and `burst` per garment | `wardrobe.js` | 30–50 words each | D |
| `borrow` | `courtScenes.borrow` | 40 words | D |
| `reactionLines[early\|mid\|late][six tags]` | character | 45 words, a quote, a body part or garment | E |
| `commentary` three bands | character | 40 words | E |
| `lookReplies[tag]` six lines | character | 30 words | E |
| `stuck[siteId][mid\|late]` setup, help, watch, leave | character, only sites she can hit | setup 70, replies 40 | E |
| `onHer[otherId][band]` | character | 30 words | E |
| Strangers and staff `{ plain, polite, underdressed }` | `witness.js`, six places, mid and late | 50 words each | E |
| Fair setup, `fair.lines[id][band]`, two choice replies | `fair.js` | setup 120, lines 30, replies 40 | E |
| `household.arrival[band]`, `solo[band]`, `exit` | character | arrival 70, solo 40, exit one sentence | F |
| Pair `help`, `space`, `jealousy`, `jealousyMild`, `introduce` | `household.js`, 10 keys | setup 90, replies 30 | F |
| Breakfast × 4 and quiet × 3 | `household.js` | 50 words | F |
| Bridge stage × 4 | `stages[]` on each woman | body 90–140, mobility one sentence, six reactions, commentary | G |
| `reactions` and `commentary` on the other 12 stages | each stage object | same reaction rules, commentary 40 | G |

The six tag keys, spelled exactly: `embarrassed`, `denial`, `pride`, `hunger`, `dependency`, `defiance`. The engine picks the key. Write all six on every required stage or band. Do not write a seventh mood.

Reaction line shape: one or two sentences. She notices her body or her clothes. She says something in quotes. It is only true for that tag. Mira's embarrassed line and Mira's pride line are not interchangeable, and Mira's stage-5 embarrassed line is not her stage-6 embarrassed line.

Stuck setup describes the object and her body only. The stranger or the staff is a separate paragraph the engine places above it.

Court and gift choices use the effect caps in section 4. Workplace, fair, household, look, and stuck choices use the effects already fixed in this document. Leave `effects` off the prose if the engine attaches them, or copy the numbers from the tables. Do not invent a new delta.

Existing fields that are not slots in this build: the twelve current stage bodies, talks, events, intimacies, and clothing paragraphs; the six dates; item `reactions` of three lines; `texts` and `ambients`; `overnight` and `tableLine`. Leave them. Slice G moves four of the stage objects and adds four bridges. It does not ask you to rewrite the ones that moved.

Optional, unvalidated, one sentence each: `def.deepLine` for the persistence-3 template. Skip it if the shared template is acceptable.
