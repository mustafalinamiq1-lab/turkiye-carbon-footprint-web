"""CSV and Unicode-safe Turkish/English PDF report exporters."""

from __future__ import annotations

import csv
import io
from pathlib import Path

from ..engine.models import CalculationResult


def generate_csv_report(result: CalculationResult, language: str = "tr") -> bytes:
    """Export full per-item calculation breakdown, sources, and recommendations as UTF-8 CSV."""
    buf = io.StringIO()
    writer = csv.writer(buf)

    if language == "tr":
        writer.writerow(["KarbonTR — Kişisel Karbon Ayak İzi Raporu (Türkiye)"])
        writer.writerow(["Faktör Kayıt Versiyonu", result.registry_version])
        writer.writerow(["Aylık Toplam (kg CO2e)", f"{result.total_monthly_kg_co2e:.2f}"])
        writer.writerow(["Yıllık Toplam (t CO2e)", f"{result.total_annual_t_co2e:.4f}"])
        writer.writerow(
            [
                "Belirsizlik Aralığı RSS (t CO2e/yıl)",
                f"{result.rss_low_annual_t_co2e:.4f} - {result.rss_high_annual_t_co2e:.4f}",
            ]
        )
        writer.writerow([])
        writer.writerow(
            [
                "Kategori",
                "Kalem",
                "Yıllık Aktivite",
                "Birim",
                "Faktör ID",
                "Faktör Değeri",
                "Faktör Birimi",
                "Yıllık kg CO2e",
                "Düşük kg CO2e",
                "Yüksek kg CO2e",
                "Belirsizlik Sınıfı",
                "Yıl",
                "Kaynak",
                "Formül",
            ]
        )
    else:
        writer.writerow(["KarbonTR — Personal Carbon Footprint Report (Türkiye)"])
        writer.writerow(["Factor Registry Version", result.registry_version])
        writer.writerow(["Monthly Total (kg CO2e)", f"{result.total_monthly_kg_co2e:.2f}"])
        writer.writerow(["Annual Total (t CO2e)", f"{result.total_annual_t_co2e:.4f}"])
        writer.writerow(
            [
                "Uncertainty Range RSS (t CO2e/yr)",
                f"{result.rss_low_annual_t_co2e:.4f} - {result.rss_high_annual_t_co2e:.4f}",
            ]
        )
        writer.writerow([])
        writer.writerow(
            [
                "Category",
                "Item",
                "Annual Activity",
                "Unit",
                "Factor ID",
                "Factor Value",
                "Factor Unit",
                "Annual kg CO2e",
                "Low kg CO2e",
                "High kg CO2e",
                "Uncertainty Class",
                "Year",
                "Source",
                "Formula",
            ]
        )

    for item in result.breakdown:
        writer.writerow(
            [
                item.category,
                item.label_tr if language == "tr" else item.label_en,
                item.activity_value_annual,
                item.activity_unit,
                item.factor_id,
                item.factor_value,
                item.factor_unit,
                item.annual_kg_co2e,
                item.low_annual_kg_co2e,
                item.high_annual_kg_co2e,
                item.uncertainty_class,
                item.factor_year,
                item.factor_source,
                item.formula,
            ]
        )

    writer.writerow([])
    if language == "tr":
        writer.writerow(["Tasarrufa Göre Sıralı Azaltım Önerileri"])
        writer.writerow(
            ["Öneri", "Kategori", "Tahmini Tasarruf (t CO2e/yıl)", "Toplamda Pay (%)", "Kaynak"]
        )
    else:
        writer.writerow(["Savings-Ranked Reduction Recommendations"])
        writer.writerow(
            ["Action", "Category", "Estimated Saving (t CO2e/yr)", "Share of Total (%)", "Source"]
        )

    for rec in result.recommendations:
        writer.writerow(
            [
                rec.title_tr if language == "tr" else rec.title_en,
                rec.category,
                rec.estimated_saving_t_co2e_year,
                rec.percent_of_total,
                rec.source,
            ]
        )

    return ("\ufeff" + buf.getvalue()).encode("utf-8")


