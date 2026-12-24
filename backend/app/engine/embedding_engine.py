from __future__ import annotations

import importlib
import logging
import math
import re
import threading
from collections import Counter
from typing import Any, Dict, List, Optional, Tuple, Union

try:
    import numpy as np
except ImportError:
    np = None  # type: ignore

try:
    from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    _HAS_SKLEARN = True
except ImportError:
    ENGLISH_STOP_WORDS = frozenset({
        "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
        "in", "is", "it", "its", "of", "on", "that", "the", "to", "was", "were",
        "will", "with", "this", "their", "they", "or", "we", "you", "your", "our",
    })
    TfidfVectorizer: Any = None
    cosine_similarity: Any = None
    _HAS_SKLEARN = False

from app.config import SENTENCE_MODEL_NAME, get_neural_embeddings_setting

logger = logging.getLogger("talenta.nlp")

# Daftar stopwords gabungan Inggris + Indonesia + label template internal
_INDONESIAN_STOP_WORDS = {
    "yang", "dan", "di", "ke", "dari", "untuk", "dengan", "pada", "dalam",
    "sebagai", "atau", "serta", "secara", "adalah", "oleh", "telah", "akan",
    "dapat", "bisa", "ini", "itu", "tersebut", "juga", "agar", "hingga",
    "antara", "melalui", "berbasis", "lain", "para", "satu", "dua", "tiga",
    "memiliki", "menggunakan", "melakukan", "membantu", "bekerja", "mampu",
    "sudah", "belum", "tidak", "tanpa", "namun", "tetapi", "karena", "jika",
    "apabila", "saat", "ketika", "lebih", "sangat", "cukup", "semua", "seluruh",
    "setiap", "bagi", "tentang", "seperti", "yaitu", "yakni", "nya", "kami",
    "kita", "anda", "saya", "mereka",
    # Label boilerplate internal agar tidak menghasilkan kemiripan semu antar-role
    "posisi", "divisi", "level", "deskripsi", "keahlian", "wajib", "profil",
    "pengalaman", "kandidat", "bidang", "menguasai",
}

BILINGUAL_STOP_WORDS: List[str] = sorted(ENGLISH_STOP_WORDS | _INDONESIAN_STOP_WORDS)
_BILINGUAL_STOP_SET = frozenset(BILINGUAL_STOP_WORDS)
_TFIDF_TOKEN_PATTERN = r"(?u)[a-zA-Z0-9][a-zA-Z0-9\+\#\.\-]*"
_PURE_TOKEN_RE = re.compile(_TFIDF_TOKEN_PATTERN)


def _pure_tokenize(text: str) -> List[str]:
    unigrams = [
        t.lower()
        for t in _PURE_TOKEN_RE.findall(text or "")
        if t.lower() not in _BILINGUAL_STOP_SET
    ]
    bigrams = [f"{unigrams[i]} {unigrams[i + 1]}" for i in range(len(unigrams) - 1)]
    return unigrams + bigrams


class _PurePythonTfidfIndex:
    """Zero-dependency bilingual N-gram TF-IDF index untuk lingkungan serverless ringan (mis. Vercel)."""

    def __init__(self, corpus_texts: List[str]):
        n_docs = len(corpus_texts)
        df: Counter = Counter()
        doc_tfs: List[Counter] = []
        for doc in corpus_texts:
            tf = Counter(_pure_tokenize(doc))
            doc_tfs.append(tf)
            for term in tf:
                df[term] += 1

        self.idf: Dict[str, float] = {
            term: math.log((n_docs + 1.0) / (freq + 1.0)) + 1.0
            for term, freq in df.items()
        }
        self.doc_vecs: List[Dict[str, float]] = []
        for tf in doc_tfs:
            vec = {term: (1.0 + math.log(cnt)) * self.idf[term] for term, cnt in tf.items()}
            norm = math.sqrt(sum(v * v for v in vec.values())) or 1.0
            self.doc_vecs.append({k: v / norm for k, v in vec.items()})

    def score(self, query_text: str) -> List[float]:
        q_tf = Counter(_pure_tokenize(query_text))
        q_vec = {
            term: (1.0 + math.log(cnt)) * self.idf[term]
            for term, cnt in q_tf.items()
            if term in self.idf
        }
        if not q_vec:
            return [0.0] * len(self.doc_vecs)
        q_norm = math.sqrt(sum(v * v for v in q_vec.values())) or 1.0
        q_vec = {k: v / q_norm for k, v in q_vec.items()}

        scores: List[float] = []
        for d_vec in self.doc_vecs:
            dot = sum(val * d_vec.get(term, 0.0) for term, val in q_vec.items())
            scores.append(max(0.0, min(1.0, float(dot))))
        return scores


