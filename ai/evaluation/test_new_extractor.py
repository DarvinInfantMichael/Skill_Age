import re
import sys, os
from pathlib import Path
import asyncio

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from app.services.skills.extractor import _SKILL_ALIASES, _COMPILED_PATTERNS, _FUZZY_MAP

def _build_fuzzy_patterns():
    patterns = []
    for k, v in _FUZZY_MAP.items():
        pattern = re.compile(r"(?<!\w)" + re.escape(k) + r"(?!\w)", re.IGNORECASE)
        patterns.append((v, pattern))
    return patterns

_COMPILED_FUZZY_PATTERNS = _build_fuzzy_patterns()

async def extract_skills(text: str) -> list[str]:
    if not text: return []
    matches = []
    for canonical, pattern in _COMPILED_PATTERNS:
        for m in pattern.finditer(text):
            matches.append((m.start(), m.end(), canonical))
            
    for canonical, pattern in _COMPILED_FUZZY_PATTERNS:
        for m in pattern.finditer(text):
            matches.append((m.start(), m.end(), canonical))
            
    # sort by length desc, then start idx
    matches.sort(key=lambda x: (x[1]-x[0], -x[0]), reverse=True)
    
    extracted = []
    seen = set()
    used_intervals = []
    
    # We want to preserve order of appearance
    final_matches = []
    for start, end, canonical in matches:
        overlap = False
        for u_start, u_end in used_intervals:
            if max(start, u_start) < min(end, u_end):
                overlap = True
                break
        if not overlap:
            used_intervals.append((start, end))
            final_matches.append((start, canonical))
            
    final_matches.sort(key=lambda x: x[0])
    
    for _, canonical in final_matches:
        if canonical not in seen:
            extracted.append(canonical)
            seen.add(canonical)
            
    return extracted

async def main():
    texts = [
        "React Native",
        "React.js",
        "Node.js",
        "github actions",
        "nested things",
        "C++ and C",
        "spring boot"
    ]
    for t in texts:
        print(f"'{t}' -> {await extract_skills(t)}")

if __name__ == "__main__":
    asyncio.run(main())