def _register_unicode_fonts() -> tuple[str, str]:
    """Register a Turkish-capable TrueType font pair (bundled first for Vercel Linux, then OS fallback)."""
    from reportlab.pdfbase import pdfmetrics
    from reportlab.pdfbase.ttfonts import TTFont

    bundled_dir = Path(__file__).resolve().parent.parent / "assets" / "fonts"
    candidates = [
        (
            bundled_dir / "DejaVuSans.ttf",
            bundled_dir / "DejaVuSans-Bold.ttf",
            "KarbonTRReg",
            "KarbonTRBold",
        ),
        (
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"),
            "KarbonTRReg",
            "KarbonTRBold",
        ),
        (Path("C:/Windows/Fonts/arial.ttf"), Path("C:/Windows/Fonts/arialbd.ttf"), "KarbonTRReg", "KarbonTRBold"),
        (Path("C:/Windows/Fonts/segoeui.ttf"), Path("C:/Windows/Fonts/segoeuib.ttf"), "KarbonTRReg", "KarbonTRBold"),
    ]
    for reg_path, bold_path, reg_name, bold_name in candidates:
        if reg_path.is_file():
            try:
                if reg_name not in pdfmetrics.getRegisteredFontNames():
                    pdfmetrics.registerFont(TTFont(reg_name, str(reg_path)))
                if bold_path.is_file() and bold_name not in pdfmetrics.getRegisteredFontNames():
                    pdfmetrics.registerFont(TTFont(bold_name, str(bold_path)))
                return reg_name, bold_name if bold_path.is_file() else reg_name
            except Exception:
                continue
    return "Helvetica", "Helvetica-Bold"


