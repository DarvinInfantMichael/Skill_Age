import asyncio
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.append(str(ROOT))

from app.services.skills.extractor import extract_skills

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
