from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import tempfile
import os
import logging
from contextlib import asynccontextmanager

from extract import extract_text_from_file, extract_text_from_bytes
from translate import translate_long_text, get_supported_languages, translate_single
from simplify import simplify_text, is_gemini_configured
from detect import detect_script, detect_language
from huggingface_hub import login

login(token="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")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Legal Aid Translation System")
    logger.info("IndicTrans2 model will be loaded on first request")
    yield
    logger.info("Shutting down application")


app = FastAPI(
    title="Legal Aid Translation System",
    description="Translate legal documents from regional Indian languages to English with optional simplification",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class TranslateRequest(BaseModel):
    text: str
    src_lang: str = "hin_Deva"
    tgt_lang: str = "eng_Latn"


class TranslateResponse(BaseModel):
    translated_text: str
    detected_lang: Optional[str] = None
    src_lang: str
    tgt_lang: str


class SimplifyRequest(BaseModel):
    text: str
    use_bullets: bool = False


class SimplifyResponse(BaseModel):
    simplified_text: str


class LanguageInfo(BaseModel):
    code: str
    name: str


@app.get("/")
async def root():
    return {
        "name": "Legal Aid Translation System",
        "version": "1.0.0",
        "description": "Regional language to English translation with optional simplification",
    }


@app.get("/languages")
async def get_languages():
    languages = get_supported_languages()
    return [{"code": code, "name": name} for name, code in languages.items()]


@app.get("/health")
async def health_check():
    return {"status": "healthy", "gemini_configured": is_gemini_configured()}


@app.post("/translate", response_model=TranslateResponse)
async def translate_endpoint(
    text: Optional[str] = Form(None),
    file: UploadFile = File(None),
    src_lang: str = Form("hin_Deva"),
    tgt_lang: str = Form("eng_Latn"),
):
    input_text = ""

    if file:
        if file.content_type != "application/pdf":
            raise HTTPException(status_code=400, detail="Only PDF files are supported")

        try:
            pdf_bytes = await file.read()
            input_text = extract_text_from_bytes(pdf_bytes)
        except Exception as e:
            raise HTTPException(
                status_code=400, detail=f"Failed to extract text from PDF: {str(e)}"
            )

    if text:
        input_text = text

    if not input_text.strip():
        raise HTTPException(status_code=400, detail="No text provided")

    try:
        detected = detect_script(input_text)
        if detected and src_lang == "auto":
            src_lang = detected

        translated = translate_long_text(input_text, src_lang, tgt_lang)

        return TranslateResponse(
            translated_text=translated,
            detected_lang=detected,
            src_lang=src_lang,
            tgt_lang=tgt_lang,
        )

    except Exception as e:
        logger.error(f"Translation error: {e}")
        raise HTTPException(status_code=500, detail=f"Translation failed: {str(e)}")


@app.post("/simplify", response_model=SimplifyResponse)
async def simplify_endpoint(text: str = Form(...), use_bullets: bool = Form(False)):
    if not is_gemini_configured():
        raise HTTPException(
            status_code=503,
            detail="Gemini API not configured. Please set GEMINI_API_KEY in .env file",
        )

    try:
        if use_bullets:
            from simplify import simplify_to_bullets

            simplified = simplify_to_bullets(text)
        else:
            simplified = simplify_text(text)

        return SimplifyResponse(simplified_text=simplified)

    except Exception as e:
        logger.error(f"Simplification error: {e}")
        raise HTTPException(status_code=500, detail=f"Simplification failed: {str(e)}")


@app.post("/detect")
async def detect_endpoint(text: str = Form(...)):
    try:
        lang_code = detect_language(text)
        script_code = detect_script(text)

        return {"language_code": lang_code, "script_code": script_code}

    except Exception as e:
        logger.error(f"Detection error: {e}")
        raise HTTPException(status_code=500, detail=f"Detection failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
