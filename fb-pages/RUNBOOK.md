# English Facebook pages: daily Reel (the «Ζώδια Σήμερα» method)

Nikos asked on 12/12/2026 to copy the «Ζώδια Σήμερα» method to his other pages: **one vertical Reel with music every day, scheduled natively on Facebook, plus follow invites to people who reacted.** He approved automatic posting without asking him first, same as Ζώδια Σήμερα / ΦΩΣ. Reports to him are in Greek, 1–2 lines.

Each page has its own scheduled task. A run handles **only its own page** (the page name is in the task prompt).

| key | Page (exact name in the profile switcher) | Audience | Reel goes out | Facebook URL |
|---|---|---|---|---|
| barcart | Bar Cart Daily | worldwide, English | 23:00 Athens | find via profile switcher |
| stoic | Greek Stoic Wisdom | US, English | 15:00 Athens | https://www.facebook.com/greekstoicwisdom/ |
| houston | Houston Hometown | Houston, English | 17:30 Houston time (= 01:30 Athens the next night) | find via profile switcher |
| oneiro | Ονειροκρίτης Σήμερα (Greek!) | Greeks, same audience as Ζώδια Σήμερα | 08:30 Athens | not created yet — see «oneiro» section |
| greece | Greece Every Morning | Greeks abroad, English | 17:00 Athens (photo posts at 08:00 are already scheduled to 8 Jan 2027, leave them alone) | find via profile switcher |

Business Suite asset ids are filled in `pages.json` on the first run (see step 5). Never post to the wrong page: before every upload confirm the page name in the Business Suite header.

## Tools
- Repo `kotetsi/fos-orthodox-media`, folder `fb-pages/`: `make_reel.py` (engine), this file, `pages.json`, `posted.json`, `examples/*.json`. Commit as `kotetsi <kotetsi@users.noreply.github.com>`, `git pull --rebase origin main` before `git -c push.negotiate=true push origin HEAD:main`. Touch only `fb-pages/`.
- Render: `python3 -I fb-pages/make_reel.py spec.json --frames DIR` (look at every PNG with Read) then `python3 -I fb-pages/make_reel.py spec.json /home/claude/work/<key>-<date>.mp4`. Always with music (the engine adds it). Work under /home/claude (not /tmp) so file_upload can reach the file.
- Browser: Claude in Chrome (load the mcp__claude-in-chrome__ tools with one ToolSearch, select_browser deviceId b0649a83-dc0f-400c-87c5-1b49ffbf16e0). If Chrome isn't connected, tell Nikos in one Greek line that Chrome (Browser 3) must be open on the laptop, and stop. Never type passwords; if Facebook asks to log in or verify, stop and tell him. Before using Chrome make sure no other task is driving it (if a tab is busy with another page's upload, wait 5 minutes and check again, max 3 times).
- File chooser in Business Suite: before clicking «Add video», run javascript that overrides HTMLInputElement.prototype.click so an input type=file doesn't open the OS dialog, then find «file input» and use file_upload.
- At the end switch the acting Facebook profile back to what it was at the start and close the tabs you opened.

## Look and feel (so posts don't all look AI-made — Nikos hates that)
- `look`: rotate 0 → 1 → 2 by day (use the next one after the last entry for this page in posted.json).
- Rotate the **format** too (table per page below); never the same format two days in a row.
- 3–5 scenes, short lines (≤ 34 characters per line on list/steps), natural plain English, no hype words ("unlock", "game-changer", "dive into", "in today's world"), no emoji inside the video. Max 2 emoji in the caption.
- Every Reel ends with an easy question or a reason to save/share (one-word answers, tag a friend, "save this").
- Caption: 1–3 short lines + the question + 3–5 hashtags. No links (no websites yet). Never "share or bad luck" bait.

## Facts (non-negotiable)
- Every fact, number, date, recipe measure and quote must be checked in the source named below (two sources for history facts). If you can't confirm it, don't use it. Write in your own words; the only verbatim text allowed is a public-domain quote translation.
- Record in posted.json the item you used (cocktail name, quote reference, fact, word) and never repeat one within 60 days.

### barcart — Bar Cart Daily
Formats (rotate): **Recipe** (most days) · **3-ingredient classic** · **Fix-it tip** (one technique: shaking vs stirring, dilution, chilling a glass, expressing a peel) · **Hosting** (batch a classic for 6, on Fri/Sat).
Recipes: only the official IBA spec from https://iba-world.com/iba-official-cocktails/ (measures in ml + oz, method, garnish exactly as IBA says); techniques: confirm on two reputable bar sources (e.g. Difford's Guide, Liquor.com, Imbibe). Use example `examples/barcart.json`. Caption ends with a question ("Shaken or stirred — which camp are you?") + #cocktails #cocktailrecipe #homebar #mixology #<name>. Add "Please enjoy responsibly." once a week. Never target or mention minors.

