import threading
import numpy as np
from typing import List, Union
from sklearn.feature_extraction.text import ENGLISH_STOP_WORDS, TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.config import SENTENCE_MODEL_NAME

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
_TFIDF_TOKEN_PATTERN = r"(?u)[a-zA-Z0-9][a-zA-Z0-9\+\#\.\-]*"


def _create_tfidf_vectorizer() -> TfidfVectorizer:
    """Membuat instance TfidfVectorizer lokal (stateless & thread-safe) dengan stopwords bilingual."""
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
    Mendukung model Sentence-Transformers ('all-MiniLM-L6-v2') dengan
    fallback TF-IDF N-Gram Joint-Fit (stopwords bilingual ID+EN) tanpa mengunci
    vocabulary secara global agar jabatan/istilah baru selalu terindeks akurat.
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
        # Coba inisialisasi SentenceTransformer secara dinamis
        # agar kompatibel dengan static linter (Pyrefly / Pylance)
        try:
            import importlib
            st_module = importlib.import_module("sentence_transformers")
            SentenceTransformer = getattr(st_module, "SentenceTransformer")
            # Gunakan all-MiniLM-L6-v2 (ringan, ~80MB, sangat cepat di CPU)
            self._model = SentenceTransformer(SENTENCE_MODEL_NAME)
            self._use_neural = True
            self.model_type = f"SentenceTransformer ({SENTENCE_MODEL_NAME} - 384d)"
        except Exception:
            # Fallback ke TF-IDF Joint-Fit (stateless per permintaan)
            self._use_neural = False
            self.model_type = "TF-IDF N-Gram Joint-Fit (Bilingual ID+EN Fallback)"

    @property
    def is_neural(self) -> bool:
        return bool(self._use_neural and self._model is not None)

    def encode(self, texts: Union[str, List[str]]) -> np.ndarray:
        """
        Mengubah teks tunggal atau daftar teks menjadi matriks vektor float
        yang telah dinormalisasi L2 (sehingga dot product = cosine similarity).
        Pada mode TF-IDF fallback, fit dilakukan secara lokal per batch tanpa
        mengunci vocabulary global.
        """
        if isinstance(texts, str):
            texts = [texts]

        if not texts or all(not t.strip() for t in texts):
            dim = 384 if self.is_neural else 100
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
            # Kasus seluruh dokumen hanya terdiri dari stopwords
            return np.zeros((len(texts), 1), dtype=np.float32)

    def compute_similarities(self, query_text: str, corpus_texts: List[str]) -> List[float]:
        """
        Menghitung cosine similarity antara `query_text` terhadap seluruh `corpus_texts`.
        Pada mode TF-IDF fallback, melakukan joint-fit bersama pada [query_text] + corpus_texts
        sehingga istilah/jabatan baru tidak pernah OOV dan tidak ada state global yang terkunci.
        """
        if not corpus_texts:
            return []
        if not query_text or not query_text.strip():
            return [0.0] * len(corpus_texts)

        if self.is_neural:
            vectors = self.encode([query_text] + corpus_texts)
            query_vec = vectors[0:1]
            corpus_vecs = vectors[1:]
            sims = cosine_similarity(query_vec, corpus_vecs)[0]
            return [float(np.clip(s, 0.0, 1.0)) for s in sims]

        vectorizer = _create_tfidf_vectorizer()
        try:
            matrix = vectorizer.fit_transform([query_text] + corpus_texts)
        except ValueError:
            # Semua token adalah stopwords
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
