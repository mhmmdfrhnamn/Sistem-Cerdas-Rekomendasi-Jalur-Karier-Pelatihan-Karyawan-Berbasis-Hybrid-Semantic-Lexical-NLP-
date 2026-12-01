import os
import threading
import numpy as np
from typing import List, Union
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from app.config import SENTENCE_MODEL_NAME

class EmbeddingEngine:
    """
    Mesin representasi vektor semantik (Thread-Safe Singleton).
    Mendukung model Sentence-Transformers ('all-MiniLM-L6-v2') dengan
    fallback cerdas ke TF-IDF Vectorizer + L2 Normalization jika model neural belum terunduh.
    """

    _instance = None
    _init_lock = threading.Lock()
    _encode_lock = threading.Lock()
    _model = None
    _use_neural = False
    _tfidf_vectorizer = None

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
            # Fallback ke TF-IDF Scikit-Learn
            self._use_neural = False
            self._tfidf_vectorizer = TfidfVectorizer(
                ngram_range=(1, 2),
                lowercase=True,
                stop_words='english'
            )
            self.model_type = "TF-IDF N-Gram Vectorizer (Scikit-Learn Fallback)"

    def encode(self, texts: Union[str, List[str]]) -> np.ndarray:
        """
        Mengubah teks tunggal atau daftar teks menjadi matriks vektor float
        yang telah dinormalisasi L2 (sehingga dot product = cosine similarity).
        """
        if isinstance(texts, str):
            texts = [texts]

        if not texts or all(not t.strip() for t in texts):
            # Vektor nol jika teks kosong
            dim = 384 if self._use_neural else 100
            return np.zeros((len(texts), dim), dtype=np.float32)

        with self._encode_lock:
            if self._use_neural and self._model:
                try:
                    embeddings = self._model.encode(texts, normalize_embeddings=True, show_progress_bar=False)
                    return np.array(embeddings, dtype=np.float32)
                except Exception:
                    pass

            # Fallback TF-IDF (thread-safe)
            if self._tfidf_vectorizer:
                try:
                    if not hasattr(self._tfidf_vectorizer, "vocabulary_"):
                        matrix = self._tfidf_vectorizer.fit_transform(texts)
                    else:
                        matrix = self._tfidf_vectorizer.transform(texts)

                    dense = matrix.toarray().astype(np.float32)
                    norms = np.linalg.norm(dense, axis=1, keepdims=True)
                    norms[norms == 0] = 1.0
                    return dense / norms
                except Exception:
                    matrix = self._tfidf_vectorizer.fit_transform(texts)
                    dense = matrix.toarray().astype(np.float32)
                    norms = np.linalg.norm(dense, axis=1, keepdims=True)
                    norms[norms == 0] = 1.0
                    return dense / norms

        return np.zeros((len(texts), 384), dtype=np.float32)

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
        # Pastikan berada di rentang [0.0, 1.0]
        return float(np.clip(sim, 0.0, 1.0))