def _create_tfidf_vectorizer() -> Any:
    """Membuat instance TfidfVectorizer lokal (stateless & thread-safe) dengan stopwords bilingual."""
    if TfidfVectorizer is None:
        raise RuntimeError("scikit-learn TfidfVectorizer tidak tersedia pada lingkungan ini.")
    return TfidfVectorizer(
        ngram_range=(1, 2),
        lowercase=True,
        stop_words=BILINGUAL_STOP_WORDS,
        sublinear_tf=True,
        token_pattern=_TFIDF_TOKEN_PATTERN,
    )


class EmbeddingEngine:
    """
    Mesin representasi vektor semantik (Thread-Safe Singleton).
    Mendukung model Neural Sentence-Transformers ('all-MiniLM-L6-v2') yang dapat
    diatur melalui ENABLE_NEURAL_EMBEDDINGS ('auto' | 'true' | 'false'), dengan
    fallback TF-IDF N-Gram bilingual (ID+EN) untuk lingkungan ringan/offline.
    """

    _instance = None
    _init_lock = threading.Lock()
    _encode_lock = threading.Lock()
    _model = None
    _use_neural = False

    def __new__(cls):
        if cls._instance is None:
            with cls._init_lock:
                if cls._instance is None:
                    cls._instance = super(EmbeddingEngine, cls).__new__(cls)
                    cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.model_name = SENTENCE_MODEL_NAME
        self.vector_dimension: Optional[int] = None
        self.fallback_reason: Optional[str] = None
        self.mode = "tfidf_fallback"
        self._model = None
        self._use_neural = False

        setting = get_neural_embeddings_setting()
        if setting == "false":
            self.fallback_reason = "Dinonaktifkan melalui ENABLE_NEURAL_EMBEDDINGS=false"
            self.model_type = "TF-IDF N-Gram Cached (Bilingual ID+EN)"
            return

        # Coba inisialisasi SentenceTransformer secara dinamis
        # agar kompatibel dengan static linter (Pyrefly / Pylance)
        try:
            st_module = importlib.import_module("sentence_transformers")
            SentenceTransformer = getattr(st_module, "SentenceTransformer")
            model = SentenceTransformer(self.model_name)
            dim = None
            if hasattr(model, "get_sentence_embedding_dimension"):
                dim = model.get_sentence_embedding_dimension()
            self._model = model
            self._use_neural = True
            self.mode = "neural"
            self.vector_dimension = int(dim) if dim else 384
            self.fallback_reason = None
            self.model_type = f"SentenceTransformer ({self.model_name} - {self.vector_dimension}d)"
        except ModuleNotFoundError:
            self._use_neural = False
            self.mode = "tfidf_fallback"
            self.fallback_reason = (
                "Paket 'sentence-transformers' belum terpasang di environment Python aktif"
            )
            self.model_type = "TF-IDF N-Gram Cached (Bilingual ID+EN Fallback)"
            if setting == "true":
                logger.warning(
                    "ENABLE_NEURAL_EMBEDDINGS=true tetapi sentence-transformers belum terpasang; "
                    "menggunakan fallback TF-IDF N-Gram."
                )
        except Exception as exc:
            self._use_neural = False
            self.mode = "tfidf_fallback"
            self.fallback_reason = (
                f"Model neural '{self.model_name}' tidak tersedia di runtime saat ini; "
                "menggunakan fallback TF-IDF N-Gram."
            )
            self.model_type = "TF-IDF N-Gram Cached (Bilingual ID+EN Fallback)"
            logger.warning(
                "Gagal memuat model neural %s (%s); menggunakan fallback TF-IDF N-Gram.",
                self.model_name,
                exc,
            )

    def reload(self) -> Dict[str, Any]:
        """Memuat ulang konfigurasi engine (mis. saat env berubah atau pengujian)."""
        with self._init_lock:
            self._initialize()
            return self.get_status()

    @property
    def is_neural(self) -> bool:
        return bool(self._use_neural and self._model is not None)

    def get_status(self) -> Dict[str, Any]:
        """Mengembalikan metadata diagnostik model NLP aktif untuk /api/health & Dashboard Admin."""
        return {
            "mode": self.mode,
            "is_neural": self.is_neural,
            "neural_setting": get_neural_embeddings_setting(),
            "model_name": self.model_name,
            "model_type": self.model_type,
            "vector_dimension": self.vector_dimension,
            "fallback_reason": self.fallback_reason,
        }

    def encode(self, texts: Union[str, List[str]]) -> np.ndarray:
        """
        Mengubah teks tunggal atau daftar teks menjadi matriks vektor float
        yang telah dinormalisasi L2 (sehingga dot product = cosine similarity).
        """
        if isinstance(texts, str):
            texts = [texts]

        if not texts or all(not t.strip() for t in texts):
            dim = self.vector_dimension if self.is_neural and self.vector_dimension else 100
            return np.zeros((len(texts), dim), dtype=np.float32)

        if self.is_neural:
            with self._encode_lock:
                try:
                    embeddings = self._model.encode(
                        texts, normalize_embeddings=True, show_progress_bar=False
                    )
                    return np.array(embeddings, dtype=np.float32)
                except Exception:
                    pass

        # Mode TF-IDF lokal (stateless, thread-safe, tidak pernah mengunci vocabulary global)
        vectorizer = _create_tfidf_vectorizer()
        try:
            matrix = vectorizer.fit_transform(texts)
            dense = matrix.toarray().astype(np.float32)
            norms = np.linalg.norm(dense, axis=1, keepdims=True)
            norms[norms == 0] = 1.0
            return dense / norms
        except ValueError:
            return np.zeros((len(texts), 1), dtype=np.float32)

    @staticmethod
    def build_tfidf_index(corpus_texts: List[str]) -> Tuple[Optional[Any], Any]:
        """
        Membangun indeks TF-IDF (vectorizer + matriks dokumen ter-fit) satu kali
        untuk disimpan di RoleVectorCache sehingga inferensi berikutnya tidak perlu fit ulang.
        """
        if not corpus_texts:
            return None, None
        if not _HAS_SKLEARN:
            return _PurePythonTfidfIndex(corpus_texts), True
        vectorizer = _create_tfidf_vectorizer()
        try:
            corpus_matrix = vectorizer.fit_transform(corpus_texts)
            return vectorizer, corpus_matrix
        except ValueError:
            return None, None

    @staticmethod
    def score_with_tfidf_index(
        query_text: str,
        vectorizer: Optional[Any],
        corpus_matrix: Any,
        corpus_size: int,
    ) -> List[float]:
        """Menghitung cosine similarity query terhadap indeks TF-IDF role yang sudah di-cache."""
        if corpus_size == 0:
            return []
        if not query_text or not query_text.strip() or vectorizer is None or corpus_matrix is None:
            return [0.0] * corpus_size
        if isinstance(vectorizer, _PurePythonTfidfIndex):
            return vectorizer.score(query_text)
        query_vec = vectorizer.transform([query_text])
        if query_vec.nnz == 0:
            return [0.0] * corpus_size
        sims = cosine_similarity(query_vec, corpus_matrix)[0]
        return [float(np.clip(s, 0.0, 1.0)) for s in sims]

    def compute_similarities(self, query_text: str, corpus_texts: List[str]) -> List[float]:
        """
        Menghitung cosine similarity antara `query_text` terhadap seluruh `corpus_texts`
        secara stateless (tanpa cache; dipakai untuk perbandingan ad-hoc / white-box test).
        """
        if not corpus_texts:
            return []
        if not query_text or not query_text.strip():
            return [0.0] * len(corpus_texts)

        if self.is_neural and _HAS_SKLEARN:
            vectors = self.encode([query_text] + corpus_texts)
            query_vec = vectors[0:1]
            corpus_vecs = vectors[1:]
            sims = cosine_similarity(query_vec, corpus_vecs)[0]
            return [float(np.clip(s, 0.0, 1.0)) for s in sims]

        if not _HAS_SKLEARN:
            return _PurePythonTfidfIndex(corpus_texts).score(query_text)

        vectorizer = _create_tfidf_vectorizer()
        try:
            matrix = vectorizer.fit_transform([query_text] + corpus_texts)
        except ValueError:
            return [0.0] * len(corpus_texts)

        sims = cosine_similarity(matrix[0:1], matrix[1:])[0]
        return [float(np.clip(s, 0.0, 1.0)) for s in sims]

    @staticmethod
    def calculate_similarity(vector_a: np.ndarray, vector_b: np.ndarray) -> float:
        """
        Menghitung Cosine Similarity antara dua vektor:
        (A . B) / (||A|| * ||B||)
        """
        if vector_a.ndim == 1:
            vector_a = vector_a.reshape(1, -1)
        if vector_b.ndim == 1:
            vector_b = vector_b.reshape(1, -1)

        sim = cosine_similarity(vector_a, vector_b)[0][0]
        return float(np.clip(sim, 0.0, 1.0))
