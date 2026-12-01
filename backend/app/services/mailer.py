"""Transactional HTML/text email delivery via Brevo, Resend, or SMTP with dev preview fallback."""

from __future__ import annotations

import logging
import secrets
import smtplib
from email.message import EmailMessage

from ..core.config import settings

logger = logging.getLogger(__name__)


def generate_code() -> str:
    return f"{secrets.randbelow(1_000_000):06d}"


generate_verification_code = generate_code


def active_email_provider() -> str:
    return settings.active_email_provider()


def _build_html_card(title: str, greeting: str, lead: str, code: str, footer: str) -> str:
    spaced_code = " ".join(code)
    return f"""<!doctype html>
<html><body style="margin:0;padding:24px;background:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;color:#09090b;">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border:1px solid #e4e4e7;border-radius:14px;padding:28px;">
    <div style="font-size:13px;font-weight:700;letter-spacing:0.04em;color:#059669;text-transform:uppercase;">KarbonTR · Emisyon Stüdyosu</div>
    <h1 style="margin:10px 0 6px;font-size:20px;line-height:1.25;">{title}</h1>
    <p style="margin:0 0 18px;font-size:14px;color:#52525b;">{greeting}, {lead}</p>
    <div style="background:#09090b;color:#fafafa;border-radius:10px;padding:18px;text-align:center;font-family:'JetBrains Mono',Consolas,monospace;font-size:28px;font-weight:700;letter-spacing:0.18em;">
      {spaced_code}
    </div>
    <p style="margin:18px 0 0;font-size:12px;color:#71717a;line-height:1.5;">{footer}</p>
  </div>
</body></html>"""


def _dispatch_email_detailed(
    to_email: str, subject: str, text_body: str, html_body: str
) -> tuple[str, str | None]:
    """Attempt Brevo HTTP API -> Resend HTTP API -> SMTP.

    Falls back to `in_app_preview` ONLY when NO external email provider is configured
    (local dev / automated test runs). When a real provider is configured and fails,
    returns `("delivery_failed", error_detail)` so verification codes are NEVER leaked on screen.
    """
    configured_any = False
    last_error: str | None = None

    # 0. Universal HTTPS Mail Relay (e.g., Google Apps Script Gmail Web App — works on Render free tier port 443 to ANY email!)
    if settings.mail_webhook_url:
        configured_any = True
        try:
            import httpx

            resp = httpx.post(
                settings.mail_webhook_url,
                headers={"Content-Type": "application/json", "User-Agent": "KarbonTR/1.0"},
                json={
                    "secret": settings.mail_webhook_secret,
                    "to": to_email,
                    "subject": subject,
                    "html": html_body,
                    "text": text_body,
                    "from_name": settings.mail_from_name,
                },
                follow_redirects=True,
                timeout=15.0,
            )
            if 200 <= resp.status_code < 300:
                try:
                    data = resp.json()
                    if isinstance(data, dict) and data.get("ok") is True:
                        return "gmail_relay", None
                    if isinstance(data, dict) and data.get("error"):
                        last_error = f"Gmail Relay: {data['error']}"
                    else:
                        last_error = f"Gmail Relay unexpected response: {resp.text[:200]}"
                except Exception:
                    last_error = f"Gmail Relay non-JSON response ({resp.status_code})"
                logger.warning("Gmail Relay send failed for %s: %s", to_email, last_error)
            else:
                last_error = f"Gmail Relay HTTP {resp.status_code}: {resp.text[:200]}"
                logger.warning("Gmail Relay send failed for %s: %s", to_email, last_error)
        except Exception as exc:
            last_error = f"Gmail Relay connection error: {exc}"
            logger.warning("Gmail Relay exception for %s: %s", to_email, exc)

    # 1. Brevo HTTP API
    if settings.brevo_api_key:
        configured_any = True
        try:
            import httpx

            resp = httpx.post(
                "https://api.brevo.com/v3/smtp/email",
                headers={
                    "api-key": settings.brevo_api_key,
                    "Content-Type": "application/json",
                    "User-Agent": "KarbonTR/1.0",
                },
                json={
                    "sender": {"name": settings.mail_from_name, "email": settings.mail_from_email},
                    "to": [{"email": to_email}],
                    "subject": subject,
                    "htmlContent": html_body,
                    "textContent": text_body,
                },
                timeout=10.0,
            )
            if 200 <= resp.status_code < 300:
                return "brevo", None
            last_error = f"Brevo HTTP {resp.status_code}: {resp.text[:240]}"
            logger.warning("Brevo send failed for %s: %s", to_email, last_error)
        except Exception as exc:
            last_error = f"Brevo connection error: {exc}"
            logger.warning("Brevo exception for %s: %s", to_email, exc)

    # 2. Resend HTTP API
    if settings.resend_api_key:
        configured_any = True
        try:
            import httpx

            resp = httpx.post(
                "https://api.resend.com/emails",
                headers={
                    "Authorization": f"Bearer {settings.resend_api_key}",
                    "Content-Type": "application/json",
                    "User-Agent": "KarbonTR/1.0",
                },
                json={
                    "from": f"{settings.mail_from_name} <{settings.mail_from_email}>",
                    "to": [to_email],
                    "subject": subject,
                    "html": html_body,
                    "text": text_body,
                },
                timeout=10.0,
            )
            if 200 <= resp.status_code < 300:
                return "resend", None
            detail = resp.text[:240]
            try:
                body = resp.json()
                if isinstance(body, dict) and body.get("message"):
                    detail = str(body["message"])
            except Exception:
                pass
            last_error = f"Resend ({resp.status_code}): {detail}"
            logger.warning("Resend send failed for %s: %s", to_email, last_error)
        except Exception as exc:
            last_error = f"Resend connection error: {exc}"
            logger.warning("Resend exception for %s: %s", to_email, exc)

    # 3. Standard SMTP (STARTTLS on 587 or SSL on 465)
    if settings.smtp_host and settings.smtp_user and settings.smtp_pass:
        configured_any = True
        try:
            msg = EmailMessage()
            msg["Subject"] = subject
            msg["From"] = f"{settings.mail_from_name} <{settings.smtp_user}>"
            msg["To"] = to_email
            msg.set_content(text_body)
            msg.add_alternative(html_body, subtype="html")
            if settings.smtp_port == 465:
                with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=10.0) as srv:
                    srv.login(settings.smtp_user, settings.smtp_pass)
                    srv.send_message(msg)
            else:
                with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10.0) as srv:
                    srv.starttls()
                    srv.login(settings.smtp_user, settings.smtp_pass)
                    srv.send_message(msg)
            return "smtp", None
        except Exception as exc:
            last_error = f"SMTP error: {exc}"
            logger.warning("SMTP exception for %s: %s", to_email, exc)

    if configured_any:
        logger.error("All configured email providers failed for %s: %s", to_email, last_error)
        return (
            "delivery_failed",
            "E-posta gönderimi geçici olarak başarısız oldu. Lütfen adresinizi kontrol edip tekrar deneyin.",
        )
    return "in_app_preview", None


