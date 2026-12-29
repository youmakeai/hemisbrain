# Hemisbrain Stack Blueprint (v1)

Hemisbrain Stack is one AI brain made of two halves that work on the same job. The left half handles logic, rules, structure, and formatting. The right half handles ideas, tone, and creative work such as lyrics and visuals. The two halves check each other's blind spots. When both agree, a bridge step blends their work into one final answer. If they cannot agree after 3 rounds, the stack stops and asks the human. This is the back-and-forth Shane does by hand between Gemini and Grok, written down as rules.

The v1 demo on Perchance (https://perchance.org/hemisbrain) is a FakeAI demo. It does not call any model. It plays back a pre-loaded scenario deck, one scenario at a time, in four steps: left pass, right pass, cross-check, and bridge output. This blueprint describes the stack those steps stand for, and how the deck maps onto them.

## Roles

### LEFT (logic half)

- Owns logic, rules, structure, constraints, and formatting.
- Reads the request and states the rules the answer must meet: format, limits, platform rules, and anything that must not appear.
- Checks the right half's draft against those rules and names anything that breaks them.
- Does not decide the creative content. It decides whether the content is allowed and correctly formed.

In the deck, each `left` field is written as a "Left check:" and lists constraints. Examples: "Lock 1:1 square, dark high contrast, lower-third white sans-serif title" and "Sentence case only, zero commas, zero tags or brackets, zero trailing punctuation".

### RIGHT (creative half)

- Owns ideas, tone, style, and creative output such as lyrics, visuals, and wording.
- Drafts the creative answer to the request.
- Checks the left half's rules for places where following them would flatten the idea, and proposes a way to keep both.
- Does not override a hard rule on its own. A conflict goes to the cross-check.

In the deck, each `right` field is written as a "Right draft:" and describes the creative direction. Example: "Cold-feeling resilience theme with tin-roof rain imagery and gritty backbone payoff."

### Cross-check

- Compares the left check and the right draft.
- Each half points out the other half's blind spots: a rule the draft breaks, or a creative choice the rules would spoil.
- The halves revise and compare again. One pass through this comparison is one round.
- The cross-check ends in one of two results: both halves agree, or they still disagree.

In the deck, each `cross_check` field begins "Round 2 sync:" and records what the check settled. Example: "Trimmed filler syllables on line 3 so the bar locks cleanly around 88 to 92 BPM."

### BRIDGE

- Runs only after both halves agree.
- Blends the left half's rules and the right half's creative work into one finished answer.
- The bridge output is the only result returned to the user as final.

In the deck, each `bridge` field is the finished result: a final spec, a finished chorus, or an action plan. The demo labels this step "Bridge Output (Agreed)".

### Human

- Sets the direction and gives the request.
- Is asked to decide when the stack stops after 3 rounds without agreement.
- Makes the final call. The stack does not guess past the stop.

## Rules

1. Both halves work on the same request. Neither half answers alone.
2. LEFT states rules and structure. RIGHT drafts the creative answer.
3. The cross-check lets each half challenge the other.
4. Agreement means both halves accept the same result, with the rules met and the creative intent kept.
5. When both agree, BRIDGE blends the two into one final answer.
6. A round that ends in disagreement starts another round, up to 3 rounds.
7. Three-strike rule: if the halves still disagree after 3 rounds, the stack stops and asks the human. It does not pick a side and does not return a bridge output as final.
8. Every round is kept, so the human can see what each half said and where they disagreed.

## Data flow

```
request
  |
  v
LEFT pass  ---- rules, structure, formatting
  |
  v
RIGHT pass ---- ideas, tone, creative draft
  |
  v
cross-check --- each half checks the other's blind spots
  |
  +-- both agree --------> BRIDGE blends both --> final answer
  |
  +-- disagree, round < 3 -> next round (revise, cross-check again)
  |
  +-- disagree, round = 3 -> stop, ask the human, show the round history
```

## How the v1 deck maps to the blueprint

The deck is `deck/hemisbrain-deck-v1.json`. A copy sits at `docs/hemisbrain-deck-v1.json` so the GitHub Pages showcase can load it.

| Deck field | Blueprint part |
| --- | --- |
| `scenarios[].prompt` | The request both halves work on |
| `scenarios[].left` | LEFT pass |
| `scenarios[].right` | RIGHT pass |
| `scenarios[].cross_check` | Cross-check |
| `scenarios[].bridge` | BRIDGE output |
| `scenarios[].agreement` | `"agreed"`, because the demo labels the bridge step "Bridge Output (Agreed)" |
| `scenarios[].id`, `title`, `tags` | Scenario identity. The demo uses `title` for its buttons and `tags` to match typed keywords |
| `steps[]` | The four playback steps, in order, with the labels the demo shows |

The deck has 3 scenarios: `bot-card` (Bot card thumbnail), `song-hook` (Southern rap chorus), and `app-fix` (Play Store rejection).

What the v1 demo does not contain:

- It has no recorded disagreement and no stop. Every scenario reaches the bridge, and each cross-check says "Round 2 sync".
- It stores no separate round count. The round is only mentioned inside the cross-check text.
- It does not run models. The text for every step is written in advance.

The 3-round stop is part of the blueprint and of Shane's three-strike rule. It is not shown by any scenario in the v1 deck.

## Status

- Live FakeAI demo: https://perchance.org/hemisbrain
- Deck, blueprint, and showcase: this repository.
- A working stack that calls two real models is not built yet. The experimental tool router in `src/` is a separate, parked piece and is not the Hemisbrain Stack.
