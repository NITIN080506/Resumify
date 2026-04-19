from __future__ import annotations

import json
import re

from openai import OpenAI

try:
    from ..config import settings
except ImportError:
    from config import settings

try:
    from .matcher import semantic_match
except ImportError:
    from matcher import semantic_match

# Simple skill database (we'll improve later)
COMMON_SKILLS = [
    "python", "java", "c++", "javascript", "typescript", "html", "css",
    "react", "next.js", "nextjs", "node", "express", "aws", "docker",
    "kubernetes", "sql", "mongodb", "mysql", "postgresql", "fastapi",
    "django", "rest api", "api", "git", "github", "tailwind", "bootstrap",
    "figma", "ui/ux", "responsive design", "testing", "jest", "cypress",
    "machine learning", "deep learning", "tensorflow", "pandas"
]

SKILL_BLACKLIST = {
    "web development",
    "frontend development",
    "backend development",
    "fullstack development",
    "full stack development",
    "software engineering",
    "software engineer",
    "development",
    "programming",
    "intern",
    "student",
    "candidate",
    "developer",
}

SKILL_ALIASES = {
    "nodejs": "node",
    "node.js": "node",
    "nextjs": "next.js",
    "next js": "next.js",
    "rest apis": "rest api",
    "restful api": "rest api",
    "restful apis": "rest api",
    "github": "github",
    "gitlab": "gitlab",
    "mysql": "mysql",
    "postgres": "postgresql",
    "postgresql": "postgresql",
    "tailwind css": "tailwind",
}

ROLE_SKILL_HINTS = {
    "web developer": [
        "html",
        "css",
        "javascript",
        "typescript",
        "react",
        "node",
        "express",
        "rest api",
        "git",
        "responsive design",
    ],
    "frontend developer": [
        "html",
        "css",
        "javascript",
        "typescript",
        "react",
        "next.js",
        "tailwind",
        "figma",
        "responsive design",
    ],
    "backend developer": [
        "python",
        "node",
        "express",
        "fastapi",
        "django",
        "sql",
        "postgresql",
        "mongodb",
        "rest api",
    ],
    "full stack developer": [
        "html",
        "css",
        "javascript",
        "typescript",
        "react",
        "node",
        "express",
        "sql",
        "rest api",
        "git",
    ],
    "software engineer": [
        "javascript",
        "typescript",
        "python",
        "sql",
        "git",
        "testing",
    ],
    "devops": [
        "aws",
        "docker",
        "kubernetes",
        "linux",
        "git",
        "ci/cd",
    ],
}

SECTION_KEYWORDS = {
    "summary": ["summary", "profile", "objective"],
    "experience": ["experience", "work experience", "employment", "professional experience"],
    "skills": ["skills", "technical skills", "core skills"],
    "projects": ["projects", "project experience", "selected projects"],
    "education": ["education", "academic background"],
}

ACTION_VERBS = [
    "built",
    "developed",
    "created",
    "designed",
    "implemented",
    "led",
    "improved",
    "optimized",
    "launched",
    "managed",
    "delivered",
    "shipped",
    "reduced",
    "increased",
    "automated",
]


def _get_client() -> OpenAI:
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set")

    return OpenAI(
        api_key=settings.GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )


def _normalize_skill(skill: str) -> str:
    normalized = skill.strip().lower()
    normalized = normalized.replace("javascript framework", "javascript")
    normalized = SKILL_ALIASES.get(normalized, normalized)
    return normalized


def _merge_unique(skills: list[str]) -> list[str]:
    seen = set()
    ordered = []
    for skill in skills:
        normalized = _normalize_skill(skill)
        if normalized and normalized not in seen:
            seen.add(normalized)
            ordered.append(normalized)
    return ordered


def _filter_technical_skills(skills: list[str]) -> list[str]:
    filtered = []
    for skill in skills:
        normalized = _normalize_skill(skill)
        if not normalized or normalized in SKILL_BLACKLIST:
            continue
        if len(normalized) < 2:
            continue
        filtered.append(normalized)
    return _merge_unique(filtered)


def _clamp_score(value: float) -> float:
    return max(0.0, min(100.0, value))


def _word_count(text: str) -> int:
    return len(re.findall(r"\b\w+\b", text))


def _score_sections(text: str) -> float:
    lower_text = text.lower()
    hits = 0
    for variants in SECTION_KEYWORDS.values():
        if any(variant in lower_text for variant in variants):
            hits += 1
    return (hits / len(SECTION_KEYWORDS)) * 100 if SECTION_KEYWORDS else 0.0


def _score_impact(text: str) -> float:
    lower_text = text.lower()
    metrics = len(re.findall(r"\b\d+(?:\.\d+)?%?\b|\$\d+(?:,\d{3})*(?:\.\d+)?|\b\d+x\b", lower_text))
    verbs = sum(1 for verb in ACTION_VERBS if re.search(r"\b" + re.escape(verb) + r"\b", lower_text))
    metric_score = min(100.0, metrics * 18.0)
    verb_score = min(100.0, verbs * 10.0)
    return _clamp_score((0.55 * metric_score) + (0.45 * verb_score))


def _score_formatting(text: str) -> float:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    bullets = sum(1 for line in lines if line.startswith(('-', '•', '*')))
    section_score = _score_sections(text)
    bullet_score = min(100.0, bullets * 12.0)
    line_score = 100.0 if len(lines) >= 8 else max(35.0, len(lines) * 6.0)
    return _clamp_score((0.4 * section_score) + (0.35 * bullet_score) + (0.25 * line_score))


