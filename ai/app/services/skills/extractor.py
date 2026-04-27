import re
from typing import Dict, List, Tuple

_SKILL_ALIASES: dict[str, list[str]] = {
    # Languages
    "python": ["python", "python3", "python2"],
    "javascript": ["javascript", "js", "ecmascript", "es6", "es2015"],
    "typescript": ["typescript", "ts"],
    "java": ["java"],
    "c++": ["c\+\+", "cpp", "cplusplus"],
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
    "embedded systems": ["embedded systems", "embedded"],
    "rtos": ["rtos", "real time operating system"],
}

def _build_patterns() -> list[tuple[str, re.Pattern]]:
    patterns = []
    for canonical, aliases in _SKILL_ALIASES.items():
        combined = "|".join(f"(?:{a})" for a in aliases)
        patterns.append((canonical, re.compile(r"(?<!\w)(?:" + combined + r")(?!\w)", re.IGNORECASE)))
    return patterns

_COMPILED_PATTERNS = _build_patterns()

_FUZZY_MAP: Dict[str, str] = {
    "reactjs": "react",
    "react.js": "react",
    "vuejs": "vue",
    "vue.js": "vue",
    "angularjs": "angular",
    "node": "nodejs",
    "node.js": "nodejs",
    "express.js": "express",
    "next.js": "nextjs",
    "nest.js": "nestjs",
    "mongo": "mongodb",
    "postgres": "postgresql",
    "psql": "postgresql",
    "sklearn": "scikit-learn",
    "scikit learn": "scikit-learn",
    "tf": "tensorflow",
    "torch": "pytorch",
    "k8s": "kubernetes",
    "gke": "kubernetes",
    "gh actions": "ci/cd",
    "github actions": "ci/cd",
    "gitlab ci": "ci/cd",
    "jenkins": "ci/cd",
    "travis ci": "ci/cd",
    "ml": "machine learning",
    "dl": "deep learning",
    "nlp": "nlp",
    "gen ai": "llm",
    "generative ai": "llm",
    "large language model": "llm",
    "restful": "rest api",
    "rest": "rest api",
    "graphql api": "graphql",
    "tailwind": "tailwindcss",
    "tailwind css": "tailwindcss",
    "sass": "css",
    "scss": "css",
    "bash": "shell",
    "zsh": "shell",
    "powershell": "shell",
    "cpp": "c++",
    "cplusplus": "c++",
    "csharp": "c#",
    "golang": "go",
    "r lang": "r",
    "r programming": "r",
    "amazon web services": "aws",
    "microsoft azure": "azure",
    "google cloud": "gcp",
    "google cloud platform": "gcp",
    "firebase auth": "firebase",
    "firestore": "firebase",
    "supabase db": "supabase",
    "react-native": "react native",
    "flutter dart": "flutter",
    "spring boot": "spring",
    "springboot": "spring",
    "microservice": "microservices",
    "micro services": "microservices",
    "agile scrum": "agile",
    "kanban": "agile",
    "dsa": "data structures",
    "data structures and algorithms": "data structures",
    "oop": "java",
    "object oriented": "java",
}

def _build_fuzzy_patterns() -> list[tuple[str, re.Pattern]]:
    patterns = []
    for k, v in _FUZZY_MAP.items():
        pattern = re.compile(r"(?<!\w)" + re.escape(k) + r"(?!\w)", re.IGNORECASE)
        patterns.append((v, pattern))
    return patterns

_COMPILED_FUZZY_PATTERNS = _build_fuzzy_patterns()

# Handle parent implicit skills
_IMPLICIT_MAP = {
    "flask": ["python"],
    "django": ["python"],
    "spring": ["java"],
    "pytorch": ["deep learning"],
    "tensorflow": ["deep learning", "machine learning"],
    "scikit-learn": ["python", "machine learning"],
}

async def extract_skills(text: str) -> List[str]:
    if not text:
        return []
    
    matches: List[Tuple[int, int, str]] = []
    
    # 1. Collect all matches with their intervals
    for canonical, pattern in _COMPILED_PATTERNS:
        for m in pattern.finditer(text):
            matches.append((m.start(), m.end(), canonical))
            
    for canonical, pattern in _COMPILED_FUZZY_PATTERNS:
        for m in pattern.finditer(text):
            matches.append((m.start(), m.end(), canonical))
            
    # 2. Sort by length descending, then start index ascending
    matches.sort(key=lambda x: (x[1] - x[0], -x[0]), reverse=True)
    
    seen = set()
    used_intervals: List[Tuple[int, int]] = []
    final_matches: List[Tuple[int, str]] = []
    
    for start, end, canonical in matches:
        overlap = False
        for u_start, u_end in used_intervals:
            if max(start, u_start) < min(end, u_end):
                overlap = True
                break
        
        if not overlap:
            used_intervals.append((start, end))
            final_matches.append((start, canonical))
            # Also add implicit implied skills if present
            if canonical in _IMPLICIT_MAP:
                for imp in _IMPLICIT_MAP[canonical]:
                    final_matches.append((start, imp))
                    
    # Sort extracted in order of appearance in text
    final_matches.sort(key=lambda x: x[0])
    
    extracted = []
    for _, canonical in final_matches:
        if canonical not in seen:
            extracted.append(canonical)
            seen.add(canonical)
            
    return extracted

