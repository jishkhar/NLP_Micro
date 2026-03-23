# Legal Aid Translation System
### Regional Language ↔ English | NLP Micro-Project

---

## Project Overview

A pipeline-based NLP system that takes legal documents or notices written in regional Indian languages (Hindi, Marathi, Kannada, etc.) as input — either as raw text or uploaded PDF — and translates them into English (or another regional language). An optional simplification layer then rewrites the translated output in plain language for non-legal, low-literacy users.

**Target Users:** Migrant workers, low-literacy communities, first-generation legal aid seekers.

**Scope (Micro-project):** Regional language → English translation with optional plain-language simplification. Regional ↔ Regional can be listed as future work.

---

## System Architecture

```
┌─────────────────────────────────────────────────────┐
│                     INPUT LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │  Text Input  │  │  PDF Upload  │  │  Language │  │
│  │  (raw paste) │  │  (.pdf file) │  │  Selector │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────┬───────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────┐
│                  PREPROCESSING LAYER                 │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ PDF Text     │  │ Text Cleaning│  │  Script / │  │
│  │ Extraction   │  │ & Encoding   │  │  Language │  │
│  │ PyMuPDF      │  │ Fix          │  │  Detect   │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────┬───────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────┐
│                  TRANSLATION LAYER                   │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ IndicTrans2  │  │ Chunk +      │  │ HuggingFace│ │
│  │ (AI4Bharat) │  │ Reassemble   │  │ Inference │  │
│  │ 22 languages │  │ Long docs    │  │ API       │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────┬───────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────┐
│             SIMPLIFICATION LAYER (Optional)          │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │ LLM API      │  │  Prompt      │  │  Summary  │  │
│  │ Gemini Flash │  │  Engineering │  │  Output   │  │
│  │ (free tier)  │  │  Plain lang  │  │  Bullets  │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────┬───────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────┐
│                    OUTPUT LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │
│  │  Translated  │  │  Simplified  │  │ Download/ │  │
│  │  Full Text   │  │  Summary     │  │ Copy      │  │
│  └──────────────┘  └──────────────┘  └───────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Backend

| Component | Tool / Library | Purpose |
|---|---|---|
| Web framework | `FastAPI` | REST API, async request handling |
| PDF extraction | `PyMuPDF` (fitz) or `pdfplumber` | Extract text from uploaded PDFs |
| Language detection | `langdetect` or `fastText` | Auto-detect source language/script |
| Translation model | `IndicTrans2` (AI4Bharat) | Core NLP — 22 Indic languages + English |
| Model loading | `transformers` (HuggingFace) | Load and run IndicTrans2 |
| Tokenization | `sentencepiece` | Required by IndicTrans2 |
| Simplification | `google-generativeai` (Gemini) | Plain-language rewriting via LLM API |
| Environment | `python-dotenv` | Manage API keys |

### Frontend

| Component | Tool | Purpose |
|---|---|---|
| UI (simple) | `Streamlit` | Rapid prototyping, file upload, dropdowns |
| UI (full) | `React + TypeScript + Axios` | Production-grade frontend (optional) |

### NLP / ML

| Model | Source | Notes |
|---|---|---|
| IndicTrans2 | `ai4bharat/indictrans2-indic-en-1B` (HuggingFace) | Best for Indic → English |
| IndicTrans2 (en→indic) | `ai4bharat/indictrans2-en-indic-1B` | For reverse direction |
| Gemini 1.5 Flash | Google AI Studio (free tier) | Simplification layer |

---

## NLP Techniques Used

These are the key techniques to understand and explain in your course report:

### 1. Sequence-to-Sequence (Seq2Seq) with Attention
The transformer architecture at the core of IndicTrans2. The encoder reads the source language, the decoder generates the target language token-by-token, and the attention mechanism lets the decoder focus on relevant source tokens at each step.

### 2. Subword Tokenization (SentencePiece / BPE)
Indian languages are morphologically rich — one word can have many inflected forms. Subword tokenization (Byte Pair Encoding or Unigram model via SentencePiece) handles this by splitting words into smaller meaningful units, enabling the model to generalize across unseen word forms.

### 3. Transfer Learning with Multilingual Pre-trained Models
IndicTrans2 is pre-trained on massive parallel corpora across 22 languages. You're applying it zero-shot or fine-tuned — the key NLP concept here is that representations learned on high-resource language pairs transfer to lower-resource ones.

### 4. Text Chunking with Overlap
Legal documents exceed the model's max token limit (~512 tokens). The strategy is:
- Split the document into overlapping chunks (e.g., 512 tokens with 50-token overlap)
- Translate each chunk independently
- Reassemble and de-duplicate the overlapping regions

This preserves coherence at chunk boundaries.

### 5. Zero-Shot Prompting for Text Simplification
The simplification layer uses prompt engineering on a general-purpose LLM. No fine-tuning needed — the model generalizes from the instruction. This is a zero-shot NLP technique.

---

## Project Structure

```
legal-aid-translator/
│
├── backend/
│   ├── main.py               # FastAPI app, routes
│   ├── translate.py          # IndicTrans2 wrapper, chunking logic
│   ├── extract.py            # PDF text extraction
│   ├── detect.py             # Language detection
│   ├── simplify.py           # Gemini API call for simplification
│   └── requirements.txt
│
├── frontend/
│   └── app.py                # Streamlit UI  (or React if preferred)
│
├── models/
│   └── (downloaded model weights go here)
│
├── samples/
│   └── sample_notice_hindi.pdf    # Demo document for testing
│
├── .env                      # API keys (never commit this)
└── README.md
```

---

## Step-by-Step Build Plan

### Step 1 — Get IndicTrans2 Working (Core NLP)

Install dependencies:
```bash
pip install transformers sentencepiece torch
```

Basic translation test:
```python
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

