from __future__ import annotations

import math
import re

try:
    from sentence_transformers import SentenceTransformer
    from sklearn.metrics.pairwise import cosine_similarity
except Exception:
    SentenceTransformer = None
    cosine_similarity = None


model = None


def _get_model():
    global model
    if model is None and SentenceTransformer is not None:
        model = SentenceTransformer("all-MiniLM-L6-v2")
    return model


def get_similarity(text1: str, text2: str):
    current_model = _get_model()
    if current_model is not None and cosine_similarity is not None:
        embeddings = current_model.encode([text1, text2])
        similarity = cosine_similarity([embeddings[0]], [embeddings[1]])[0][0]
        return float(similarity)

    tokens1 = set(re.findall(r"\b[a-zA-Z]+\b", text1.lower()))
    tokens2 = set(re.findall(r"\b[a-zA-Z]+\b", text2.lower()))
    if not tokens1 or not tokens2:
        return 0.0

    overlap = len(tokens1 & tokens2)
    union = len(tokens1 | tokens2)
    return overlap / union if union else 0.0


def semantic_match(resume_text: str, jd_text: str):
    score = get_similarity(resume_text, jd_text)

    return {
        "semantic_score": round(max(0.0, min(1.0, score)) * 100, 2)
    }