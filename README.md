# SACT consent pre-filler

**Use it now: https://polc1410.github.io/sact-consent-prefiller/**

A single web page that fills in the **national CRUK regimen-specific SACT consent forms** for you, so less clinic time goes on writing the same details by hand.

It opens the current official form straight from CRUK, adds the details you'd otherwise write by hand, and gives you a PDF to print, or to sign digitally and send to the chemotherapy unit.

> This is an independent tool. It is not produced or endorsed by Cancer Research UK, Guy's and St Thomas' NHS Foundation Trust or the UK SACT Board. The consent forms are theirs; this repository contains none of them and never changes their content.

## What it does

- **Always the current form.** "Browse CRUK forms…" reads the live list on [cruk.org/sact_consent](https://cruk.org/sact_consent) (about 550 forms), with search, tumour-group filter and favourites. It tells you when a form has a new version since you last used it, and warns when a form is past its review date.
- **Your details, once.** Your name and job title, your consultants (oncologists / haematologists) and the hospital/Trust for each chemo unit are set up once in Settings and filled in automatically. For delegated consent the Responsible consultant box holds the consultant and your name goes in Health professional details; if you take consent in your own right you can choose to appear side by side with the consultant.
- **Patient details from your EPR.** Copy the patient banner in the EPR and switch back: the page reads the clipboard (with your permission) and picks out name, date of birth and NHS number (with a check-digit test) for you to confirm. Or leave it blank and use addressograph labels.
- **Tick boxes.** Click a box once to tick, twice to strike the item through (e.g. fertility items that don't apply), three times to clear. Double-click a single word to strike it through, for "\*delete as appropriate" choices; double-click again to restore it. One button ticks every side effect and the "I have discussed…" statements; you can then untick or strike individual items.
- **Typing on the form.** Click any blank writing line on the preview to type on it (long text runs onto the next line). Special requirements (e.g. height, weight, when treatment is booked) wrap across their lines.
- **Patient information.** Finds the matching CRUK patient information page(s) for the regimen, either a regimen page or one per drug. Tick a page and its text is fetched from CRUK and added as extra pages after the consent form, so one print gives the patient everything; ticking also ticks the form's "Information leaflet" box. Each added page names its CRUK source and print date.
- **Less paper.** The "Guidance for health professionals" page is left out by default, with a note on the page before saying where to read it. Patient information leaflets start on a new sheet when printing double-sided. Both can be turned off under the Download button.
- **Ready for a digital signature.** Everything is drawn into the page itself, and an empty signature box is placed on the health professional's "Signed" line. Signing in Adobe with a digital ID then seals the document.

## Privacy and safety

- It is one HTML file that runs entirely in the browser. There is no server and no account.
- It downloads from CRUK: the list of forms, the forms themselves, the drug A–Z and patient information pages. When it opens it also reads one small file from this project's GitHub site to see whether a newer version exists (this can be turned off in Settings). Nothing is uploaded, and nothing about you or your patients is sent.
- Patient details are never stored. They are cleared by "New patient" or when another form is loaded. Only your own settings are kept, in the browser on that computer: see [What this tool stores on this computer](#what-this-tool-stores-on-this-computer).
- It finds each field by reading the form's printed labels rather than fixed positions, so it copes with different regimens and new versions. If it can't find a field it says so and leaves it blank rather than guessing. **Always look over the filled form before use.**
- Ticks and clinical judgement remain the clinician's. The "tick them all" button is a convenience, not a substitute for the discussion it records.
- Before using it for electronic sending or signing, check your organisation's consent and information governance policies and the [UK SACT Board / CRUK guidance on electronic consent](https://cruk.org/sact_consent).

## What this tool stores on this computer

| What | Where in the browser | Personal data? |
|---|---|---|
| Your settings: name and job title, consultants, chemo units (name, Trust, contact), favourites, form versions seen, on/off options | `localStorage`, key `sactConsentPrefill.v2` | Yes: staff details you entered |
| Copy of CRUK's form list | `localStorage`, key `sactConsentPrefill.crukList` | No |
| Copy of CRUK's drug A–Z list | `localStorage`, key `sactConsentPrefill.piList` | No |
| The forms folder you chose, if any | IndexedDB database `sactConsentPrefill` | No |
| **Patient details** | **Not stored.** Held in the page's memory only; cleared by "New patient", another form, or closing the page | – |

- No cookies, tracking or analytics. Nothing is uploaded. The tool contacts only Cancer Research UK (form list, forms, drug A–Z, patient information pages) and, for the version check, this project's GitHub site, which is sent nothing about you or your patients and can be turned off in Settings.
- The author never receives any data. What is entered stays in that browser, and the person or organisation using the tool is responsible for it, as with any local software.
- This storage only remembers what the user typed in so it can be filled in for them. It appears to fall within the "strictly necessary" exemption of PECR (the UK's cookie rules), so no consent banner is used. Your IG team or DPO should confirm this for your organisation.
- **Moving between computers:** settings are kept under your own login. Whether they follow you to another PC depends on how your organisation sets up browser profiles; if not, use Export/Import in Settings. Only where a shared or generic login is used could someone else see them (staff details, never patient details).
- **Clearing it:** Settings → "Clear all my settings from this computer" removes all of the above.
- **Hosted copies:** browsers share storage between pages at the same site. Every GitHub Pages site under `polc1410.github.io` counts as one site, so another page published there could read these settings. A copy hosted on an NHS intranet or its own domain avoids this.

## Using it

1. Open it at **https://polc1410.github.io/sact-consent-prefiller/**, or download [`dist/sact-consent-prefiller.html`](dist/sact-consent-prefiller.html) and open it in Edge or Chrome. It can also be hosted on an intranet.
2. Open **Settings** and add your name and job title, your consultants and your chemo units (hospital and Trust name; the patient contact line is optional).
3. **Browse CRUK forms…**, pick a form, choose the oncologist and unit, paste the patient details, click boxes and lines as needed, then **Download PDF** or **Open to print**.

Settings can be exported and imported to move them between PCs. If CRUK can't be reached, you can still choose a folder of forms or drop a PDF onto the page.

### Your own pre-configured copy

To hand colleagues a copy with your team already set up, copy `personal-defaults.example.js` to `my-defaults.local.js` (ignored by git), edit it, and run:

```
npm install
node src/build.js --personal my-defaults.local.js my-prefiller.html
```

## Building and testing

```
npm install
npm run build        # writes dist/sact-consent-prefiller.html
npm test             # update-check test (offline), then live CRUK forms: fills CAPOX, a breast form and two haematology forms,
                     # strikes words on Abemaciclib, and checks the printing options on Bevacizumab CAPOX
                     # (needs Chromium: npx playwright install chromium)
```

`src/template.html` is the whole app; `src/build.js` inlines [pdf-lib](https://pdf-lib.js.org/) (to write the PDF) and [PDF.js](https://mozilla.github.io/pdf.js/) (to read and preview it) so the result is a single offline-capable file. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Versions and updates

The version is shown in the header and footer. Below 1.0 until reviewed by CRUK and Guy's and St Thomas'. **An even last number is a stable version** (0.1.2, 0.1.4) for use in clinic; **an odd last number is a development build** (0.1.1, 0.1.3), shown as "development", where the next stable version is worked on. See [CHANGELOG.md](CHANGELOG.md).

When it opens, the tool reads [`version.json`](version.json) from the `main` branch, via GitHub Pages (or raw.githubusercontent.com if Pages can't be reached) and shows a banner if a newer version is available; red if the copy is older than the latest security fix. Stable copies only hear about stable releases. Each filled PDF records the tool version in its document properties (Producer/Creator).

To release a version: set `version` in `package.json`, run `npm run build`, add a CHANGELOG entry, update `version.json` (`stable` or `development`, and `security` if it fixes a security problem), then merge to `main` and tag it (`v0.1.2`). Work in progress lives on other branches (e.g. `main-0.1.1`); `main` is the only source for the update check and its download links, so a version is only announced once it is on `main`.

## No warranty

This tool is provided as is, without warranty of any kind, and the licence excludes liability. It depends on the layout of CRUK's consent forms and of the CRUK web pages it reads, which may change at any time without notice and could stop parts of it working or, in principle, put text in the wrong place. The person completing the form remains responsible for it: always check the completed form before use.

## Known limitations

- It depends on the layout of the CRUK forms and the CRUK web pages. A redesign could need an update; the tool reports what it couldn't find rather than filling the wrong place.
- Patient information matching covers about 88% of current regimens fully or partly. The rest are mostly drugs without a CRUK patient page; check the links match the regimen.
- Added patient information pages are a plain-text reprint of the CRUK web page: pictures and web links are left out. CRUK's own page is always the reference.
- The EPR parser is a best guess at common banner formats.

## Licence

Copyright 2026 Calum Polwart. Free for noncommercial use under the [PolyForm Noncommercial License 1.0.0](LICENSE.md), which expressly includes NHS and other public health organisations, charities and government bodies, whatever the purpose of their use.

There may be wider uses, including commercial ones, that don't require payment and may be granted on request: open an issue to ask. See [NOTICE.md](NOTICE.md).
