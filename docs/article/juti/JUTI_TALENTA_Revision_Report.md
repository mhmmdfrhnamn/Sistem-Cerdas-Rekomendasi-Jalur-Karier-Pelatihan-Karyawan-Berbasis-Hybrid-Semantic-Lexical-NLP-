# JUTI Manuscript Comprehensive Academic Revision Report

**Revised Manuscript:** `docs/article/juti/JUTI_TALENTA_Revised_Manuscript.docx`  
**Original Manuscript:** `docs/article/juti/JUTI_Manuscript_TALENTA_Flutter_Performance.docx`  
**Target Journal:** *JUTI: Jurnal Ilmiah Teknologi Informasi*  
**Author:** Muhammad Farhan Amien (ORCID: `0009-0006-5748-3068`, Universitas Islam Madura)

---

## 1. Summary of Critical Scientific & Technical Corrections

| Area | Problem Found in Original Manuscript | Correction Applied in Revised Manuscript |
| :--- | :--- | :--- |
| **Author Metadata** | Placeholder name (`Muhammad`), dummy ORCID (`0000-0000-0000-0000`), placeholder affiliation & email (`[author_email@institution.ac.id]`). | Updated consistently across Page 1, even-page running headers (`M. F. Amien`), CRediT statement, and Acknowledgments to **Muhammad Farhan Amien**, ORCID `0009-0006-5748-3068`, Informatics Engineering Study Program, Faculty of Engineering, Universitas Islam Madura, Pamekasan, Indonesia (`farhanexcellentz17@gmail.com`). |
| **Connection Pooling Formula (Section 3.3 & Table III)** | Equation `(3)` defined `S_pool = (1 - T_pooled / T_unpooled) × 100%`, conflating **percentage time reduction** (`70.0%`) with **speedup ratio** (`3.33×`). | Split into two distinct, mathematically exact equations: **(3) Time Reduction** `R_time = (1 - T_pooled / T_unpooled) × 100%` (`70.0%`) and **(4) Speedup Ratio** `S_pool = T_unpooled / T_pooled` (`3.33×`). Updated Table III columns and Section 4.2/5 terminology to match. |
| **Unsupported 4G/5G & Energy Claims (Section 4.2)** | Asserted that 4G/5G RTT (`40–120 ms`), TLS 1.3 handshake overhead, and mobile radio energy consumption yield larger absolute savings in production networks despite zero cellular or power measurements. | Removed unsupported cellular RTT, TLS, and energy claims. Explicitly clarified that measurements reflect **local loopback HTTP/1.1 connection reuse only**, and real-world Wi-Fi/cellular latency and energy impacts require dedicated physical-device field experiments. |
| **O(1) Payload Complexity Claim (Section 4.1)** | Stated that pagination *"maintains a constant O(1) payload footprint,"* which could be misread as implying constant-time database execution. | Replaced with precise wording: *"server-side pagination with a fixed page size of 20 records maintains a relatively bounded response payload (5.23 KB to 5.25 KB) as the total dataset size increases,"* and explicitly distinguished bounded response payloads from SQL `COUNT(*)` and `OFFSET`/`LIMIT` query complexity. |
| **Research Questions (Section 1 & Section 5)** | Introduction listed contributions without explicit research questions linking the study design to the findings. | Added explicit **RQ1, RQ2, and RQ3** in Section 1, aligned Section 4.1–4.3 subsections directly to RQ1–RQ3, and answered each RQ explicitly in Section 5 (Conclusion). |
| **Related Work & Table I (Section 2)** | Table I assigned unverified `"Not evaluated"` / `"Conceptual"` labels and split awkwardly across pages 2–3. | Rewrote Section 2 as a cohesive thematic synthesis. Rebuilt **Table I** to state each reference's actual primary domain, technique, and scope limitation, and applied `cantSplit` + `keep_with_next` so Table I stays together cleanly. |
| **Experimental Methodology Transparency (Section 3.5 & 4.5)** | Lacked exact software versions, warm-up/P95 calculation details, explicit distinction between empirical HTTP benchmarks vs. analytical debounce modeling, and disclosure that pooling was measured via `requests.Session` on loopback. | Added verified environment versions (`Windows 11 10.0.26300`, `Python 3.14.0`, `FastAPI 0.141.1`, `Uvicorn 0.53.0`, `SQLAlchemy 2.0.54`, `SQLite 3.50.4`, `requests 2.34.2`, `Flutter 3.38.3`), exact warm-up/iteration/P95 methodology from `run_article_benchmark.py`, explicit disclosure of the analytical debounce model, and an `[AUTHOR VERIFICATION REQUIRED]` placeholder for unlogged CPU/RAM hardware. |
| **Editorial Placeholders** | Contained raw `Volume x, Number x, January 202x`, `Received: xxx`, `DOI: ...aXXXX`. | Replaced with clearly labeled editor-controlled fields (`[Editor: Volume, Number, Month Year, Pages]`, `[Editor: Assigned upon acceptance]`, `[Editor]`) per JUTI submission workflow. |

---

## 2. Reference & Citation Audit Results (`[1]`–`[16]`)

