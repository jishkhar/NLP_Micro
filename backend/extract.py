import fitz
from typing import Optional


def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract text from a PDF file using PyMuPDF.

    Args:
        file_path: Path to the PDF file

    Returns:
        Extracted text as a string
    """
    doc = fitz.open(file_path)
    text_pages = []

    for page_num, page in enumerate(doc):
        text = page.get_text()
        if text.strip():
            text_pages.append(text)

    doc.close()
    return "\n\n".join(text_pages)


def extract_text_from_bytes(pdf_bytes: bytes) -> str:
    """
    Extract text from PDF bytes using PyMuPDF.

    Args:
        pdf_bytes: PDF file as bytes

    Returns:
        Extracted text as a string
    """
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    text_pages = []

    for page in doc:
        text = page.get_text()
        if text.strip():
            text_pages.append(text)

    doc.close()
    return "\n\n".join(text_pages)


def extract_text_from_file(file) -> str:
    """
    Extract text from an uploaded file (FastAPI UploadFile).

    Args:
        file: FastAPI UploadFile object

    Returns:
        Extracted text as a string
    """
    import io

    pdf_bytes = file.read()
    return extract_text_from_bytes(pdf_bytes)
