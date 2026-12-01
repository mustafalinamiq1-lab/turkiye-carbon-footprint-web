# Usability Study Protocol (System Usability Scale — SUS & Recommendation Survey)

**Target (Contribution C6 & C4):**
- Sample size: **$n \ge 15$ volunteers** (recruited via university student/staff channels after Midterm review).
- Usability target: **Mean SUS $\ge 68$** (reported with mean, SD, and 95% confidence interval).
- Recommendation usefulness target: **$\ge 70\%$ of participants rate recommendations 4 or 5** on a 5-point Likert scale.

---

## 1. Session Procedure (10–15 Minutes per Participant)

1. **Briefing & Informed Consent (2 min):** Explain that this is an anonymous academic usability evaluation; no personally identifiable information (name, email, student ID) is recorded with survey answers.
2. **Task 1 — Baseline Calculation (4 min):** Ask the participant to calculate their own (or a provided sample household's) carbon footprint across all 5 categories using their preferred language (TR or EN), using either metered or TL bill mode.
3. **Task 2 — Transparency Inspection (2 min):** Ask the participant to locate the emission factor, source, and uncertainty range for their electricity consumption.
4. **Task 3 — What-If Simulation & Export (3 min):** Ask the participant to check at least two top-ranked recommendations in the What-If panel, observe the recalculated total, and export a CSV or PDF report.
5. **Post-Test Questionnaire (3 min):** Participant completes the 10-item SUS questionnaire plus 1 recommendation-usefulness question and optional open feedback.

---

## 2. Bilingual SUS Questionnaire (1 = Kesinlikle Katılmıyorum / Strongly Disagree ... 5 = Kesinlikle Katılıyorum / Strongly Agree)

| # | Türkçe İfade | English Statement |
| :-: | :--- | :--- |
| Q1 | Bu sistemi sık sık kullanmak isterdim. | I think that I would like to use this system frequently. |
| Q2 | Sistemi gereksiz yere karmaşık buldum. | I found the system unnecessarily complex. |
| Q3 | Sistemin kullanımının kolay olduğunu düşündüm. | I thought the system was easy to use. |
| Q4 | Bu sistemi kullanabilmek için teknik bir kişinin desteğine ihtiyaç duyacağımı düşünüyorum. | I think that I would need the support of a technical person to be able to use this system. |
| Q5 | Sistemdeki çeşitli işlevlerin iyi bütünleştirildiğini gördüm. | I found the various functions in this system were well integrated. |
| Q6 | Sistemde çok fazla tutarsızlık olduğunu düşündüm. | I thought there was too much inconsistency in this system. |
| Q7 | Çoğu insanın bu sistemi kullanmayı çok hızlı öğreneceğini tahmin ediyorum. | I would imagine that most people would learn to use this system very quickly. |
| Q8 | Sistemin kullanımını çok hantal/zahmetli buldum. | I found the system very cumbersome to use. |
| Q9 | Sistemi kullanırken kendimi çok güvende hissettim. | I felt very confident using the system. |
| Q10 | Bu sistemle devam etmeden önce çok şey öğrenmem gerekti. | I needed to learn a lot of things before I could get going with this system. |
| **R1** | **Tasarrufa göre sıralanmış azaltım önerilerini ve What-If simülatörünü ne kadar faydalı buldunuz? (1–5)** | **How useful did you find the savings-ranked reduction recommendations and What-If simulator? (1–5)** |

---

## 3. Data Recording & Statistical Analysis

Record anonymized responses in `benchmarks/sus_responses.csv`:
```csv
participant_id,q1,q2,q3,q4,q5,q6,q7,q8,q9,q10,rec_usefulness_1_to_5
P01,4,2,5,1,4,2,5,1,4,2,5
```

Run the included statistical analysis script:
```bash
python benchmarks/analyze_sus.py benchmarks/sus_responses.csv
```
