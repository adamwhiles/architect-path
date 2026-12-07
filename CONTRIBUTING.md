# Contributing to The Architect's Path

This guide exists so that people moving into Solution Architect and Cloud Solutions Architect roles feel equipped rather than exposed. Corrections, better examples and new chapters are welcome.

## Run it locally

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve
```

Open <http://127.0.0.1:8000>. Before opening a pull request, run `.venv/bin/mkdocs build --strict`. It fails on broken internal links, which keeps the site trustworthy.

## Where things live

| Path | What it is |
| --- | --- |
| `mkdocs.yml` | Site configuration and the navigation (every page must be listed in `nav`) |
| `docs/` | All content, one Markdown file per chapter |
| `docs/assets/extra.js` | Progress tracking (stored in the reader's browser only) |
| `docs/assets/extra.css` | Small style additions |
| `.github/workflows/deploy.yml` | Builds and publishes to GitHub Pages on every push to `main` |

## Who the reader is

Someone already working in IT (engineer, administrator, developer, consultant, support) with some hands-on cloud experience, who wants to be a Solution Architect or Cloud Solutions Architect, or who has just become one and feels like an imposter. They are smart and busy. They do not need to be sold on the topic. They need to know what to do on Monday.

## Voice

- Write like a senior architect mentoring a capable colleague: direct, specific, second person ("you").
- Prefer a concrete example with numbers to an abstract statement. If you claim something is a trade-off, name both sides.
- Give decision guidance, not surveys: "choose X when..., avoid it when...".
- Be vendor-neutral first, then map the concept to AWS, Azure and Google Cloud.
- No hype, no filler, no emoji. Short sentences beat clever ones.
- Say when something is uncertain or changes often (prices, limits, product names, exam codes) and tell the reader to check the provider's current documentation. Do not invent figures, quotes, statistics or URLs.

## Chapter shape

Every chapter follows the same skeleton so readers always know where they are:

```markdown
# Chapter title

<p class="ap-meta">Fundamentals · About 45 minutes</p>

!!! abstract "What you will be able to do"
    - Three to five concrete outcomes, each starting with a verb.

## Why this matters
Two or three paragraphs that tie the topic to real situations in the role.

## (The body: several sections)
Concepts, decision guidance, comparison tables, diagrams, worked examples.

## Common mistakes
A short list of the errors people actually make, and what to do instead.

## Check yourself
??? question "A question that tests judgment, not recall"
    A model answer in a few sentences.

## Practice
One exercise that produces an artifact (a diagram, an ADR, an estimate, a question list).

## Go deeper
Three to six named books, papers or official documentation areas.
```

Rules of thumb:

- 1,800 to 3,200 words per chapter. Depth over breadth; link to another chapter instead of repeating it.
- At least one full worked example per chapter with realistic numbers, clearly marked as illustrative.
- Four to six check-yourself questions, each with a collapsed model answer.
- Do not add a "mark complete" control. The site adds one to every chapter automatically.
- Link to other chapters with relative paths to the `.md` file, for example `[decision making](../mindset/decision-making.md)`.

## Markdown features available

| Feature | Syntax |
| --- | --- |
| Callouts | `!!! note "Title"`, also `tip`, `warning`, `example`, `abstract`, `quote`, `info`, `danger` (indent the body four spaces) |
| Collapsible | `??? question "Title"` (use `???+` to start expanded) |
| Tabs | `=== "AWS"` / `=== "Azure"` / `=== "Google Cloud"` with indented bodies |
| Diagrams | A fenced code block with the language `mermaid` |
| Task lists | `- [ ] item` |
| Dialogue | `<div class="ap-dialogue" markdown>` ... `</div>` with `**You:**` / `**Client:**` paragraphs |
| Footnotes, tables, definition lists | Standard Markdown Extra syntax |

Keep Mermaid diagrams simple (flowcharts and sequence diagrams, under about 15 nodes). Quote any node label that contains punctuation or parentheses.
