"""Transactional email helper for account verification (Resend / SMTP / dev preview)."""

from __future__ import annotations

import secrets
import smtplib
from email.message import EmailMessage

from ..core.config import settings


def generate_verification_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


def send_verification_email(to_email: str, display_name: str, code: str, language: str = "tr") -> str:
    """Send 6-digit verification email via Resend or SMTP.

    Returns delivery channel: 'resend' | 'smtp' | 'in_app_preview'.
    """
    is_tr = language == "tr"
    subject = (
        "KarbonTR — E-posta Doğrulama Kodunuz"
        if is_tr
        else "KarbonTR — Your Email Verification Code"
    )
    greeting = display_name or to_email.split("@")[0]
    body_text = (
        f"Merhaba {greeting},\n\n"
        f"KarbonTR hesabınızı doğrulamak için 6 haneli kodunuz: {code}\n\n"
        "Bu işlem 6698 sayılı KVKK kapsamında yalnızca hesap güvenliğinizi doğrulamak için gönderilmiştir.\n"
        "— KarbonTR Kişisel Emisyon Stüdyosu"
        if is_tr
        else f"Hello {greeting},\n\n"
        f"Your 6-digit verification code for KarbonTR is: {code}\n\n"
        "You can export or permanently delete your data at any time under KVKK Law No. 6698.\n"
        "— KarbonTR Personal Emissions Studio"
    )

    # 1. Resend HTTP API (recommended on Render free tier since outbound SMTP ports are often blocked)
    if settings.resend_api_key:
        try:
            import httpx

            resp = httpx.post(
                "https://api.resend.com/emails",
                headers={"Authorization": f"Bearer {settings.resend_api_key}"},
                json={
                    "from": settings.mail_from,
                    "to": [to_email],
                    "subject": subject,
                    "text": body_text,
                },
                timeout=6.0,
            )
            if 200 <= resp.status_code < 300:
                return "resend"
        except Exception:
            pass

    # 2. Standard SMTP (e.g., Gmail App Password / Brevo / Mailgun)
    if settings.smtp_host and settings.smtp_user and settings.smtp_pass:
        try:
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = settings.mail_from
            msg["To"] = to_email
            msg.set_content(body_text)
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=6.0) as server:
                server.starttls()
                server.login(settings.smtp_user, settings.smtp_pass)
                server.send_message(msg)
            return "smtp"
        except Exception:
            pass

    return "in_app_preview"