def _dispatch_email(to_email: str, subject: str, text_body: str, html_body: str) -> str:
    provider, _ = _dispatch_email_detailed(to_email, subject, text_body, html_body)
    return provider


def send_verification_email_detailed(
    to_email: str, display_name: str, code: str, language: str = "tr"
) -> tuple[str, str | None]:
    is_tr = language == "tr"
    greeting = f"Merhaba {display_name or to_email.split('@')[0]}" if is_tr else f"Hello {display_name or to_email.split('@')[0]}"
    subject = "KarbonTR — E-posta Doğrulama Kodunuz" if is_tr else "KarbonTR — Your Email Verification Code"
    title = "E-posta Adresinizi Doğrulayın" if is_tr else "Verify Your Email Address"
    lead = (
        "KarbonTR hesabınızı etkinleştirmek için aşağıdaki 6 haneli doğrulama kodunu kullanın:"
        if is_tr
        else "Enter the 6-digit verification code below to activate your KarbonTR account:"
    )
    footer = (
        "6698 sayılı KVKK kapsamında tüm verilerinizi dilediğiniz an JSON olarak indirebilir veya kalıcı olarak silebilirsiniz."
        if is_tr
        else "Under KVKK Law No. 6698, you may export or permanently erase all your account data at any time."
    )
    text_body = f"{greeting},\n\n{lead}\n\n{code}\n\n{footer}\n— KarbonTR"
    html_body = _build_html_card(title, greeting, lead, code, footer)
    return _dispatch_email_detailed(to_email, subject, text_body, html_body)


def send_verification_email(to_email: str, display_name: str, code: str, language: str = "tr") -> str:
    provider, _ = send_verification_email_detailed(to_email, display_name, code, language)
    return provider


def send_password_reset_email_detailed(
    to_email: str, display_name: str, code: str, language: str = "tr"
) -> tuple[str, str | None]:
    is_tr = language == "tr"
    greeting = f"Merhaba {display_name or to_email.split('@')[0]}" if is_tr else f"Hello {display_name or to_email.split('@')[0]}"
    subject = "KarbonTR — Parola Sıfırlama Kodunuz" if is_tr else "KarbonTR — Password Reset Code"
    title = "Parolanızı Sıfırlayın" if is_tr else "Reset Your Password"
    lead = (
        "Parolanızı sıfırlamak için 15 dakika geçerli 6 haneli kodunuz:"
        if is_tr
        else "Use this 6-digit code (valid for 15 minutes) to reset your KarbonTR password:"
    )
    footer = (
        "Bu talebi siz oluşturmadıysanız bu e-postayı güvenle yok sayabilirsiniz."
        if is_tr
        else "If you did not request a password reset, you can safely ignore this email."
    )
    text_body = f"{greeting},\n\n{lead}\n\n{code}\n\n{footer}\n— KarbonTR"
    html_body = _build_html_card(title, greeting, lead, code, footer)
    return _dispatch_email_detailed(to_email, subject, text_body, html_body)


def send_password_reset_email(to_email: str, display_name: str, code: str, language: str = "tr") -> str:
    provider, _ = send_password_reset_email_detailed(to_email, display_name, code, language)
    return provider
