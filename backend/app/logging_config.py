import json
import logging
import sys
from datetime import datetime, timezone
from typing import Any, Dict

from app.config import LOG_FORMAT, LOG_LEVEL

_STANDARD_RECORD_ATTRS = {
    "args",
    "asctime",
    "created",
    "exc_info",
    "exc_text",
    "filename",
    "funcName",
    "levelname",
    "levelno",
    "lineno",
    "module",
    "msecs",
    "message",
    "msg",
    "name",
    "pathname",
    "process",
    "processName",
    "relativeCreated",
    "stack_info",
    "thread",
    "threadName",
    "taskName",
}


class JsonLogFormatter(logging.Formatter):
    """Formatter log terstruktur berformat JSON satu baris (siap ELK / Cloud Logging / Loki)."""

    def format(self, record: logging.LogRecord) -> str:
        payload: Dict[str, Any] = {
            "timestamp": datetime.fromtimestamp(record.created, tz=timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        for key, value in record.__dict__.items():
            if key not in _STANDARD_RECORD_ATTRS and not key.startswith("_"):
                payload[key] = value
        if record.exc_info:
            payload["exception"] = self.formatException(record.exc_info)
        return json.dumps(payload, ensure_ascii=False, default=str)


def configure_logging(level: str = LOG_LEVEL, log_format: str = LOG_FORMAT) -> logging.Logger:
    """Mengonfigurasi Python logging terstruktur untuk namespace logger `talenta.*`."""
    numeric_level = getattr(logging, level.upper(), logging.INFO)
    app_logger = logging.getLogger("talenta")
    app_logger.setLevel(numeric_level)
    app_logger.propagate = False

    if not app_logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        if log_format == "text":
            formatter: logging.Formatter = logging.Formatter(
                "%(asctime)s %(levelname)s [%(name)s] %(message)s"
            )
        else:
            formatter = JsonLogFormatter()
        handler.setFormatter(formatter)
        app_logger.addHandler(handler)

    return app_logger
