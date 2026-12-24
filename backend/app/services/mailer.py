"""
Zero-dependency email delivery service untuk Talenta (kompatibel Vercel Serverless).
Mendukung dua penyedia tanpa paket eksternal:
1. Resend HTTP API (RESEND_API_KEY + MAIL_FROM) — direkomendasikan di Vercel (3.000 email/bulan gratis).
2. SMTP standar (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM).
Jika tidak dikonfigurasi, mengembalikan sent=False secara aman tanpa mengganggu alur API.
"""
import json
import logging
import os
import smtplib
import urllib.error
import urllib.request
from email.message import EmailMessage
from typing import Any, Dict

logger = logging.getLogger("talenta.mailer")


def _build_reset_email_bodies(full_name: str, reset_token: str) -> tuple[str, str]:
    public_url = os.getenv("APP_PUBLIC_URL", "https://talenta-ai-karir.vercel.app").strip().rstrip("/")
    greeting_name = (full_name or "Pengguna Talenta").strip()

    text_body = (
        f"Halo {greeting_name},\n\n"
        "Kami menerima permintaan untuk mengatur ulang kata sandi akun Talenta Anda.\n"
        "Gunakan token reset di bawah ini pada halaman 'Lupa Kata Sandi' (berlaku selama 15 menit):\n\n"
        f"{reset_token}\n\n"
        f"Halaman masuk: {public_url}/login\n\n"
        "Jika Anda tidak merasa meminta reset kata sandi, abaikan email ini.\n"
        "— Tim Talenta"
    )

    html_body = (
        "<div style='font-family:Segoe UI,Arial,sans-serif;max-width:520px;margin:0 auto;color:#0B130F;'>"
        "<div style='background:#072F1F;color:#fff;padding:20px 24px;border-radius:14px 14px 0 0;'>"
        "<strong style='font-size:20px;color:#B4F105;'>Talenta</strong>"
        "<div style='font-size:12px;color:#C7DDD1;margin-top:4px;'>Pemetaan Karier &amp; Pelatihan Cerdas</div>"
        "</div>"
        "<div style='border:1px solid #E2E8DF;border-top:none;padding:24px;border-radius:0 0 14px 14px;'>"
        f"<p>Halo <strong>{greeting_name}</strong>,</p>"
        "<p>Gunakan token reset berikut untuk mengatur ulang kata sandi akun Talenta Anda "
        "(berlaku selama <strong>15 menit</strong>):</p>"
        f"<div style='background:#F4F6F5;border:1px solid #D4DFD8;border-radius:10px;padding:12px 14px;"
        "font-family:monospace;font-size:12px;word-break:break-all;margin:16px 0;'>"
        f"{reset_token}</div>"
        f"<p><a href='{public_url}/login' style='display:inline-block;background:#072F1F;color:#B4F105;"
        "text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;font-size:13px;'>"
        "Buka Halaman Masuk Talenta</a></p>"
        "<p style='font-size:12px;color:#6C7E75;margin-top:20px;'>"
        "Jika Anda tidak merasa meminta reset kata sandi, abaikan email ini.</p>"
        "</div></div>"
    )
    return text_body, html_body


def send_password_reset_email(to_email: str, full_name: str, reset_token: str) -> Dict[str, Any]:
    subject = "Reset Kata Sandi Akun Talenta (Berlaku 15 Menit)"
    text_body, html_body = _build_reset_email_bodies(full_name, reset_token)
    mail_from = os.getenv("MAIL_FROM", "Talenta <onboarding@resend.dev>").strip()

    # 1. Prioritas: Resend HTTP API
    resend_key = os.getenv("RESEND_API_KEY", "").strip()
    if resend_key:
        payload = json.dumps({
            "from": mail_from,
            "to": [to_email],
            "subject": subject,
            "html": html_body,
            "text": text_body,
        }).encode("utf-8")
        req = urllib.request.Request(
            "https://api.resend.com/emails",
            data=payload,
            headers={
                "Authorization": f"Bearer {resend_key}",
                "Content-Type": "application/json",
                "User-Agent": "Talenta-Mailer/2.0",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                if 200 <= resp.status < 300:
                    return {"sent": True, "provider": "resend"}
        except Exception as exc:
            logger.warning("Pengiriman email via Resend gagal: %s", exc)
            return {"sent": False, "provider": "resend", "error": str(exc)}

    # 2. Alternatif: SMTP standar
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    if smtp_host:
        smtp_port = int(os.getenv("SMTP_PORT", "587"))
        smtp_user = os.getenv("SMTP_USER", "").strip()
        smtp_pass = os.getenv("SMTP_PASS", "").strip()
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = mail_from
        msg["To"] = to_email
        msg.set_content(text_body)
        msg.add_alternative(html_body, subtype="html")
        try:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=8) as server:
                server.starttls()
                if smtp_user and smtp_pass:
                    server.login(smtp_user, smtp_pass)
                server.send_message(msg)
            return {"sent": True, "provider": "smtp"}
        except Exception as exc:
            logger.warning("Pengiriman email via SMTP gagal: %s", exc)
            return {"sent": False, "provider": "smtp", "error": str(exc)}

    return {"sent": False, "provider": "none"}