### stoic — Greek Stoic Wisdom
Formats (rotate): **Quote + in plain words** · **Who was…** (3 verified facts about one Stoic) · **Stoic exercise** (a practice the sources describe, e.g. Epictetus' dichotomy of control, Marcus' morning reflection in Meditations 2.1) · **Question of the day** built on one short quote.
Quotes ONLY from public-domain translations, checked word-for-word on Wikisource / Project Gutenberg / Perseus, with reference: Epictetus (Enchiridion & Discourses, tr. George Long 1890 or Elizabeth Carter 1758), Marcus Aurelius (Meditations, tr. George Long 1862), Zeno / Cleanthes / Chrysippus via Diogenes Laertius (tr. R. D. Hicks 1925). No Seneca (Roman, wrote in Latin — the page is Greek Stoics) unless Nikos asks. No made-up quotes, no "Stoic" quotes found on quote sites without a chapter reference. The "in plain words" line is your own modern paraphrase, clearly separate. Example `examples/stoic.json`. Hashtags: #stoicism #stoic #philosophy #epictetus / #marcusaurelius #ancientgreece.

### houston — Houston Hometown
Formats (rotate): **Houston history fact** (two sources: Wikipedia + TSHA Handbook of Texas / Houston Chronicle / visithoustontexas.com) · **This or that** (Inside or outside the Loop? Whataburger or Pappas? — no brand bashing) · **Neighborhood spotlight** (2–3 verified facts) · **Houston numbers** (verified stat, e.g. city area, founding, Space Center). No politics, crime, weather alerts or event dates unless confirmed on the official site that day. Example `examples/houston.json`. Hashtags: #houston #htx #houstontx #houstonhistory.

