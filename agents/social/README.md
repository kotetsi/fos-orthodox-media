# ΦΩΣ Social Publishing

## Τι κάνει
Δημιουργεί τέσσερις προσαρμοσμένες εκδοχές περιεχομένου από ελεγμένο άρθρο:
- Facebook Page
- Instagram
- TikTok
- YouTube Shorts

## Εκτέλεση
1. Χρειάζεται το Actions secret OPENAI_API_KEY (το ίδιο με τα προηγούμενα workflows).
2. GitHub → Actions → Prepare social publishing pack → Run workflow.
3. Συμπλήρωσε τίτλο, ενότητα και το ελεγμένο άρθρο.
4. Προαιρετικά πρόσθεσε δημόσιο HTTPS video URL, πηγές και προτεινόμενο χρόνο ISO 8601 με timezone.
5. Κατέβασε το artifact fos-social-publishing-pack.

## Παραδοτέα
- social-copy.md: captions και κείμενα ανά πλατφόρμα.
- social-pack.json: δομημένο περιεχόμενο και μεταδεδομένα.
- publishing-queue.csv: βασικό queue για προγραμματισμό ή μεταφορά σε εργαλείο social management.

## Έλεγχος και περιορισμοί
- Όλες οι εγγραφές ξεκινούν ως awaiting_human_approval.
- Δεν γίνεται login σε λογαριασμούς, publish ή schedule API call.
- Το workflow δεν αποθηκεύει tokens πλατφορμών.
- Πριν ενεργοποιηθεί πραγματική δημοσίευση χρειάζονται επίσημα app credentials, OAuth/permissions και έλεγχος των απαιτήσεων κάθε πλατφόρμας.
- Απαιτείται ανθρώπινη έγκριση του κειμένου, των πηγών, του βίντεο και των δικαιωμάτων χρήσης.
- Η χρήση OpenAI API χρεώνεται ξεχωριστά από τη συνδρομή ChatGPT.
