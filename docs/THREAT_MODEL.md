# SAJAG AI — 6-Pillar Indian Fraud Threat Model

SAJAG AI models the highest-impact digital fraud patterns affecting Indian households, taxpayers, senior citizens (60+), and students—mapping each pattern to verifiable official rules and rescue channels.

| Pillar | Common Lures & Vectors | Primary Triggers | Official Indian Rule / Verification | SAJAG Module(s) |
|---|---|---|---|---|
| **1. Digital Arrest** | Fake CBI, ED, TRAI, NCB, or Customs parcel threats; video-call isolation; "Supreme Court verification account" transfers | Fear, Authority | **Indian police/CBI never conduct Digital Arrests over phone or video calls.** Hang up immediately. | `EmergencyKit`, `ScamXRay`, `SAJAG_SCENARIOS` |
| **2. Fake ITR Refund** | SMS/email promising tax refunds on `.com`/`.org`/`.example` or hyphenated `-gov.in` domains; fake Section 245 notices | Greed, Authority, Urgency | Official Indian government portals strictly **end in `.gov.in` or `.nic.in`** (e.g., `incometax.gov.in`, `parivahan.gov.in`). | `PortalVerifier`, `ScamXRay`, `safety.js` |
| **3. Lookalike RTI (> ₹10 Fee)** | Private lookalike sites mimicking RTI filing and charging `₹200`, `₹500`, or `₹1,000` processing fees | Authority, Urgency | **Official Central RTI fee is only `₹10` on `rtionline.gov.in` (free for BPL).** | `PortalVerifier`, `ScamXRay`, `safety.js` |
| **4. WhatsApp `.apk` Malware** | `Shubh_Vivah_Invitation.apk`, `Parivahan_EChallan.apk`, reward `.apk` files; remote screen-share apps (`AnyDesk`, `TeamViewer`, `RustDesk`) | Fear, Greed, Urgency | Wedding cards, challans, and bills are **never `.apk` files**. Never grant `READ_SMS`, `Accessibility`, or `Device Admin` to chat attachments. | `ApkTrapLab`, `ScamXRay`, `EmergencyKit`, `safety.js` |
| **5. UPI / QR & Autopay Traps** | "Scan QR / accept collect request / enter UPI PIN to receive cashback"; spoofed personal SMS credit alerts; `₹1` KYC Autopay mandates | Greed, Urgency | **UPI PIN is ONLY for sending money — never for receiving.** Always read recurring Mandate / Frequency fine print and check your real bank app balance. | `UpiSandbox`, `TrapOps`, `SAJAG_SCENARIOS` |
| **6. AI Voice-Clone Distress Scams** | Panic calls imitating a child/grandchild ("accident / hospital / urgent UPI now, don't tell Mom") | Fear, Urgency | Agree on an offline **Secret Family Safe-Word**. Always hang up and call back directly on the family member's saved phone number. | `FamilyShield`, `SAJAG_SCENARIOS` |

*(Supplementary youth & marketplace traps—Telegram YouTube-like prepaid tasks, fake WFH deposits, BGMI/Free Fire free UC phishing, and fake search-ad flight refund helplines—are also covered in `src/data.js` and `GovRadar.jsx`.)*

---

## Official Indian Rescue & Verification Channels

| Channel | Address / Number | Use Case |
|---|---|---|
| **National Cyber Crime Helpline** | **1930** (24×7) | Immediate **Golden Hour** (first 60 minutes) bank fund-freeze request |
| **National Cyber Crime Portal** | `https://cybercrime.gov.in` | Formal online complaint filing & acknowledgement tracking |
| **Sanchar Saathi (Chakshu & TAFCOP)** | `https://sancharsaathi.gov.in` | Report suspected fraud calls/SMS & check SIM connections issued in your name |
| **RBI Sachet** | `https://sachet.rbi.org.in` | Report unauthorized financial schemes & verify regulated entities |
| **Official Civic Portals** | `incometax.gov.in`, `rtionline.gov.in`, `parivahan.gov.in`, `uidai.gov.in`, `epfindia.gov.in`, `digilocker.gov.in` | Always navigate directly or copy verified URLs—never trust SMS links |

---

## Psychological Vulnerability Mapping

Behavioral telemetry aggregates only anonymized counts across four triggers (no PII):
- **`fear`** — Threats of arrest, legal action, account freeze, or medical emergency.
- **`greed`** — Cashback, lottery prizes, inflated refunds, free gaming currency, or guaranteed task payouts.
- **`urgency`** — 2-minute countdowns, same-night power/SIM cutoffs, and "don't check with family" pressure.
- **`authority`** — Impersonated CBI, ED, TRAI, Customs, tax officers, bank tech desks, or corporate HR.