| Ref | Original Entry | Audit Verdict | Action Taken |
| :---: | :--- | :--- | :--- |
| `[1]` | Google LLC, Flutter Architectural Overview | Verified official documentation | Retained (removed unverified static year `2024` for evergreen docs) |
| `[2]` | E. Windmill, *Flutter in Action*, Manning, 2020 | Verified real publication | Retained |
| `[3]` | S. Xanthopoulos & S. Xinogalos, BCI 2013, pp. 213–220 | Verified real publication (Sep. 2013, Thessaloniki) | Retained with verified month (`Sep. 2013`) |
| `[4]` | A. Biørn-Hansen et al., WEBIST 2017, pp. 344–351 | Verified real publication (Apr. 2017, Porto) | Retained with verified month (`Apr. 2017`) |
| `[5]` | A. Biørn-Hansen et al., *Empir. Softw. Eng.*, 2020 | **Incomplete metadata:** Missing 5th author (`G. Ghinea`), wrong author order, missing issue `no. 4` and DOI | Corrected to `A. Biørn-Hansen, C. Rieger, T.-M. Grønli, T. A. Majchrzak, and G. Ghinea`, `vol. 25, no. 4, pp. 2997–3040, Jul. 2020, doi: 10.1007/s10664-020-09827-6` |
| `[6]` | M. Masse, *REST API Design Rulebook*, O'Reilly, 2011 | Verified real publication | Retained |
| `[7]` | L. Richardson & M. Amundsen, *RESTful Web APIs*, O'Reilly, 2013 | Verified real publication | Retained |
| `[8]` | R. Fielding, M. Nottingham & J. Reschke, *IETF RFC 9112*, Jun. 2022 | Verified official IETF standard | Retained |
| `[9]` | Dart Team, `package:http` on `pub.dev` | Verified official documentation | Retained (evergreen URL) |
| `[10]` | I. Grigorik, *High Performance Browser Networking*, O'Reilly, 2013 | Verified real publication | Retained |
| `[11]` | **B. Billman, "Skeleton screens 101," NN/g, 2020** | **ERRONEOUS AUTHOR & YEAR:** The actual NN/g article *Skeleton Screens 101* is authored by **Samhita Tankala** (Jun. 4, 2023) | Corrected to **S. Tankala, "Skeleton Screens 101," Nielsen Norman Group, Jun. 4, 2023** |
| `[12]` | Google LLC, Testing Flutter apps | Verified official documentation | Retained |
| `[13]` | S. Ramírez, FastAPI Documentation | Verified official documentation | Retained |
| `[14]` | M. Bayer, SQLAlchemy 2.0 Documentation | Verified official documentation | Retained |
| `[15]` | M. Winand, *SQL Performance Explained*, 2012 | Verified real publication | Retained |
| `[16]` | **W. Hu, Y. Wu & L. Gao, "Caching strategies for data-intensive mobile applications: A survey," IEEE COMST, 2020** | **UNVERIFIABLE / NON-EXISTENT:** No verbatim IEEE COMST 2020 paper with this title/author set exists | Replaced with verified real IEEE COMST survey: **J. Yao, T. Han, and N. Ansari, "On Mobile Edge Caching," *IEEE Commun. Surveys Tuts.*, vol. 21, no. 3, pp. 2525–2553, 3rd Quart. 2019, doi: 10.1109/COMST.2019.2908280** |

---

## 3. Preserved Original Experimental Findings (Zero Alteration)
All measured values were cross-checked against `scratch/benchmark_results.json` and preserved identically:
- Dataset scales: `N = 36, 100, 500, 1,000`
- At `N = 1,000`: Full fetch `254.39 KB` (`30.47 ms` mean / `75.44 ms` P95) vs. Paginated `5.23 KB` (`6.72 ms` mean / `7.30 ms` P95) → **97.9%** payload reduction, **77.9%** mean latency reduction.
- Connection pooling (`50` requests at `N = 500`): Unpooled `1,161.24 ms` (`23.22 ms` mean / `32.70 ms` P95) vs. Persistent `348.74 ms` (`6.97 ms` mean / `8.53 ms` P95) → **70.0%** time reduction (`R_time`), **3.33×** speedup ratio (`S_pool`).
- Debounced search (`320 ms` analytical model): `"SQL"` `66.7%`, `"Python"` `83.3%`, `"Kubernetes"` `90.0%`, `"Backend Dev"` `90.9%`.
- Automated verification: `flutter analyze` `0 issues`, `flutter test` `22/22 passed`, backend `pytest` `13/13 passed`, narrow viewport `360 × 740 px` (`0 overflow`), release APK `48.9 MB`.

---

## 4. Formatting & Layout Verification
- **Template Alignment:** Matches the **official 2026 JUTI single-column Word template** uploaded by the author (`© 2026 The Authors`, `v23i1`), including 2-column `ARTICLE INFO` + `ABSTRACT` box on Page 1, 5 alphabetically ordered keywords on separate lines, 232-word abstract (within JUTI's 150–250 word limit), running headers, and all 5 mandatory end-matter declarations.
- **Note on Column Layout:** Older JUTI templates (circa 2018–2022) used two-column body text, whereas the current 2026 JUTI template provided by the author is single-column. Verify on the JUTI OJS portal before upload whether the current submission cycle requires the 2026 single-column template (already matched).
