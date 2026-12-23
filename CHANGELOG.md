# Changelog

Version numbers follow `major.minor.patch`. Until the tool has been reviewed by CRUK and Guy's and St Thomas' it stays below 1.0.

- **Even minor numbers are stable** (0.2.x, 0.4.x): for use in clinic.
- **Odd minor numbers are development builds** (0.1.x, 0.3.x): for testing. They show "(development)" next to the version.

Security fixes are marked **Security**.

## 0.1.1 (development) – 2026-12-23

- Shows its version number in the header, footer and Settings, with the build date. Personal pre-configured copies say "personal copy". (#4)
- Checks for a newer version when it opens, by reading one small file (`version.json`) from the tool's GitHub site. Stable copies are only told about stable versions. A copy older than the latest security fix shows a red banner. Nothing about the user or patients is sent, and it fails silently when offline or blocked. It can be turned off in Settings. (#4)
- Writes the tool name and version into each filled PDF's properties (Producer and Creator), so it can be seen which version filled a form. Nothing extra is printed. (#4)
- Adds this changelog.

## 0.1.0 (development) – 2026-12-22

First numbered version: everything up to this point.

- **Security:** opens every PDF with PDF.js's `isEvalSupported` turned off. Before this, a specially made PDF could run code in the page holding patient details (CVE-2024-4367).
- Tick boxes beside the CRUK patient information pages add them after the consent form, so one print gives the patient everything, and tick the form's "Information leaflet" box.
- Reads form footers that have no "Review date:" label.
- GitHub Pages landing page.
- Earlier, unnumbered work: filling the hospital, consultant, patient and health professional details; the live CRUK form picker; EPR clipboard reading; tick, strike-through and typing on the form; tick-all; CRUK patient information links; digital signature box; delegated consent and haematologists; no-warranty notice; clipboard permission fix.