def generate_pdf_report(result: CalculationResult, language: str = "tr") -> bytes:
    """Generate a publication-grade bilingual PDF report with full Turkish Unicode support."""
    from reportlab.lib import colors
    from reportlab.lib.pagesizes import A4
    from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
    from reportlab.lib.units import cm
    from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

    font_reg, font_bold = _register_unicode_fonts()
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=1.6 * cm,
        rightMargin=1.6 * cm,
        topMargin=1.6 * cm,
        bottomMargin=1.6 * cm,
    )
    base_styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "KTitle", parent=base_styles["Title"], fontName=font_bold, fontSize=17, textColor=colors.HexColor("#09090b")
    )
    h2_style = ParagraphStyle(
        "KH2", parent=base_styles["Heading2"], fontName=font_bold, fontSize=12, textColor=colors.HexColor("#059669"), spaceBefore=10
    )
    body_style = ParagraphStyle(
        "KBody", parent=base_styles["Normal"], fontName=font_reg, fontSize=9.2, leading=13, textColor=colors.HexColor("#27272a")
    )
    small_style = ParagraphStyle(
        "KSmall", parent=base_styles["Normal"], fontName=font_reg, fontSize=8, leading=10.5, textColor=colors.HexColor("#3f3f46")
    )

    is_tr = language == "tr"
    story = []

    title = (
        "KarbonTR — Kişisel Karbon Ayak İzi Raporu"
        if is_tr
        else "KarbonTR — Personal Carbon Footprint Report"
    )
    story.append(Paragraph(title, title_style))
    story.append(Spacer(1, 0.2 * cm))

    summary_html = (
        f"<b>Faktör Kayıt Versiyonu:</b> {result.registry_version} &nbsp;|&nbsp; "
        f"<b>Yıllık Toplam:</b> {result.total_annual_t_co2e:.2f} t CO₂e/yıl ({result.total_monthly_kg_co2e:.1f} kg/ay)<br/>"
        f"<b>Belirsizlik Bandı (RSS):</b> {result.rss_low_annual_t_co2e:.2f} – {result.rss_high_annual_t_co2e:.2f} t CO₂e/yıl &nbsp;|&nbsp; "
        f"<b>TR Ortalaması (6.4 t):</b> {result.benchmarks['vs_turkiye_avg_pct']:+.1f}% &nbsp;|&nbsp; "
        f"<b>Paris 2050 (2.0 t):</b> {result.benchmarks['vs_paris_target_ratio']}×"
        if is_tr
        else f"<b>Factor Registry Version:</b> {result.registry_version} &nbsp;|&nbsp; "
        f"<b>Annual Total:</b> {result.total_annual_t_co2e:.2f} t CO₂e/yr ({result.total_monthly_kg_co2e:.1f} kg/mo)<br/>"
        f"<b>Uncertainty Band (RSS):</b> {result.rss_low_annual_t_co2e:.2f} – {result.rss_high_annual_t_co2e:.2f} t CO₂e/yr &nbsp;|&nbsp; "
        f"<b>TR Avg (6.4 t):</b> {result.benchmarks['vs_turkiye_avg_pct']:+.1f}% &nbsp;|&nbsp; "
        f"<b>Paris 2050 (2.0 t):</b> {result.benchmarks['vs_paris_target_ratio']}×"
    )
    story.append(Paragraph(summary_html, body_style))
    story.append(Spacer(1, 0.4 * cm))

    # Category Summary Table
    story.append(Paragraph("Kategori Özeti" if is_tr else "Category Summary", h2_style))
    cat_names_tr = {
        "transport": "Ulaşım",
        "electricity": "Elektrik",
        "heating": "Isınma & Gaz",
        "diet": "Beslenme",
        "waste": "Atık",
    }
    cat_header = (
        ["Kategori", "Aylık (kg)", "Yıllık (t CO₂e)", "Belirsizlik (kg)", "Pay (%)"]
        if is_tr
        else ["Category", "Monthly (kg)", "Annual (t CO₂e)", "Uncertainty (kg)", "Share (%)"]
    )
    cat_rows = [cat_header]
    for c in result.categories:
        cat_rows.append(
            [
                cat_names_tr.get(c.category, c.category) if is_tr else c.category.capitalize(),
                f"{c.monthly_kg_co2e:.1f}",
                f"{c.annual_t_co2e:.3f}",
                f"{c.low_annual_kg_co2e:.0f} – {c.high_annual_kg_co2e:.0f}",
                f"{c.share_pct:.1f}%",
            ]
        )

    cat_table = Table(cat_rows, colWidths=[3.8 * cm, 2.8 * cm, 3.2 * cm, 4.8 * cm, 2.6 * cm])
    cat_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#18181b")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), font_bold),
                ("FONTNAME", (0, 1), (-1, -1), font_reg),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e4e4e7")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fafafa")]),
                ("PADDING", (0, 0), (-1, -1), 6),
            ]
        )
    )
    story.append(cat_table)
    story.append(Spacer(1, 0.45 * cm))

    # Top Ranked Recommendations
    story.append(
        Paragraph(
            "Tasarrufa Göre Sıralı Azaltım Önerileri"
            if is_tr
            else "Savings-Ranked Reduction Recommendations",
            h2_style,
        )
    )
    rec_rows = [
        ["Öneri", "Tasarruf (t/yıl)", "Pay (%)", "Kaynak"]
        if is_tr
        else ["Action", "Saving (t/yr)", "Share (%)", "Source"]
    ]
    for rec in result.recommendations[:6]:
        rec_rows.append(
            [
                Paragraph(rec.title_tr if is_tr else rec.title_en, small_style),
                f"-{rec.estimated_saving_t_co2e_year:.3f}",
                f"-{rec.percent_of_total:.1f}%",
                Paragraph(rec.source, small_style),
            ]
        )
    rec_table = Table(rec_rows, colWidths=[8.0 * cm, 2.8 * cm, 2.2 * cm, 4.2 * cm])
    rec_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#059669")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), font_bold),
                ("FONTNAME", (0, 1), (-1, -1), font_reg),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e4e4e7")),
                ("PADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(rec_table)
    story.append(Spacer(1, 0.45 * cm))

    # Per-Item Transparent Audit Summary
    story.append(
        Paragraph(
            "Şeffaf Hesaplama Dökümü (Formül ve Kaynaklar)"
            if is_tr
            else "Transparent Calculation Audit (Formulas & Sources)",
            h2_style,
        )
    )
    audit_rows = [
        ["Kalem", "Formül", "Yıllık (kg)", "Kaynak"]
        if is_tr
        else ["Item", "Formula", "Annual (kg)", "Source"]
    ]
    for item in result.breakdown:
        audit_rows.append(
            [
                Paragraph(item.label_tr if is_tr else item.label_en, small_style),
                Paragraph(item.formula, small_style),
                f"{item.annual_kg_co2e:.1f}",
                Paragraph(f"{item.factor_source} ({item.factor_year})", small_style),
            ]
        )
    audit_table = Table(audit_rows, colWidths=[4.5 * cm, 6.9 * cm, 2.2 * cm, 3.6 * cm])
    audit_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#27272a")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), font_bold),
                ("FONTNAME", (0, 1), (-1, -1), font_reg),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#e4e4e7")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fafafa")]),
                ("PADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    story.append(audit_table)

    doc.build(story)
    return buf.getvalue()
