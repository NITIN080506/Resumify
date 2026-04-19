from fastapi import APIRouter, UploadFile, File, Body
import shutil
import os

try:
    from ..services.parser import parse_resume
    from ..services.scorer import calculate_score
    from ..services.suggester import generate_suggestions
except ImportError:
    from services.parser import parse_resume
    from services.scorer import calculate_score
    from services.suggester import generate_suggestions

router = APIRouter()

# Folder to store uploaded resumes
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ✅ Upload Resume API
@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    file_path = os.path.join(UPLOAD_DIR, file.filename)

    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Extract text
    extracted_text = parse_resume(file_path)

    return {
        "filename": file.filename,
        "text_preview": extracted_text[:1000],  # preview
        "full_text": extracted_text             # full text for frontend
    }


# ✅ Analyze Resume API (CORE LOGIC)
@router.post("/analyze")
async def analyze_resume(data: dict = Body(...)):
    resume_text = data.get("resume_text", "")
    jd_text = data.get("job_description", "")

    # Step 1: Calculate score
    result = calculate_score(resume_text, jd_text)

    # Step 2: Generate AI suggestions (Groq)
    try:
        suggestions = generate_suggestions(
            resume_text,
            jd_text,
            result.get("missing_skills", [])
        )
    except Exception as e:
        suggestions = f"Error generating suggestions: {str(e)}"

    # Step 3: Attach suggestions
    result["suggestions"] = suggestions

    return result