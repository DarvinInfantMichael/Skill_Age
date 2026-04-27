#!/usr/bin/env python3
import subprocess
import json
import argparse
from pathlib import Path

def run_cmd(cmd, desc):
    print(f"\n--- {desc} ---")
    try:
        subprocess.run(cmd, shell=True, check=True)
    except subprocess.CalledProcessError as e:
        print(f"Error running {desc}. Please ensure environment is set up correctly.")
        print(e)
        return False
    return True

def load_json(filepath: str) -> dict:
    p = Path(filepath)
    if not p.exists():
        return {}
    try:
        with p.open("r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}

def print_metrics():
    print("\n" + "="*70)
    print("   AI EVALUATION PERFORMANCE METRICS REPORT")
    print("="*70)

    # 1. Skill Extraction F1 Score
    skill_eval = load_json("results_skill_eval.json")
    if skill_eval and "current_extractor" in skill_eval:
        curr = skill_eval["current_extractor"]
        baseline = skill_eval.get("tfidf_baseline", {})
        delta = skill_eval.get("delta_micro_f1", 0)
        
        print("\n1. SKILL EXTRACTION MODEL PERFORMANCE:")
        print(f"     Micro F1 Score (Current) : {curr.get('micro_f1', 0):.4f}")
        print(f"     Macro F1 Score (Current) : {curr.get('macro_f1', 0):.4f}")
        print(f"     Baseline F1 (TF-IDF)     : {baseline.get('micro_f1', 0):.4f}")
        print(f"     Net Improvement (Delta)  : {delta:+.4f}")
        print(f"     Total Test Samples       : {curr.get('samples', 0)}")
    else:
        print("\n1. SKILL EXTRACTION PERFORMANCE: [Data not found]")

    # 2. RAG Guidance Quality (heuristic checklist score — NOT F1)
    rag_eval = load_json("results_rag_performance.json")
    if rag_eval and "rag_accuracy_score" in rag_eval:
        score = rag_eval["rag_accuracy_score"]
        cases = rag_eval.get("cases", 0)
        print("\n2. RAG GUIDANCE QUALITY SCORE (heuristic, not F1):")
        print(f"     Checklist Quality Score  : {score:.2f}%")
        print(f"     (% of quality checks passed: personalization, actionability, data usage, gap coverage)")
        print(f"     Total Eval Cases Tested  : {cases}")
    else:
        print("\n2. RAG GUIDANCE QUALITY SCORE: [Data not found]")

    # 3. Latency Metrics
    lat_eval = load_json("results_latency.json")
    if lat_eval and "mean_milliseconds" in lat_eval:
        mean_ms = lat_eval["mean_milliseconds"]
        p50_ms = lat_eval.get("p50_milliseconds", 0)
        p95_ms = lat_eval.get("p95_milliseconds", 0)
        print("\n3. API ENDPOINT LATENCY (Last Run):")
        print(f"     Average Response Time    : {mean_ms:.2f} ms")
        print(f"     Median (P50) Latency     : {p50_ms:.2f} ms")
        print(f"     P95 (Tail) Latency       : {p95_ms:.2f} ms")
    else:
        print("\n3. API ENDPOINT LATENCY: [Data not found - requires server to be running]")

    print("="*70 + "\n")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--skip-run", action="store_true", help="Skip running tools and only print existing results")
    args = parser.parse_args()

    if not args.skip_run:
        print("Starting offline evaluation runs (Skill extraction and RAG performance)...")
        run_cmd("python3 run_skill_eval.py --dataset data/skill_extraction_gold.jsonl --out results_skill_eval.json", 
                "Running Skill Extraction Evaluation...")
        run_cmd("python3 run_rag_performance_score.py --mode direct --dataset data/reco_eval_cases.jsonl --out results_rag_performance.json",
                "Running RAG Guidance Score Evaluation...")
        print("\nNote: Skipping Latency/API Evaluation as it requires the API server to be running.")
        print("You can run `python run_latency_eval.py` separately while the server is active to update latency stats.")

    print_metrics()

if __name__ == "__main__":
    main()
