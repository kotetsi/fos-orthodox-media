# ΦΩΣ — Ορθόδοξη Ψηφιακή Πλατφόρμα

Σύγχρονο ελληνόφωνο ψηφιακό μέσο για την Ορθόδοξη πίστη και παράδοση.

## Website MVP 2.0
- Responsive αρχική σελίδα με έξι θεματικές ενότητες.
- Αυτόνομες σελίδες για Αγίους, Προσευχές, Πίστη, Παράδοση, Ημερολόγιο και Βίντεο.
- Κοινό responsive stylesheet, βασικά SEO και Open Graph metadata.
- Συντακτική πολιτική και σαφής επισήμανση περιεχομένου που δεν έχει ακόμη τεκμηριωθεί.
- GitHub Actions για βασικούς ελέγχους και αυτόματη δημοσίευση στο GitHub Pages.

## Website
https://kotetsi.github.io/fos-orthodox-media/

## Συντακτική ευθύνη
Η AI υποστηρίζει την έρευνα, τη σύνταξη και τη μορφοποίηση. Κάθε θεολογικός ισχυρισμός, ιστορικό στοιχείο και παράθεμα χρειάζεται επαληθεύσιμη πηγή και ανθρώπινη επιμέλεια πριν δημοσιευτεί.

Το «ΦΩΣ» παραμένει προσωρινή ονομασία μέχρι τον έλεγχο domain και εμπορικής χρήσης.

## Content database
- Version-controlled JSON content catalogue in `content/data/`.
- JSON Schema for article records in `content/schema/article.schema.json`.
- Validation script prevents duplicate slugs, invalid statuses and publication without sources and human approval.
- New content starts as `idea`, `research`, `draft` or `review`; only approved, sourced records may be published.
