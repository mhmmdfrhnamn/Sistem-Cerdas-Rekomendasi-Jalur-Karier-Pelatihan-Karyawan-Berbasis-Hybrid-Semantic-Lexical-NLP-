# Author Verification Checklist Before JUTI Submission

**Manuscript:** `docs/article/juti/JUTI_TALENTA_Revised_Manuscript.docx`  
**Author:** Muhammad Farhan Amien (`farhanexcellentz17@gmail.com`)

Please review and confirm each item below before uploading to the JUTI OJS submission portal:

---

## 1. Mandatory Placeholders to Complete
- [ ] **Hardware Specifications (Section 3.5):** Replace `[AUTHOR VERIFICATION REQUIRED: Insert exact CPU model and RAM capacity of the test workstation]` with the exact processor model and installed RAM of your laptop (e.g., check `Settings → System → About` in Windows 11).
- [ ] **Co-Author / Academic Advisor (Optional):** Confirm whether your Mobile Programming lecturer should be listed as a second author (and if so, add their full name, ORCID, affiliation, and CRediT role).
- [ ] **ORCID Hyperlink:** Verify that `0009-0006-5748-3068` resolves to your active ORCID profile and optionally hyperlink it in Word.

## 2. Scientific & Methodological Confirmations
- [ ] **Pooling Benchmark Proxy Disclosure (Section 3.5 & 4.5):** Confirm you are comfortable with the honest disclosure that the 50-request keep-alive benchmark was measured using Python `requests.Session` against FastAPI on local loopback (modeling HTTP/1.1 keep-alive reuse equivalent to Dart's persistent `http.Client`), rather than profiling Dart on a physical Android phone.
- [ ] **Analytical Debounce Model (Section 3.5 & 4.3):** Confirm that Table IV is accurately described as an analytical continuous-typing model (inter-keystroke interval < 320 ms) rather than multi-user telemetry.
- [ ] **Exact Numerical Preservation:** Spot-check that all reported figures (`254.39 KB → 5.23 KB`, `97.9%`, `30.47 ms → 6.72 ms`, `77.9%`, `1,161.24 ms → 348.74 ms`, `70.0%` time reduction, `3.33×` speedup, `22/22` Flutter tests, `13/13` backend tests, `48.9 MB` APK) match your local run logs.

## 3. JUTI Submission & Editorial Compliance
- [ ] **Minimum Page Length:** Verify the final `.docx` remains **≥ 9 pages** in Microsoft Word after filling in the CPU/RAM hardware placeholder.
- [ ] **Current Official Template Version:** Confirm on the official JUTI OJS website (`https://juti.if.its.ac.id/`) that the 2026 single-column template (which this `.docx` matches) is the active template for your target issue.
- [ ] **Separate Figure Uploads (JUTI Section 6.10):** Keep the 4 standalone 300-DPI PNG files (`muham1.png`–`muham4.png` in `docs/article/juti/figures/`) ready in case OJS requests separate high-resolution figure uploads. *(Note: JUTI Section 6.10 names figures after the first 5 letters of the author's **last name** — for **Amien**, rename `muham1.png`–`muham4.png` to `amien1.png`–`amien4.png` if submitting separate figure files).*
- [ ] **Repository Accessibility (Data Availability):** Confirm that your GitHub repository is set to **Public** (or update the Data Availability statement to *"available from the corresponding author upon reasonable request"* if kept Private).
- [ ] **Similarity / Plagiarism Check:** Run Turnitin / iThenticate prior to submission (JUTI typically requires similarity below 15–20% excluding references).
- [ ] **Generative AI Declaration:** Confirm that the *Declaration of generative AI and AI-assisted technologies in the writing process* accurately reflects your usage and complies with your institution's policy.