### greece — Greece Every Morning
Formats (rotate): **Greek word of the day** (Greek word + transliteration + meaning/etymology checked in two dictionaries, e.g. Wiktionary + Greek dictionary site) · **Today in Greece** (holiday / name day / saint: two sources such as eortologio.net + orthodoxianewsagency.gr) · **Place** (one island/village with 2–3 verified facts) · **Greek phrase** for the diaspora (how to say it, when it's used). Keep it warm, nostalgic, diaspora-friendly. Example `examples/greece.json`. Hashtags: #greece #greek #greeksabroad #learngreek.

### oneiro — Ονειροκρίτης Σήμερα (στα ελληνικά)
Ο Νίκος ενέκρινε στις 13/12/2026: νέα σελίδα «Ονειροκρίτης Σήμερα» + ενότητα ονειροκρίτη στο zodiasimera.com (https://zodiasimera.com/oneirokritis/, 102 όνειρα στο repo kotetsi/zodiasimera, src/content/dreams/*.js).
- **Η σελίδα δεν έχει ανοίξει ακόμα** (13/12 το Facebook είπε «πάρα πολλές Σελίδες πρόσφατα»). Κάθε run, αν δεν υπάρχει προφίλ με αυτό το όνομα στον επιλογέα προφίλ: ως «Nikos Tsibl» (προσωπικό προφίλ) → https://www.facebook.com/pages/create → όνομα «Ονειροκρίτης Σήμερα», κατηγορία «Ψυχαγωγικός ιστότοπος» → «Δημιουργήστε μια Σελίδα». ΜΙΑ προσπάθεια τη μέρα· αν ξαναβγεί το μήνυμα ορίου, μην επιμείνεις: ανέφερέ το και σταμάτα (αύριο ξανά). Μόλις ανοίξει: βιογραφικό «Τι ονειρεύτηκες απόψε; Κάθε πρωί ένα όνειρο και τι σημαίνει, από τη λαϊκή παράδοση ως τη σύγχρονη ματιά.», ιστότοπος https://zodiasimera.com/oneirokritis/, εικόνα προφίλ και εξώφυλλο (σκούρο μωβ/νυχτερινό με χρυσό μισοφέγγαρο και «Ονειροκρίτης Σήμερα», φτιαγμένα με canvas μέσα στη σελίδα και DataTransfer στο file input, όπως έγινε στο Red Madness). Γράψε το URL/asset id στο pages.json.
- **Reel κάθε μέρα 08:30** (ώρα που ο κόσμος θυμάται το όνειρο). Διάλεξε όνειρο από τα src/content/dreams του zodiasimera που δεν χρησιμοποιήθηκε τις τελευταίες 60 μέρες· προτίμησε λέξεις που ζήτησαν σε σχόλια. Το κείμενο του Reel βγαίνει ΜΟΝΟ από το κείμενο της σελίδας του ονείρου (μην προσθέτεις νέους ισχυρισμούς). Μορφές (εναλλάξ): «Ονειρεύτηκες Χ;» (όπως examples/oneiro.json) · «3 όνειρα που βλέπουμε όλοι» · «Η παράδοση λέει… ανάποδα» (κλάμα → γέλιο κ.λπ.) · «Τι σημαίνει όταν…» για μία συγκεκριμένη περίπτωση.
- Λεζάντα: ερώτηση («Τι ονειρεύτηκες απόψε; Γράψε μία λέξη 👇») + 1 γραμμή + #ονειροκρίτης #όνειρα #τισημαίνει. Αμέσως μόλις δημοσιευτεί (ή στο επόμενο run, αν ήταν προγραμματισμένο) σχόλιο της σελίδας με link: https://zodiasimera.com/oneirokritis/<slug>/?utm_source=facebook&utm_medium=reel&utm_campaign=oneiro
- **Μεγάλωμα του site**: σε κάθε run πρόσθεσε 3 νέα όνειρα στο zodiasimera (add_repo kotetsi/zodiasimera push· σωστό αρχείο κατηγορίας, ίδια μορφή, μοναδικό λατινικό slug, φυσικά ελληνικά, λαϊκή παράδοση + σύγχρονη ανάγνωση, ποτέ ιατρικές/οικονομικές συμβουλές, όλα τα related να υπάρχουν). Προτεραιότητα: λέξεις από σχόλια της σελίδας και από Google Trends «ονειροκρίτης». Έλεγχος `node scripts/check-seo.mjs` πριν το push· commit «Ονειροκρίτης: +3 όνειρα (<λέξεις>)».
- **Ώθηση από το Ζώδια Σήμερα**: Τετάρτη και Κυριακή, τις πρώτες 4 εβδομάδες (έως 10/1/2027), κοινοποίησε ως «Ζώδια Σήμερα» το πιο πρόσφατο Reel του Ονειροκρίτη με μία γραμμή («Τι ονειρεύτηκες απόψε; Ακολούθησε τον Ονειροκρίτη Σήμερα 👇»). Μόνο αυτό, τίποτε άλλο στο Ζώδια Σήμερα.
- Προσκλήσεις όπως όλες οι σελίδες (έως 50/μέρα).

## Every day (each page's task), for TOMORROW's Reel
1. Clone, read this file, `pages.json` and `posted.json`. If tomorrow's Reel for this page is already in posted.json as scheduled, only do step 6–8. If nothing is scheduled for TODAY and today's slot is still at least 1 hour away, make and schedule today's Reel first (then tomorrow's).
2. Pick tomorrow's format (rotation) and item (not used in the last 60 days); research and confirm it as above.
3. Write the spec (JSON as in examples/), render frames, look at every one: text inside the frame, not cut, not overlapping, readable. Fix and re-render if needed. Then render the mp4 (must be < 3.7 MB).
4. Chrome → https://business.facebook.com/latest/home → page selector → the page. If you don't know the asset id, take it from the URL (`asset_id=`) and save it in pages.json.
5. Create Reel (reels composer: https://business.facebook.com/latest/reels_composer/?asset_id=<id>): Facebook only (untick Instagram if shown), upload the mp4, caption, schedule for tomorrow at the page's time (Houston: convert to Athens time), «Schedule». No boost/promotion ever («Ίσως αργότερα»/«Not now»). Then open the page's scheduled posts list and confirm it's there once (no duplicates).
6. Invites: switch the acting profile to the page (profile menu → «Εμφάνιση όλων των προφίλ» → search the name → click). Open the page's latest ~5 posts/reels, click the reactions count, and press «Πρόσκληση»/«Invite» only next to people who don't follow yet. Max 50 per day per page, 2–4 s apart; stop at any warning/limit and report it.
7. Add to `posted.json`: {date (tomorrow), page key, format, look, item, scheduled time, invites sent}. Commit and push.
8. SendUserMessage to Nikos in Greek, one line: «<Page>: Reel αύριο <ώρα> (<θέμα>) · προσκλήσεις N» or what failed and why.

Never reply to comments/messages, never change page settings, never pay, never post personal data.
