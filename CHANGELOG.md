# Changelog

Version numbers follow `major.minor.patch`. Until the tool has been reviewed by CRUK and Guy's and St Thomas' it stays below 1.0.

- **An even last number is a stable version** (0.1.2, 0.1.4): for use in clinic.
- **An odd last number is a development build** (0.1.1, 0.1.3): where the next stable version is worked on, for testing. It shows "(development)" next to the version. For example, 0.1.1 becomes stable 0.1.2 when released.

Security fixes are marked **Security**.

## 0.1.3 (development, to be released as 0.1.4)

- Fix: on some haematology forms (e.g. ATRA, Mitoxantrone, Hydroxycarbamide, High dose Cytarabine and Amsacrine, Midostaurin) the Health professional details were left blank, because the left-hand heading "The following written information has been provided:" was read as part of the same line. On Midostaurin the consultant's job title is now written even though the form has no writing line for it. Checked on 33 forms: every field is found on all of them. (#6)
## 0.1.2 – 2026-12-30

First stable version (developed as 0.1.1).


- Shows its version number in the header, footer and Settings, with the build date. Personal pre-configured copies say "personal copy". (#4)
- Checks for a newer version when it opens, by reading one small file (`version.json`) from the tool's GitHub site. Stable copies are only told about stable versions. A copy older than the latest security fix shows a red banner. Nothing about the user or patients is sent, and it fails silently when offline or blocked. It can be turned off in Settings. (#4)
- Writes the tool name and version into each filled PDF's properties (Producer and Creator), so it can be seen which version filled a form. Nothing extra is printed. (#4)
- Adds this changelog, and tests for the update check and word strike-through (`npm test`).
- Double-click a word on the form to strike it through, for "\*delete as appropriate" choices such as Abemaciclib's "Letrozole\* or Anastrazole\* or Exemestane\*". Double-click again to restore it. Struck words are drawn into the page like ticks, and cleared by "Clear ticks & typing" or a new form. (#1)
- Odd/even now refers to the last number: 0.1.1 and 0.1.3 are development builds, 0.1.2 and 0.1.4 stable. (#4)

## 0.1.0 – 2026-12-22

First numbered version: everything up to this point.

- **Security:** opens every PDF with PDF.js's `isEvalSupported` turned off. Before this, a specially made PDF could run code in the page holding patient details (CVE-2024-4367).
- Tick boxes beside the CRUK patient information pages add them after the consent form, so one print gives the patient everything, and tick the form's "Information leaflet" box.
- Reads form footers that have no "Review date:" label.
- GitHub Pages landing page.
- Earlier, unnumbered work: filling the hospital, consultant, patient and health professional details; the live CRUK form picker; EPR clipboard reading; tick, strike-through and typing on the form; tick-all; CRUK patient information links; digital signature box; delegated consent and haematologists; no-warranty notice; clipboard permission fix.