def _score_readability(text: str) -> float:
    sentences = [segment.strip() for segment in re.split(r"[.!?]+", text) if segment.strip()]
    if not sentences:
        return 50.0

    avg_sentence_length = sum(_word_count(sentence) for sentence in sentences) / len(sentences)
    if avg_sentence_length <= 14:
        return 90.0
    if avg_sentence_length <= 20:
        return 78.0
    if avg_sentence_length <= 28:
        return 62.0
    return 48.0


def _score_skill_density(skills: list[str]) -> float:
    return _clamp_score(18.0 + (len(skills) * 8.5))


def extract_skills(text: str):
    text = text.lower()
    found_skills = []

    for skill in COMMON_SKILLS:
        if re.search(r"\b" + re.escape(skill) + r"\b", text):
            found_skills.append(skill)

    return list(set(found_skills))


def extract_keywords(text: str):
    words = re.findall(r"\b[a-zA-Z]+\b", text.lower())
    return set(words)


def infer_role_skills(text: str):
    normalized_text = text.lower()
    inferred_skills = []

    for role, skills in ROLE_SKILL_HINTS.items():
        if role in normalized_text:
            inferred_skills.extend(skills)

    return list(dict.fromkeys(inferred_skills))


def extract_skills_from_jd_ai(text: str):
    if not settings.GROQ_API_KEY:
        return []

    prompt = f"""
Extract the core technical and role-specific skills from the job description below.

Return ONLY valid JSON in this exact shape:
{{
  "skills": ["skill 1", "skill 2", "skill 3"]
}}

Rules:
- Return 5 to 12 skills when possible.
- Include inferred technical skills when the role clearly implies them.
- Only return concrete technical skills, tools, frameworks, libraries, languages, or platforms.
- Do not return job titles, role names, seniority words, or broad phrases like "web development" or "frontend development".
- Use short lowercase skill names.
- Do not include explanations, bullets, markdown, or extra keys.

Job Description:
{text}
"""

    try:
        client = _get_client()
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You extract skills from job descriptions and return only valid JSON."},
                {"role": "user", "content": prompt},
            ],
            temperature=0,
        )

        content = (response.choices[0].message.content or "").strip()
        if content.startswith("```"):
            content = content.strip("`")
            if content.lower().startswith("json"):
                content = content[4:].strip()

        parsed = json.loads(content)
        skills = parsed.get("skills", []) if isinstance(parsed, dict) else []

        if isinstance(skills, list):
            return _filter_technical_skills([skill for skill in skills if isinstance(skill, str)])

    except Exception:
        return []

    return []


def calculate_score(resume_text: str, jd_text: str):
    resume_skills = extract_skills(resume_text)

    if not jd_text.strip():
        content_score = _score_sections(resume_text)
        impact_score = _score_impact(resume_text)
        formatting_score = _score_formatting(resume_text)
        readability_score = _score_readability(resume_text)
        skills_score = _score_skill_density(resume_skills)
        final_score = (
            (0.25 * content_score)
            + (0.25 * impact_score)
            + (0.20 * formatting_score)
            + (0.15 * readability_score)
            + (0.15 * skills_score)
        )

        return {
            "score": round(final_score, 2),
            "skill_match": round(skills_score, 2),
            "semantic_score": round(readability_score, 2),
            "matched_skills": resume_skills,
            "missing_skills": [],
            "factor_scores": {
                "content": round(content_score, 2),
                "skills": round(skills_score, 2),
                "impact": round(impact_score, 2),
                "formatting": round(formatting_score, 2),
                "readability": round(readability_score, 2),
                "relevance": round(readability_score, 2),
            },
        }

    jd_skills = extract_skills(jd_text)

    ai_jd_skills = extract_skills_from_jd_ai(jd_text)
    if ai_jd_skills:
        jd_skills = _merge_unique(jd_skills + ai_jd_skills)

    if not jd_skills:
        jd_skills = infer_role_skills(jd_text)
    else:
        inferred_skills = infer_role_skills(jd_text)
        jd_skills = _merge_unique(jd_skills + inferred_skills)

    jd_skills = _filter_technical_skills(jd_skills)

    matched = list(set(resume_skills) & set(jd_skills))
    missing = list(set(jd_skills) - set(resume_skills))

    skill_score = (len(matched) / len(jd_skills)) * 100 if jd_skills else 0

    # Semantic score
    semantic = semantic_match(resume_text, jd_text)["semantic_score"]

    content_score = _score_sections(resume_text)
    impact_score = _score_impact(resume_text)
    formatting_score = _score_formatting(resume_text)
    readability_score = _score_readability(resume_text)

    # Final ATS score (UPDATED)
    final_score = (
        (0.28 * skill_score)
        + (0.20 * semantic)
        + (0.18 * content_score)
        + (0.14 * impact_score)
        + (0.10 * formatting_score)
        + (0.10 * readability_score)
    )

    return {
        "score": round(final_score, 2),
        "skill_match": round(skill_score, 2),
        "semantic_score": semantic,
        "matched_skills": matched,
        "missing_skills": missing,
        "factor_scores": {
            "content": round(content_score, 2),
            "skills": round(skill_score, 2),
            "impact": round(impact_score, 2),
            "formatting": round(formatting_score, 2),
            "readability": round(readability_score, 2),
            "relevance": round(semantic, 2),
        },
    }
