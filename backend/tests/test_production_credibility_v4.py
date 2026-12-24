import uuid
from unittest.mock import patch

from fastapi.testclient import TestClient
from app.main import app
from app.services.mailer import send_password_reset_email

client = TestClient(app)


def _register_and_get_headers(prefix: str = "v4user"):
    email = f"{prefix}_{uuid.uuid4().hex[:8]}@example.com"
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": "Tester Credibility",
            "email": email,
            "password": "Password123!",
            "current_title": "Engineer",
        },
    )
    assert res.status_code == 201, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}, email


def test_analysis_feedback_owner_and_isolation():
    headers_a, _ = _register_and_get_headers("fb_a")
    headers_b, _ = _register_and_get_headers("fb_b")

    anl = client.post(
        "/api/analyze/skills",
        headers=headers_a,
        json={
            "candidate_name": "Tester A",
            "skills": ["Python", "SQL", "FastAPI"],
            "save_history": True,
        },
    )
    assert anl.status_code == 200, anl.text
    record_id = anl.json().get("record_id")
    assert record_id

    # Owner submits feedback -> 200
    fb_ok = client.put(
        f"/api/analyze/history/{record_id}/feedback",
        headers=headers_a,
        json={"helpful": True, "note": "Rekomendasi sangat relevan"},
    )
    assert fb_ok.status_code == 200, fb_ok.text
    assert fb_ok.json()["feedback_helpful"] is True
    assert fb_ok.json()["feedback_note"] == "Rekomendasi sangat relevan"

    # Other employee cannot modify owner's feedback -> 403
    fb_forbidden = client.put(
        f"/api/analyze/history/{record_id}/feedback",
        headers=headers_b,
        json={"helpful": False, "note": "Unauthorized"},
    )
    assert fb_forbidden.status_code == 403


def test_mailer_safe_fallback_when_unconfigured(monkeypatch):
    monkeypatch.delenv("RESEND_API_KEY", raising=False)
    monkeypatch.delenv("SMTP_HOST", raising=False)
    result = send_password_reset_email("user@example.com", "Budi", "dummy.token")
    assert result["sent"] is False
    assert result["provider"] == "none"


def test_forgot_password_invokes_mailer():
    _, email = _register_and_get_headers("mail_reset")
    with patch("app.api.auth.send_password_reset_email", return_value={"sent": True, "provider": "resend"}) as mock_send:
        res = client.post("/api/auth/forgot-password", json={"email": email})
        assert res.status_code == 200
        assert mock_send.called


def test_analyze_skills_rate_limit_enforced():
    with patch("app.api.analyze._skills_rate_limiter.consume", return_value=42):
        res = client.post(
            "/api/analyze/skills",
            json={"candidate_name": "Spam", "skills": ["Python"], "save_history": False},
        )
        assert res.status_code == 429
        assert res.headers.get("Retry-After") == "42"


def test_analytics_summary_includes_feedback_metrics():
    login_res = client.post(
        "/api/auth/login",
        json={"email": "hrd@talenta.ai", "password": "talenta123"},
    )
    assert login_res.status_code == 200, login_res.text
    hrd_headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}
    summary = client.get("/api/analytics/summary", headers=hrd_headers)
    assert summary.status_code == 200, summary.text
    stats = summary.json()["stats"]
    assert "feedback_total" in stats
    assert "feedback_helpful_count" in stats
    assert "feedback_satisfaction_rate" in stats