model_name = "ai4bharat/indictrans2-indic-en-1B"
tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=True)
model = AutoModelForSeq2SeqLM.from_pretrained(model_name, trust_remote_code=True)

def translate(text: str, src_lang: str = "hin_Deva", tgt_lang: str = "eng_Latn") -> str:
    inputs = tokenizer(text, return_tensors="pt", src_lang=src_lang)
    outputs = model.generate(**inputs, forced_bos_token_id=tokenizer.lang_code_to_id[tgt_lang])
    return tokenizer.batch_decode(outputs, skip_special_tokens=True)[0]

print(translate("यह एक कानूनी नोटिस है।"))
```

### Step 2 — PDF Text Extraction

```python
import fitz  # PyMuPDF

def extract_text_from_pdf(file_path: str) -> str:
    doc = fitz.open(file_path)
    return "\n".join(page.get_text() for page in doc)
```

### Step 3 — Text Chunking for Long Documents

```python
def chunk_text(text: str, max_tokens: int = 400, overlap: int = 50) -> list[str]:
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + max_tokens, len(words))
        chunks.append(" ".join(words[start:end]))
        start += max_tokens - overlap
    return chunks

def translate_long_text(text: str) -> str:
    chunks = chunk_text(text)
    return " ".join(translate(chunk) for chunk in chunks)
```

### Step 4 — Simplification via Gemini API

```python
import google.generativeai as genai
import os

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-1.5-flash")

def simplify_text(translated_text: str) -> str:
    prompt = f"""
    The following is a translated legal document. Rewrite it in simple, plain language
    that a person with no legal background can understand. Use short sentences.
    Avoid all legal jargon. Format the output as bullet points.

    Document:
    {translated_text}
    """
    response = model.generate_content(prompt)
    return response.text
```

### Step 5 — FastAPI Endpoints

```python
from fastapi import FastAPI, UploadFile, File, Form
from translate import translate_long_text
from extract import extract_text_from_pdf
from simplify import simplify_text
import tempfile

app = FastAPI()

@app.post("/translate")
async def translate_endpoint(
    text: str = Form(None),
    file: UploadFile = File(None),
    src_lang: str = Form("hin_Deva"),
    tgt_lang: str = Form("eng_Latn")
):
    if file:
        with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tmp:
            tmp.write(await file.read())
            text = extract_text_from_pdf(tmp.name)

    translated = translate_long_text(text, src_lang, tgt_lang)
    return {"translated": translated}

@app.post("/simplify")
async def simplify_endpoint(text: str = Form(...)):
    simplified = simplify_text(text)
    return {"simplified": simplified}
