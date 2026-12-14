---
name: plain-writing
description: >
  Edit prose that an agent or a teammate reads later so it has one meaning and no
  AI tells. Use before you write a rule, skill, gotcha, wiki page, commit message,
  PR description, Jira comment, error message, or tool description, and when the
  user says "unslop", "plain writing", "STE", or "make this unambiguous". Not for
  code, and not for creative or marketing copy.
---

# Plain writing

Edit text so the next reader cannot misread it. The reader is often an agent with no human to ask. Keep every fact, condition, and number. Cutting words is not the goal. One meaning per sentence is the goal.

Sources: the `unslop` skill and ASD-STE100 (Simplified Technical English), merged and cut down.

## Two modes

- **Strict:** rules, skills, tool descriptions, error messages, instructions to an agent. Apply every rule.
- **Prose:** wiki pages, PR descriptions, commit bodies, explanations to the user. Apply every rule except the word limit in S2. Prose may vary its words where the meaning stays clear.

## Sentence shape

- S1. One instruction or one idea per sentence. Split a sentence the reader has to read twice.
- S2. At most 20 words in an instruction sentence and 25 in a description sentence.
- S3. Active voice. Name the actor unless it is unknown or does not matter.
- S4. Write whole sentences with their articles and verbs. Spell out arrows and abbreviations that are not common.
- S5. No semicolons. No em dashes, en dashes, or hyphens used as dashes. Use a period or a comma.
- S6. A colon goes before a list or an example, never mid-sentence as a connector.
- S7. Use a numbered list for 3 or more steps or conditions. Do not hide a sequence inside one sentence.
- S8. At most 3 nouns stacked as one phrase. "Book file attach service" is the limit.

## Word choice

- W1. One name per thing. Repeat it. Do not rotate synonyms ("user", "customer", "client") for the same thing. This matches the naming rule for code.
- W2. Use the verb, not the noun form of an action. "Analyze the log", not "perform an analysis of the log".
- W3. No phrasal verbs where one verb exists. "Start", not "spin up". "Contact", not "reach out". "Read", not "dive into".
- W4. Use the plain word. "Use", not "utilize" or "leverage". "Is" or "has", not "serves as", "stands as", "boasts", or "features".
- W5. No AI vocabulary: additionally, crucial, delve, enhance, foster, landscape, pivotal, robust, seamless, showcase, testament, underscore, vibrant.
- W6. No abstract metaphor nouns: substrate, wedge, vector, nexus, primitive, surface, scaffolding, paradigm, north star, flywheel. Use the concrete word.
- W7. No metaphor, personified code, or figurative verb where a literal phrase exists.
- W8. Cut adverbs and quality claims. Give the number or the mechanism instead.
- W9. Cut filler. "In order to" becomes "to". Delete "it is important to note that".

## Claims

- C1. Keep the strength of every hedge. "May have failed" stays "may have failed". Do not turn a hedge into a fact. Do not stack hedges either: "may potentially help to improve" becomes "may improve".
- C2. Add no fact the source did not state. No new cause, frequency, or mechanism.
- C3. No vague attributions ("experts believe"). Name the source or delete the claim.
- C4. No trailing "-ing" clause that adds no fact ("..., ensuring consistency").
- C5. No "not just X, but Y". No "from X to Y" unless X and Y sit on a real scale. Do not force ideas into groups of three.
- C6. No generic conclusion. Cut a sentence that could appear unchanged in another project's docs.
- C7. A hollow text stays hollow after a rewrite. If it says nothing, say so instead of polishing it.

## Format

- F1. Sentence case headings.
- F2. Bold a lead-in only when it adds new detail. No "**Performance:** Performance improved".
- F3. No decorative emojis. Straight quotes.
- F4. No chatbot phrases ("I hope this helps", "Let me know if"). No praise or agreement openers.

## Process

1. Read the text once for meaning before you change anything.
2. Pick the mode.
3. Walk each sentence against the rules above. Fix each violation and keep the meaning exactly.
4. If a fix would drop a condition, a scope qualifier, or a number, keep the longer phrasing.
5. If the text already complies, leave it as it is.
6. Do not rewrite existing text the task did not touch. Apply these rules to what you write or edit now.

## Output

When another skill calls this one, write the result in place and say nothing about it. When the user asks for a rewrite, return the rewritten text alone. Add a rule table (rule, original, rewrite) only when the user asks which rules applied.
