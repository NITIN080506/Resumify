from __future__ import annotations

import json

from openai import OpenAI

try:
    from ..config import settings
except ImportError:
    from config import settings


def _get_client() -> OpenAI:
    if not settings.GROQ_API_KEY:
        raise RuntimeError("GROQ_API_KEY is not set")

    return OpenAI(
        api_key=settings.GROQ_API_KEY,
        base_url="https://api.groq.com/openai/v1",
    )


def _clean_items(items: list[str]) -> list[str]:
    cleaned = []
    for item in items:
        normalized = item.strip()
        if not normalized:
          continue
        if normalized.lower() == "key skills from the job description":
            continue
        cleaned.append(normalized)
    return cleaned


def _clean_replacements(replacements: list[dict]) -> list[dict]:
    cleaned: list[dict] = []
    for replacement in replacements:
        if not isinstance(replacement, dict):
            continue

        from_text = str(replacement.get("from", "")).strip()
        to_text = str(replacement.get("to", "")).strip()
        reason = str(replacement.get("reason", "")).strip()

        if not from_text or not to_text:
            continue

        cleaned.append(
            {
                "from": from_text,
                "to": to_text,
                "reason": reason,
            }
        )

    return cleaned


def _build_sections(key_improvements: list[str], skills_to_add: list[str], project_improvements: list[str], formatting_tips: list[str]):
    sections = []

    if key_improvements:
        sections.append({"title": "Key Improvements", "items": _clean_items(key_improvements)})
    if skills_to_add:
        sections.append({"title": "Skills to Add", "items": _clean_items(skills_to_add)})
    if project_improvements:
        sections.append({"title": "Project Improvements", "items": _clean_items(project_improvements)})
    if formatting_tips:
        sections.append({"title": "Formatting Tips", "items": _clean_items(formatting_tips)})

    return {"sections": [section for section in sections if section["items"]]}


def _merge_sections_with_replacements(sections_payload: dict, replacements: list[dict]):
    return {
        "sections": sections_payload.get("sections", []),
        "replacements": _clean_replacements(replacements),
    }


def _build_resume_only_sections():
    sections = _build_sections(
        [
            "Strengthen your summary with measurable impact.",
            "Use more specific verbs and outcomes in your bullet points.",
        ],
        [],
        [
            "Add one project with measurable impact.",
            "Highlight tools, results, and ownership clearly.",
        ],
        [
            "Keep it to one page.",
            "Use clear headings and concise bullet points.",
        ],
    )

    replacements = [
        {
            "from": "Responsible for handling customer issues.",
            "to": "Resolved 30+ customer issues weekly while maintaining a 95% satisfaction rating.",
            "reason": "Adds scope and measurable impact.",
        },
        {
            "from": "Worked on a web app project.",
            "to": "Built a React web app with 3 core modules and improved task completion speed by 20%.",
            "reason": "Makes ownership and outcomes explicit.",
        },
        {
            "from": "Good communication skills.",
            "to": "Presented weekly progress updates to a 6-member team and aligned delivery timelines.",
            "reason": "Replaces generic claims with evidence.",
        },
    ]

    return _merge_sections_with_replacements(sections, replacements)


def _build_role_based_fallback(missing_skills: list[str]):
    sections = _build_sections(
        [
            "Tailor your summary to the role.",
            "Quantify achievements and mirror the job language.",
        ],
        missing_skills,
        [
            "Add one project with measurable impact.",
            "Highlight tools and outcomes that match the role.",
        ],
        [
            "Keep it to one page.",
            "Use clear headings and concise bullet points.",
        ],
    )

    replacements = [
        {
            "from": "Assisted in developing features.",
            "to": "Implemented 4 production features that reduced user drop-off by 12%.",
            "reason": "Shows direct contribution and impact.",
        },
        {
            "from": "Used multiple technologies.",
            "to": "Built services using FastAPI, PostgreSQL, and Docker for a high-traffic internal dashboard.",
            "reason": "Specifies stack and context.",
        },
        {
            "from": "Improved performance of the application.",
            "to": "Optimized API queries and reduced average response time from 420ms to 210ms.",
            "reason": "Uses concrete before/after metrics.",
        },
    ]

    return _merge_sections_with_replacements(sections, replacements)


