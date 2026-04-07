from sarvamai import SarvamAI
from typing import Optional, List
import logging
import os
from dotenv import load_dotenv

load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Sarvam AI Configuration
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY")

SUPPORTED_LANGUAGES = {
    "Hindi": "hi-IN",
    "Tamil": "ta-IN",
    "Telugu": "te-IN",
    "Kannada": "kn-IN",
    "Marathi": "mr-IN",
    "Bengali": "bn-IN",
    "Gujarati": "gu-IN",
    "Punjabi": "pa-IN",
    "English": "en-IN",
}

# Map from IndicTrans codes to Sarvam AI language codes
LANGUAGE_MAP = {
    "hin_Deva": "hi-IN",
    "tam_Taml": "ta-IN",
    "tel_Telu": "te-IN",
    "kan_Knda": "kn-IN",
    "mar_Deva": "mr-IN",
    "ben_Beng": "bn-IN",
    "guj_Gujr": "gu-IN",
    "pan_Guru": "pa-IN",
    "eng_Latn": "en-IN",
}

_client = None


def _get_client():
    """Get or create Sarvam AI client."""
    global _client

    if _client is None:
        if not SARVAM_API_KEY or SARVAM_API_KEY == "your_sarvam_api_key_here":
            raise ValueError(
                "SARVAM_API_KEY not set. Please set it in .env file or environment variable."
            )

        logger.info("Initializing Sarvam AI client...")
        _client = SarvamAI(api_subscription_key=SARVAM_API_KEY)

    return _client


def _convert_lang_code(lang_code: str) -> str:
    """Convert IndicTrans language code to Sarvam AI code."""
    return LANGUAGE_MAP.get(lang_code, lang_code)


def translate_single(
    text: str, src_lang: str = "hin_Deva", tgt_lang: str = "eng_Latn"
) -> str:
    """Translate a single text using Sarvam AI SDK."""
    client = _get_client()

    if not text.strip():
        return ""

    # Convert language codes
    src_lang_code = _convert_lang_code(src_lang)
    tgt_lang_code = _convert_lang_code(tgt_lang)

    try:
        logger.info(f"Translating from {src_lang_code} to {tgt_lang_code}")

        response = client.text.translate(
            input=text,
            source_language_code=src_lang_code,
            target_language_code=tgt_lang_code,
            speaker_gender="Male",
            mode="formal",
            model="mayura:v1",
        )

        # Extract translated text from Pydantic model
        translated_text = response.translated_text

        logger.info("Translation completed")
        return translated_text

    except Exception as e:
        logger.error(f"Translation API error: {e}")
        raise


def translate_long_text(
    text: str,
    src_lang: str = "hin_Deva",
    tgt_lang: str = "eng_Latn",
    batch_size: int = 4,
) -> str:
    """Translate long text by splitting into sentences and batching."""
    client = _get_client()

    # Split into sentences
    sentences = [s.strip() for s in text.replace("।", ".").split(".") if s.strip()]

    if not sentences:
        return ""

    logger.info(f"Translating {len(sentences)} sentences")
    translations = []

    for i in range(0, len(sentences), batch_size):
        batch = sentences[i : i + batch_size]

        try:
            # Join batch sentences and translate as one
            batch_text = " ".join(batch)
            logger.info(f"Translating batch: {batch_text}")

            translated = translate_single(batch_text, src_lang, tgt_lang)
            logger.info(f"Got translation: {translated}")

            if translated:
                translations.append(translated)

            logger.info(f"Translated batch {i // batch_size + 1}")

        except Exception as e:
            logger.error(f"Error translating batch: {e}")
            translations.extend(batch)

    result = " ".join(translations)
    logger.info(f"Final result: {result}")
    return result


def get_supported_languages() -> dict:
    """Return supported languages with IndicTrans codes."""
    # Return both Sarvam AI codes and IndicTrans codes
    return {
        "Hindi": "hin_Deva",
        "Tamil": "tam_Taml",
        "Telugu": "tel_Telu",
        "Kannada": "kan_Knda",
        "Marathi": "mar_Deva",
        "Bengali": "ben_Beng",
        "Gujarati": "guj_Gujr",
        "Punjabi": "pan_Guru",
        "English": "eng_Latn",
    }
