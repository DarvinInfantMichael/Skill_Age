# Evaluation Toolkit

This folder gives you reproducible, project-specific evaluation for the three paper metrics:

- Skill extraction F1
- Recommendation relevance (human rated)
- Average response time

## 1) Skill extraction F1 (with TF-IDF baseline)

Prepare labeled data in:

- `data/skill_extraction_gold.jsonl`

Run:

```bash
cd ai
python evaluation/run_skill_eval.py \
  --dataset evaluation/data/skill_extraction_gold.jsonl \
  --out evaluation/results_skill_eval.json
```

This evaluates:

- Current extractor (`skill_extractor.extract_skills`)
- TF-IDF baseline extractor

It reports precision, recall, F1 (micro + macro).

## 2) Recommendation relevance (compared to rule-based baseline)

Prepare scenarios in:

- `data/reco_eval_cases.jsonl`

Generate outputs for both systems:

```bash
cd ai
python evaluation/run_reco_eval.py \
  --cases evaluation/data/reco_eval_cases.jsonl \
  --ai-url http://localhost:8000 \
  --out evaluation/reco_outputs.jsonl \
  --rating-sheet evaluation/reco_rating_sheet.csv
```

What it does:

- Calls your current AI endpoint (`/placement-guidance`) for each case.
- Generates a simple rule-based eligibility baseline response.
- Creates a rating sheet for human judges.

Rate each output on relevance from 1 to 5 in `reco_rating_sheet.csv`.

Aggregate ratings:

```bash
cd ai
python evaluation/aggregate_reco_ratings.py \
  --ratings evaluation/reco_rating_sheet.csv
```

## 3) Response time (latency)

Run latency benchmark:

```bash
cd ai
python evaluation/run_latency_eval.py \
  --cases evaluation/data/reco_eval_cases.jsonl \
  --ai-url http://localhost:8000 \
  --runs 3 \
  --out evaluation/results_latency.json
```

Outputs mean, median (p50), p95, min, max, and a simple human-readable range.

## Notes

- These scripts produce real measured numbers from your codebase and data.
- Do not report final paper metrics until you run with your own realistic labeled dataset and rating panel.
