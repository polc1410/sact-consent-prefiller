# Changelog

Version numbers follow `major.minor.patch`. Until the tool has been reviewed by CRUK and Guy's and St Thomas' it stays below 1.0.

- **An even last number is a stable version** (0.1.2, 0.1.4): for use in clinic.
- **An odd last number is a development build** (0.1.1, 0.1.3): where the next stable version is worked on, for testing. It shows "(development)" next to the version. For example, 0.1.1 becomes stable 0.1.2 when released.

Security fixes are marked **Security**.

## 0.1.5 (development, to be released as 0.1.6)

- **Patient safety:** if pasted text contains more than one patient (for example an EPR's recent patients list as well as the open patient's banner), nothing is filled in and a red message names the patients found. Previously the first name and the only NHS number could come from different patients. Applies to the paste box and the clipboard fill-in. (#10)
- Reads banners that give the surname first and the title after the names, e.g. "EXAMPLE-SAMPLE JANE Ms gender female Born 15/06/1974 … NHS 999 999 9999". Previously the title ended up in the first name. (#10)

## 0.1.4 – 2026-12-30

Stable version (developed as 0.1.3). Less paper, and works with more of CRUK's forms.

- Older-format forms (e.g. Bendamustine – Rituximab for CLL): the guidance page is now recognised when its heading is split over two lines, and the version and review date are read from "Date of issue and version:" footers and from footers with small slips ("June--25", "Oct -27", no colon, month in full). Empty pages after the guidance page are left out with it. Checked against every form on CRUK's list: all 532 regimen forms now have the guidance page found and the version read. (#8)
- Says what the tool stores on the computer (README, landing page and Settings), and adds "Clear all my settings from this computer" to Settings. (#5)
- Leaves out the "Guidance for health professionals" page (on by default), with a note at the foot of the page before: "The next page (Guidance for health professionals) has been omitted intentionally to save printing costs. It can be accessed at:" and the form's own CRUK address (or cruk.org/sact_consent for a form opened from a file). (#2)
- Starts each patient information leaflet on a new sheet for double-sided printing (on by default), adding a plain blank page where needed. The PDF also asks the viewer for double-sided printing at full size; Adobe Acrobat and Reader use this, browsers' built-in viewers mostly don't, so double-sided may still need choosing in the print dialog. (#3)
- Fix: on some haematology forms (e.g. ATRA, Mitoxantrone, Hydroxycarbamide, High dose Cytarabine and Amsacrine, Midostaurin) the Health professional details were left blank, because the left-hand heading "The following written information has been provided:" was read as part of the same line. On Midostaurin the consultant's job title is now written even though the form has no writing line for it. Checked on 33 forms: every field is found on all of them. (#6)
- Adds tests for the printing options and for clearing settings.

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
