import pdfplumber
from docx import Document

from pathlib import Path


def _read_text_fallback(file_path: str) -> str:
    try:
        return Path(file_path).read_text(encoding="utf-8", errors="ignore")
    except Exception:
        return ""


def parse_pdf(file_path: str) -> str:
    try:
        import pdfplumber
    except ImportError:
        return _read_text_fallback(file_path)

    text = ""
    with pdfplumber.open(file_path) as pdf:
        for page in pdf.pages:
            text += page.extract_text() or ""
    return text


def parse_docx(file_path: str) -> str:
    try:
        from docx import Document
    except ImportError:
        return _read_text_fallback(file_path)

    doc = Document(file_path)
    return "\n".join([para.text for para in doc.paragraphs])


def parse_resume(file_path: str) -> str:
    if file_path.endswith(".pdf"):
        return parse_pdf(file_path)
    elif file_path.endswith(".docx"):
        return parse_docx(file_path)
    else:
        raise ValueError("Unsupported file format")