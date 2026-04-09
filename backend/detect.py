from langdetect import detect, LangDetectException
from typing import Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

LANGUAGE_SCRIPT_MAP = {
    "hi": "hin_Deva",
    "mr": "mar_Deva",
    "kn": "kan_Knda",
    "ta": "tam_Taml",
    "te": "tel_Telu",
    "bn": "ben_Beng",
    "gu": "guj_Gujr",
    "pa": "pan_Guru",
    "en": "eng_Latn",
}

SCRIPT_LANGUAGE_MAP = {
    "hin_Deva": "Hindi",
    "mar_Deva": "Marathi",
    "kan_Knda": "Kannada",
    "tam_Taml": "Tamil",
    "tel_Telu": "Telugu",
    "ben_Beng": "Bengali",
    "guj_Gujr": "Gujarati",
    "pan_Guru": "Punjabi",
    "eng_Latn": "English",
}

INDIC_SCRIPTS = ["hi", "mr", "kn", "ta", "te", "bn", "gu", "pa"]


def detect_language(text: str) -> Optional[str]:
    """
    Detect the language of the given text.

    Args:
        text: Text to detect language for

    Returns:
        ISO 639-1 language code or None
    """
    if not text.strip():
        return None

    try:
        lang = detect(text)
        logger.info(f"Detected language: {lang}")
        return lang
    except LangDetectException as e:
        logger.error(f"Language detection error: {e}")
        return None


def detect_script(text: str) -> Optional[str]:
    """
    Detect the script and return IndicTrans2 language code.

    Args:
        text: Text to detect script for

    Returns:
        IndicTrans2 language code (e.g., "hin_Deva") or None
    """
    lang_code = detect_language(text)

    if lang_code is None:
        return None

    script_code = LANGUAGE_SCRIPT_MAP.get(lang_code)

    if script_code:
        logger.info(f"Detected script: {script_code}")

    return script_code


def get_language_name(script_code: str) -> str:
    """
    Get human-readable language name from IndicTrans2 code.

    Args:
        script_code: IndicTrans2 language code

    Returns:
        Human-readable language name
    """
    return SCRIPT_LANGUAGE_MAP.get(script_code, "Unknown")


def is_indic_language(text: str) -> bool:
    """
    Check if the text is in an Indic language.

    Args:
        text: Text to check

    Returns:
        True if Indic language detected
    """
    lang = detect_language(text)
    return lang in INDIC_SCRIPTS if lang else False
