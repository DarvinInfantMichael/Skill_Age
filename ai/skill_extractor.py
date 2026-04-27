from typing import List
import re

# Canonical skill name → list of aliases/variants to match in text.
# All comparisons are done on lowercased text.
_SKILL_ALIASES: dict[str, list[str]] = {
    # Languages
    "python": ["python", "python3", "python2"],
    "javascript": ["javascript", "js", "ecmascript", "es6", "es2015"],
    "typescript": ["typescript", "ts"],
    "java": ["java"],
    "c++": ["c\\+\\+", "cpp", "cplusplus"],
    "c#": ["c#", "csharp", "c sharp"],
    "c": ["\\bc\\b"],
    "go": ["golang", "\\bgo\\b"],
    "rust": ["rust", "rustlang"],
    "ruby": ["ruby", "ruby on rails", "rails"],
    "php": ["php"],
    "swift": ["swift"],
    "kotlin": ["kotlin"],
    "dart": ["dart"],
    "r": ["\\br\\b", "r programming", "r language"],
    "scala": ["scala"],
    "perl": ["perl"],
    "shell": ["bash", "shell script", "zsh", "powershell"],

    # Web frontend
    "react": ["react", "react\\.js", "reactjs", "react js"],
    "angular": ["angular", "angularjs", "angular\\.js"],
    "vue": ["vue", "vue\\.js", "vuejs", "vue js"],
    "html": ["html", "html5"],
    "css": ["css", "css3", "scss", "sass", "less"],
    "tailwindcss": ["tailwind", "tailwindcss", "tailwind css"],
    "nextjs": ["next\\.js", "nextjs", "next js"],
    "redux": ["redux", "redux toolkit"],
    "graphql": ["graphql"],

    # Backend / frameworks
    "nodejs": ["node\\.js", "nodejs", "node js", "node"],
    "express": ["express", "express\\.js", "expressjs"],
    "fastapi": ["fastapi", "fast api"],
    "django": ["django"],
    "flask": ["flask"],
    "spring": ["spring", "spring boot", "springboot"],
    "laravel": ["laravel"],
    "nestjs": ["nest\\.js", "nestjs", "nest js"],

    # Databases
    "mongodb": ["mongodb", "mongo"],
    "postgresql": ["postgresql", "postgres", "psql"],
    "mysql": ["mysql"],
    "sqlite": ["sqlite"],
    "redis": ["redis"],
    "elasticsearch": ["elasticsearch", "elastic search"],
    "cassandra": ["cassandra"],
    "firebase": ["firebase"],
    "supabase": ["supabase"],

    # Cloud & DevOps
    "aws": ["aws", "amazon web services", "ec2", "s3", "lambda", "cloudwatch"],
    "azure": ["azure", "microsoft azure"],
    "gcp": ["gcp", "google cloud", "google cloud platform"],
    "docker": ["docker"],
    "kubernetes": ["kubernetes", "k8s"],
    "terraform": ["terraform"],
    "ci/cd": ["ci/cd", "cicd", "jenkins", "github actions", "gitlab ci", "travis"],
    "linux": ["linux", "ubuntu", "debian", "centos"],

    # AI / ML / Data
    "machine learning": ["machine learning", "ml"],
    "deep learning": ["deep learning", "dl"],
    "data science": ["data science", "data scientist"],
    "nlp": ["nlp", "natural language processing"],
    "computer vision": ["computer vision", "cv", "opencv"],
    "tensorflow": ["tensorflow", "tf"],
    "pytorch": ["pytorch", "torch"],
    "scikit-learn": ["scikit.learn", "sklearn"],
    "pandas": ["pandas"],
    "numpy": ["numpy"],
    "data analysis": ["data analysis", "data analytics", "analytics", "eda"],
    "llm": ["llm", "large language model", "generative ai", "gen ai"],
    "langchain": ["langchain"],

    # Mobile
    "flutter": ["flutter"],
    "react native": ["react native"],
    "android": ["android"],
    "ios": ["ios"],

    # Tools & others
    "git": ["git", "github", "gitlab", "bitbucket"],
    "sql": ["sql", "pl/sql", "t-sql"],
    "rest api": ["rest", "rest api", "restful"],
    "microservices": ["microservices", "micro services"],
    "agile": ["agile", "scrum", "kanban"],
    "figma": ["figma"],
    "postman": ["postman"],
}


def _build_patterns() -> list[tuple[str, re.Pattern]]:
    patterns = []
    for canonical, aliases in _SKILL_ALIASES.items():
        combined = "|".join(f"(?:{a})" for a in aliases)
        patterns.append((canonical, re.compile(r"(?<!\w)(?:" + combined + r")(?!\w)", re.IGNORECASE)))
    return patterns


_COMPILED_PATTERNS = _build_patterns()


async def extract_skills(text: str) -> List[str]:
    """
    Extract skills from text (resumes, job descriptions, queries).
    Uses alias-normalized keyword matching with word-boundary guards.
    Returns canonical skill names (de-duplicated, preserving order of appearance).
    """
    if not text:
        return []

    extracted: list[str] = []
    seen: set[str] = set()
    for canonical, pattern in _COMPILED_PATTERNS:
        if pattern.search(text) and canonical not in seen:
            extracted.append(canonical)
            seen.add(canonical)

    return extracted

