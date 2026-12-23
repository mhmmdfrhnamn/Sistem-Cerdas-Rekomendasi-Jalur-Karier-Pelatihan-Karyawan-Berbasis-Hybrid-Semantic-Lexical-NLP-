import re
import io
import zipfile
import xml.etree.ElementTree as ET
from typing import Dict, Any, Tuple

class PDFParser:
    """
    Ekstraksi teks presisi tinggi dari dokumen resume PDF & Word (.docx)
    dilengkapi dengan filter privasi otomatis (PII Redaction),
    deteksi scanned/empty document, serta ringkasan pengalaman kerja.
    """

    EMAIL_PATTERN = re.compile(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b')
    PHONE_PATTERN = re.compile(r'(\+62|62|08)[0-9\s\-\.]{8,14}')
    NIK_PATTERN = re.compile(r'\b[0-9]{16}\b')
    SOCIAL_LINK_PATTERN = re.compile(
        r'(?:https?://)?(?:www\.)?(?:linkedin\.com/in|github\.com)/[A-Za-z0-9._\-/%]+',
        re.IGNORECASE,
    )
    DOB_PATTERN = re.compile(
        r'(?:(?:tanggal\s+lahir|tgl\.?\s*lahir|ttl|date\s+of\s+birth|dob)\s*[:\-]?\s*)'
        r'([A-Za-z,\s]{0,25}\d{1,2}[\s/\-\.](?:[A-Za-z]{3,10}|\d{1,2})[\s/\-\.]\d{2,4})',
        re.IGNORECASE,
    )
    URL_PATTERN = re.compile(r'https?://[^\s]+')
    EXPERIENCE_YEARS_PATTERN = re.compile(
        r'(\d{1,2})\s*\+?\s*(?:tahun|thn|years?|yrs?)\s*(?:pengalaman|kerja|experience|bekerja)?',
        re.IGNORECASE,
    )

    @classmethod
    def redact_pii(cls, text: str) -> Tuple[str, Dict[str, int]]:
        """
        Menyensor informasi pribadi yang sensitif (Email, Nomor HP, NIK,
        tautan profil LinkedIn/GitHub, dan Tanggal Lahir).
        Mengembalikan teks tersensor beserta statistik data yang disensor.
        """
        social_matches = cls.SOCIAL_LINK_PATTERN.findall(text)
        dob_matches = cls.DOB_PATTERN.findall(text)
        stats = {
            "emails_redacted": len(cls.EMAIL_PATTERN.findall(text)),
            "phones_redacted": len(cls.PHONE_PATTERN.findall(text)),
            "nik_redacted": len(cls.NIK_PATTERN.findall(text)),
            "social_links_redacted": len(social_matches),
            "dob_redacted": len(dob_matches),
        }

        clean_text = cls.EMAIL_PATTERN.sub("[REDACTED_EMAIL]", text)
        clean_text = cls.PHONE_PATTERN.sub("[REDACTED_PHONE]", clean_text)
        clean_text = cls.NIK_PATTERN.sub("[REDACTED_NIK]", clean_text)
        clean_text = cls.SOCIAL_LINK_PATTERN.sub("[REDACTED_SOCIAL]", clean_text)
        clean_text = cls.DOB_PATTERN.sub(
            lambda m: m.group(0).replace(m.group(1), "[REDACTED_DOB]"),
            clean_text,
        )
        return clean_text, stats

    @classmethod
    def extract_experience_summary(cls, text: str) -> Dict[str, Any]:
        """
        Mendeteksi indikasi lama pengalaman kerja & estimasi tingkat senioritas dari teks CV.
        """
        years_found = []
        for match in cls.EXPERIENCE_YEARS_PATTERN.finditer(text):
            try:
                val = int(match.group(1))
                if 1 <= val <= 40:
                    years_found.append(val)
            except ValueError:
                continue

        estimated_years = max(years_found) if years_found else None
        lower_text = text.lower()

        if estimated_years is not None:
            if estimated_years >= 5:
                inferred_level = "Senior / Lead"
            elif estimated_years >= 2:
                inferred_level = "Mid-Level"
            else:
                inferred_level = "Junior / Entry"
        elif any(k in lower_text for k in ("senior", "lead", "principal", "architect", "manager", "head of")):
            inferred_level = "Senior / Lead"
        elif any(k in lower_text for k in ("intern", "magang", "fresh graduate", "mahasiswa", "student")):
            inferred_level = "Junior / Entry"
        else:
            inferred_level = "Belum Terdeteksi"

        return {
            "estimated_years": estimated_years,
            "inferred_level": inferred_level,
        }

    @classmethod
    def extract_text_from_docx_bytes(cls, docx_bytes: bytes) -> Dict[str, Any]:
        """
        Mengekstrak teks mentah dari berkas Microsoft Word (.docx) menggunakan stdlib zipfile + XML.
        """
        try:
            with zipfile.ZipFile(io.BytesIO(docx_bytes)) as zf:
                if "word/document.xml" not in zf.namelist():
                    return {
                        "success": False,
                        "error": "Berkas Word (.docx) tidak valid: struktur dokumen utama tidak ditemukan.",
                        "raw_text": "",
                        "clean_text": "",
                        "page_count": 0,
                        "is_scanned": True,
                        "engine": "docx-xml",
                    }
                xml_content = zf.read("word/document.xml")
        except Exception as e:
            return {
                "success": False,
                "error": f"Gagal membaca berkas Word (.docx): {str(e)}",
                "raw_text": "",
                "clean_text": "",
                "page_count": 0,
                "is_scanned": True,
                "engine": "docx-xml",
            }

        try:
            root = ET.fromstring(xml_content)
            ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
            paragraphs = []
            for p in root.findall(".//w:p", ns):
                texts = [t.text for t in p.findall(".//w:t", ns) if t.text]
                if texts:
                    paragraphs.append("".join(texts))
            raw_text = "\n".join(paragraphs)
        except Exception as e:
            return {
                "success": False,
                "error": f"Gagal memproses isi teks Word (.docx): {str(e)}",
                "raw_text": "",
                "clean_text": "",
                "page_count": 0,
                "is_scanned": True,
                "engine": "docx-xml",
            }

        stripped = raw_text.strip()
        if len(stripped) < 50:
            return {
                "success": False,
                "error": "Isi teks pada berkas Word (.docx) terlalu sedikit atau kosong.",
                "raw_text": raw_text,
                "clean_text": "",
                "page_count": 1,
                "is_scanned": True,
                "engine": "docx-xml",
            }

        clean_text, pii_stats = cls.redact_pii(raw_text)
        experience_summary = cls.extract_experience_summary(clean_text)
        return {
            "success": True,
            "error": None,
            "raw_text": raw_text,
            "clean_text": clean_text,
            "pii_stats": pii_stats,
            "experience_summary": experience_summary,
            "page_count": 1,
            "is_scanned": False,
            "engine": "docx-xml",
        }

    @classmethod
    def extract_text_from_document(cls, file_bytes: bytes, filename: str) -> Dict[str, Any]:
        """Dispatcher terpadu untuk mengekstrak teks dari berkas .pdf atau .docx."""
        if (filename or "").strip().lower().endswith(".docx"):
            return cls.extract_text_from_docx_bytes(file_bytes)
        res = cls.extract_text_from_bytes(file_bytes)
        if res.get("success") and "experience_summary" not in res:
            res["experience_summary"] = cls.extract_experience_summary(res.get("clean_text", ""))
        return res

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
