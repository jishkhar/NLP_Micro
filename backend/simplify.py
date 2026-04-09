import os
import google.generativeai as genai
from typing import Optional
import logging
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

GEMINI_MODEL = "gemini-3-flash-preview"

_configured = False


def configure_gemini():
    """Configure Gemini API with the API key from environment."""
    global _configured

    if _configured:
        return

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key or api_key == "your_gemini_api_key_here":
        raise ValueError(
            "GEMINI_API_KEY not set. Please set it in .env file or environment variable."
        )

    genai.configure(api_key=api_key)
    _configured = True
    logger.info("Gemini API configured successfully")


def simplify_text(text: str, prompt_template: Optional[str] = None) -> str:
    """
    Simplify legal text into plain language using Gemini API.

    Args:
        text: Translated legal document text
        prompt_template: Optional custom prompt template

    Returns:
        Simplified text
    """
    configure_gemini()

    if not text.strip():
        return ""

    if prompt_template is None:
        prompt = """You are a legal simplified assistant. Your task is to rewrite 
legal documents in simple, plain language that anyone can understand.

Guidelines:
- Use short, simple sentences
- Avoid all legal jargon
- Explain legal terms in plain words
- Use bullet points when possible
- Keep the meaning intact

Legal Document:
""" + text + """

Plain Language Summary:"""
    else:
        prompt = prompt_template + "\n" + text

    try:
        model = genai.GenerativeModel(GEMINI_MODEL)
        response = model.generate_content(prompt)

        simplified = response.text
        logger.info("Text simplification completed")
        return simplified

    except Exception as e:
        logger.error(f"Error simplifying text: {e}")
        raise


def simplify_to_bullets(text: str) -> str:
    """
    Simplify and format as bullet points.

    Args:
        text: Translated legal document text

    Returns:
        Bullet-point formatted simplified text
    """
    prompt = f"""Rewrite the following legal document in simple, plain language.
Format the output as bullet points. Each bullet point should cover one key point.

Legal Document:
{text}

Plain Language Summary (Bullet Points):"""

    return simplify_text(text, prompt)


def is_gemini_configured() -> bool:
    """Check if Gemini API is configured."""
    api_key = os.getenv("GEMINI_API_KEY")
    return api_key is not None and api_key != "your_gemini_api_key_here"
