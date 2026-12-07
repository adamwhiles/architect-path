# The Architect's Path

A practical, end-to-end guide to becoming a Solution Architect and Cloud Solutions Architect, published as a GitHub Pages site. It starts with how architects think, decide and ask questions, then builds technical depth across architecture, cloud and AI, and finishes with the job done end to end.

It is written for people already working in IT who want to step into the role and feel equipped when they get there.

## What is in it

| Part | Chapters | Covers |
| --- | --- | --- |
| Start | 3 | The roles, how to use the guide, a baseline self-assessment |
| Mindset | 7 | The architect's mindset, critical thinking, decision making, asking questions, requirements, communication, imposter syndrome |
| Fundamentals | 9 | System design, patterns, data, integration, networking, security, reliability, operations, cost |
| Cloud | 8 | Service map across AWS, Azure and Google Cloud, frameworks and landing zones, compute, storage, networking, security, migration, hybrid |
| AI | 5 | AI fundamentals, solution patterns, risk and evaluation, platforms and cost, working with AI |
| Practice | 9 | Engagement lifecycle, deliverables, three case studies, certifications, interviews, first 90 days, capstone |
| Reference | 4 | Discovery question bank, review checklists, glossary, reading list |

Every chapter has outcomes, worked examples with numbers, common mistakes, check-yourself questions with model answers, a practice exercise and further reading. Readers can mark chapters complete; progress is stored only in their own browser.

## Run it locally

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/mkdocs serve
```

Then open <http://127.0.0.1:8000>.

## Publish to GitHub Pages

1. Create a repository on GitHub and push this folder to its `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the "Deploy to GitHub Pages" workflow manually). The workflow in `.github/workflows/deploy.yml` builds the site with `mkdocs build --strict` and publishes it.

The live site is at <https://adamwhiles.github.io/architect-path/>. If you fork this or move it, update `site_url`, `repo_url` and `repo_name` in `mkdocs.yml` to match.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the chapter template, the house style and how to check your changes. Corrections are especially welcome where product names, limits, prices or certification details have moved on.

## A note on the toolchain

The site is built with [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/), pinned in `requirements.txt`. The project has announced that Material for MkDocs reaches end of life in May 2027 and that Zensical, from the same team, is its successor and reads the same `mkdocs.yml`. The pinned version will keep building this site after that date; plan a move to the successor when convenient.

## Licence

No licence file is included yet. Add one before inviting contributions: a Creative Commons licence such as CC BY 4.0 or CC BY-SA 4.0 suits written content, with MIT for the small amount of code.
