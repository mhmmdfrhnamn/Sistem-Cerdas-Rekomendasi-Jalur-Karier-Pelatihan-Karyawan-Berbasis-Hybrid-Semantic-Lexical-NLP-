import re
import io
from typing import Dict, Any, Tuple

class PDFParser:
    """
    Ekstraksi teks presisi tinggi dari dokumen resume PDF
    dilengkapi dengan filter privasi otomatis (PII Redaction)
    dan deteksi scanned/empty document.
    """

    EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
    PHONE_PATTERN = re.compile(r'(\+62|62|08)[0-9\s\-\.]{8,14}')
    NIK_PATTERN = re.compile(r'\b[0-9]{16}\b')
    URL_PATTERN = re.compile(r'https?://[^\s]+')

    @classmethod
    def redact_pii(cls, text: str) -> Tuple[str, Dict[str, int]]:
        """
        Menyensor informasi pribadi yang sensitif (Email, Nomor HP, NIK).
        Mengembalikan teks tersensor beserta statistik data yang disensor.
        """
        stats = {
            "emails_redacted": len(cls.EMAIL_PATTERN.findall(text)),
            "phones_redacted": len(cls.PHONE_PATTERN.findall(text)),
            "nik_redacted": len(cls.NIK_PATTERN.findall(text)),
        }

        clean_text = cls.EMAIL_PATTERN.sub("[REDACTED_EMAIL]", text)
        clean_text = cls.PHONE_PATTERN.sub("[REDACTED_PHONE]", clean_text)
        clean_text = cls.NIK_PATTERN.sub("[REDACTED_NIK]", clean_text)
        return clean_text, stats

    @classmethod
    def extract_text_from_bytes(cls, pdf_bytes: bytes) -> Dict[str, Any]:
        """
        Mengekstrak teks mentah dari file byte PDF.
        Mencoba pdfplumber terlebih dahulu; jika tidak tersedia atau gagal, menggunakan pypdf.
        """
        extracted_pages = []
        raw_text = ""
        engine_used = "none"

        # 1. Coba pdfplumber via dynamic import
        try:
            import importlib
            pdfplumber = importlib.import_module("pdfplumber")
            with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                for idx, page in enumerate(pdf.pages):
                    page_text = page.extract_text() or ""
                    extracted_pages.append({"page": idx + 1, "text": page_text})
                    raw_text += page_text + "\n"
            engine_used = "pdfplumber"
        except Exception:
            # 2. Fallback ke pypdf via dynamic import
            try:
                import importlib
                pypdf = importlib.import_module("pypdf")
                reader = pypdf.PdfReader(io.BytesIO(pdf_bytes))
                for idx, page in enumerate(reader.pages):
                    page_text = page.extract_text() or ""
                    extracted_pages.append({"page": idx + 1, "text": page_text})
                    raw_text += page_text + "\n"
                engine_used = "pypdf"
            except Exception as e:
                return {
                    "success": False,
                    "error": f"Gagal mengekstrak berkas PDF: {str(e)}",
                    "raw_text": "",
                    "clean_text": "",
                    "page_count": 0,
                    "is_scanned": True,
                    "engine": "none"
                }

        # Validasi Scanned PDF (teks kurang dari 50 karakter)
        stripped = raw_text.strip()
        is_scanned = len(stripped) < 50

        if is_scanned:
            return {
                "success": False,
                "error": "Teks pada PDF tidak terbaca. Kemungkinan berkas adalah hasil scan gambar tanpa lapisan teks (OCR).",
                "raw_text": raw_text,
                "clean_text": "",
                "page_count": len(extracted_pages),
                "is_scanned": True,
                "engine": engine_used
            }

        # Lakukan redaksi PII
        clean_text, pii_stats = cls.redact_pii(raw_text)

        return {
            "success": True,
            "error": None,
            "raw_text": raw_text,
            "clean_text": clean_text,
            "page_count": len(extracted_pages),
            "is_scanned": False,
            "pii_stats": pii_stats,
            "engine": engine_used
        }
