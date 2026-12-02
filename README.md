# ΦΩΣ — Ορθόδοξη Ψηφιακή Πλατφόρμα

Σύγχρονο ελληνόφωνο ψηφιακό μέσο για την Ορθόδοξη πίστη και παράδοση.

## Website MVP 2.0
- Responsive αρχική σελίδα με έξι θεματικές ενότητες.
- Αυτόνομες σελίδες για Αγίους, Προσευχές, Πίστη, Παράδοση, Ημερολόγιο και Βίντεο.
- Κοινό responsive stylesheet, βασικά SEO και Open Graph metadata.
- Συντακτική πολιτική και σαφής επισήμανση περιεχομένου που δεν έχει ακόμη τεκμηριωθεί.

## Website
https://kotetsi.github.io/fos-orthodox-media/

## Συντακτική ευθύνη
Η AI υποστηρίζει την έρευνα, τη σύνταξη και τη μορφοποίηση. Κάθε θεολογικός ισχυρισμός, ιστορικό στοιχείο και παράθεμα χρειάζεται επαληθεύσιμη πηγή και ανθρώπινη επιμέλεια πριν δημοσιευτεί.

Το «ΦΩΣ» παραμένει προσωρινή ονομασία μέχρι τον έλεγχο domain και εμπορικής χρήσης.

## Content database
Version-controlled JSON catalogue, JSON Schema και validator. Η δημοσίευση απαιτεί πηγές και ανθρώπινη έγκριση.

## AI Editorial Agent
Manual workflow που δημιουργεί ελληνικά προσχέδια με αναφορές πηγών. Δεν κάνει commit ή publish. Setup: agents/editorial/README.md.

## Video Factory
Manual workflow που μετατρέπει ελεγμένο άρθρο σε storyboard, voiceover, SRT υπότιτλους και production plan. Δεν παράγει ακόμη MP4 ή social publishing. Setup: agents/video/README.md.

## Social Publishing
- Manual workflow prepares platform-specific copy for Facebook, Instagram, TikTok and YouTube Shorts.
- Exports Markdown, JSON and a CSV publishing queue.
- All posts require human approval; no platform is contacted and nothing is auto-published.
- Setup: agents/social/README.md.