```

### Step 6 — Streamlit Frontend

```python
import streamlit as st
import requests

st.title("Legal Aid Translation System")
st.caption("Translate legal documents from regional Indian languages")

lang_options = {
    "Hindi": "hin_Deva",
    "Marathi": "mar_Deva",
    "Kannada": "kan_Knda",
    "Tamil": "tam_Taml",
    "Telugu": "tel_Telu",
    "Bengali": "ben_Beng"
}

src_lang = st.selectbox("Source language", list(lang_options.keys()))
input_mode = st.radio("Input mode", ["Paste text", "Upload PDF"])

text_input = None
if input_mode == "Paste text":
    text_input = st.text_area("Paste legal text here", height=200)
else:
    uploaded = st.file_uploader("Upload PDF", type=["pdf"])

simplify = st.checkbox("Generate plain-language summary")

if st.button("Translate"):
    with st.spinner("Translating..."):
        if input_mode == "Paste text":
            res = requests.post("http://localhost:8000/translate",
                                data={"text": text_input, "src_lang": lang_options[src_lang]})
        else:
            res = requests.post("http://localhost:8000/translate",
                                files={"file": uploaded},
                                data={"src_lang": lang_options[src_lang]})

        result = res.json()["translated"]
        st.subheader("Translated Document")
        st.write(result)

        if simplify:
            simp_res = requests.post("http://localhost:8000/simplify", data={"text": result})
            st.subheader("Plain Language Summary")
            st.write(simp_res.json()["simplified"])
```

---

## Language Codes (IndicTrans2)

| Language | Script | Code |
|---|---|---|
| Hindi | Devanagari | `hin_Deva` |
| Marathi | Devanagari | `mar_Deva` |
| Kannada | Kannada | `kan_Knda` |
| Tamil | Tamil | `tam_Taml` |
| Telugu | Telugu | `tel_Telu` |
| Bengali | Bengali | `ben_Beng` |
| Gujarati | Gujarati | `guj_Gujr` |
| Punjabi | Gurmukhi | `pan_Guru` |
| English | Latin | `eng_Latn` |

---

## Evaluation Metrics

| Metric | What it measures | How to compute |
|---|---|---|
| **BLEU score** | N-gram overlap between output and reference translation | `nltk.translate.bleu_score` |
| **chrF** | Character n-gram F-score, better for morphologically rich languages | `sacrebleu` library |
| **Readability (Flesch-Kincaid)** | How easy the simplified output is to read | `textstat` library |
| **Human evaluation** | Fluency + adequacy rated by a bilingual person | Manual 1–5 scale rubric |

For a demo, run 3–5 sample legal documents through the pipeline and report BLEU + a qualitative side-by-side comparison.

---

## Sample Test Documents

Use these document types to test the system end-to-end:

- **Rent agreement** (Hindi) — widely available as templates online
- **Government notice / FIR copy** (Marathi or Kannada) — search on state government portals
- **Labour contract** (Hindi/Tamil) — Ministry of Labour sample templates
- **Court summons** — Indian Kanoon has public domain documents

---

## requirements.txt

```
fastapi
uvicorn
transformers
sentencepiece
torch
PyMuPDF
pdfplumber
langdetect
google-generativeai
python-dotenv
streamlit
requests
sacrebleu
textstat
nltk
```

---

## Future Work

- Regional → Regional translation (e.g., Hindi → Kannada) via English as pivot
- Fine-tuning IndicTrans2 on a legal domain corpus for higher accuracy
- OCR support for scanned/image PDFs (Tesseract + indic-ocr)
- Mobile-friendly web interface
- Audio output (TTS) for completely non-literate users
- Named Entity Recognition (NER) to highlight key legal entities (dates, amounts, parties)

---

## References

- AI4Bharat IndicTrans2: https://huggingface.co/ai4bharat/indictrans2-indic-en-1B
- IndicTrans2 Paper: Gala et al., 2023 — *IndicTrans2: Towards High-Quality and Accessible Machine Translation Translations for All 22 Scheduled Indian Languages*
- Google Gemini API: https://ai.google.dev/
- PyMuPDF Docs: https://pymupdf.readthedocs.io/
- sacrebleu: https://github.com/mjpost/sacrebleu