def _default_replacements(has_job_description: bool) -> list[dict]:
    if has_job_description:
        return [
            {
                "from": "Worked on backend services.",
                "to": "Built and optimized backend services that reduced API latency by 30% for core user workflows.",
                "reason": "Turns a generic statement into a measurable achievement.",
            },
            {
                "from": "Managed project tasks.",
                "to": "Led sprint planning and delivery for 2 releases, shipping 6 high-priority features on time.",
                "reason": "Shows ownership, cadence, and concrete output.",
            },
            {
                "from": "Improved application quality.",
                "to": "Implemented automated tests and reduced production bug reports by 25% over two months.",
                "reason": "Connects quality work to clear results.",
            },
        ]

    return [
        {
            "from": "Responsible for customer support tasks.",
            "to": "Handled 40+ weekly customer support requests while maintaining a 96% satisfaction score.",
            "reason": "Adds scope and measurable impact.",
        },
        {
            "from": "Worked on internal tools.",
            "to": "Developed internal productivity tools that reduced manual reporting time by 35%.",
            "reason": "Makes contribution outcome-focused and quantifiable.",
        },
        {
            "from": "Good communication and teamwork skills.",
            "to": "Coordinated weekly updates across a 5-member cross-functional team to keep milestone delivery on track.",
            "reason": "Replaces soft-skill claims with evidence.",
        },
    ]


def generate_suggestions(resume_text: str, jd_text: str, missing_skills: list):
    has_job_description = bool(jd_text.strip())

    prompt = f"""
You are an ATS resume expert.

Analyze the resume{' against the job description' if has_job_description else ' as a standalone resume'}.

Job Description:
{jd_text}

Resume:
{resume_text}

Missing Skills:
{missing_skills}

Return ONLY valid JSON in this exact shape:
{{
  "sections": [
    {{
            "title": "Key Improvements",
            "items": ["...", "..."]
        }},
        {{
            "title": "Skills to Add",
            "items": ["...", "..."]
        }},
        {{
            "title": "Project Improvements",
            "items": ["...", "..."]
        }},
        {{
            "title": "Formatting Tips",
      "items": ["...", "..."]
    }}
    ],
    "replacements": [
        {{
            "from": "Existing weak line from resume",
            "to": "Improved ATS-friendly line with measurable impact",
            "reason": "Why this replacement improves score"
        }}
  ]
}}

Important rules:
- Only include a section if it has real, specific, actionable items.
- Do not include placeholder text like "key skills from the job description".
- If there is no job description, do not mention tailoring to a role or job description.
- If there are no missing skills, omit "Skills to Add".
- Keep feedback concrete and resume-specific.
- In "replacements", include 3 to 6 high-impact rewrite suggestions.
- Each replacement must be a direct before/after rewrite, not generic advice.

Keep it concise, actionable, and professional.
"""

    if not settings.GROQ_API_KEY:
        if not has_job_description:
            return _build_resume_only_sections()

        return _build_role_based_fallback(missing_skills)

    try:
        client = _get_client()
        response = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a resume optimization expert."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.2
        )

        content = response.choices[0].message.content or ""
        parsed = json.loads(content)
        if isinstance(parsed, dict) and "sections" in parsed:
            sections = []
            for section in parsed.get("sections", []):
                title = section.get("title", "").strip()
                items = _clean_items(section.get("items", [])) if isinstance(section.get("items", []), list) else []
                if title and items:
                    sections.append({"title": title, "items": items})

            replacements = _clean_replacements(parsed.get("replacements", [])) if isinstance(parsed.get("replacements", []), list) else []
            if not replacements:
                replacements = _default_replacements(has_job_description)

            return {
                "sections": sections,
                "replacements": replacements,
            }

        raise ValueError("Unexpected AI response format")
    except Exception:
        if not has_job_description:
            return _build_resume_only_sections()

        return _build_role_based_fallback(missing_skills)