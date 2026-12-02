/**
 * Orthodox Paschalion and movable liturgical cycle date engine.
 *
 * Calendar convention: Julian Paschalion converted to Gregorian civil dates.
 * This module calculates dates only. It does NOT contain the complete daily
 * Synaxarion, name-day mapping, lectionary readings, or local feast exceptions.
 */

const DAY_MS = 24 * 60 * 60 * 1000;

function assertYear(year) {
  if (!Number.isInteger(year) || year < 1583 || year > 4099) {
    throw new RangeError("Year must be an integer from 1583 through 4099");
  }
}

function utcDate(year, month, day) {
  return new Date(Date.UTC(year, month - 1, day));
}

export function addDays(date, amount) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("date must be a valid Date");
  }
  if (!Number.isInteger(amount)) throw new TypeError("amount must be an integer");
  return new Date(date.getTime() + amount * DAY_MS);
}

export function toIsoDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError("date must be a valid Date");
  }
  return date.toISOString().slice(0, 10);
}

/**
 * Calculate Orthodox Easter using the Julian computus and convert the
 * resulting Julian calendar date to the Gregorian calendar.
 */
export function getOrthodoxEaster(year) {
  assertYear(year);

  const a = year % 4;
  const b = year % 7;
  const c = year % 19;
  const d = (19 * c + 15) % 30;
  const e = (2 * a + 4 * b - d + 34) % 7;

  const julianMonth = Math.floor((d + e + 114) / 31);
  const julianDay = ((d + e + 114) % 31) + 1;

  // Difference between Julian and Gregorian calendars for this year.
  const gregorianOffset = Math.floor(year / 100) - Math.floor(year / 400) - 2;
  return addDays(utcDate(year, julianMonth, julianDay), gregorianOffset);
}

function event(id, title, easter, offsetDays, period, description) {
  const date = addDays(easter, offsetDays);
  return {
    id,
    title,
    date: toIsoDate(date),
    offset_days_from_pascha: offsetDays,
    period,
    description
  };
}

/**
 * Dates for the principal Sundays and boundaries of the Triodion and
 * Pentecostarion. The offsets are relative to Orthodox Pascha (Easter Sunday).
 */
export function getMovableCycle(year) {
  const pascha = getOrthodoxEaster(year);
  const items = [
    event("sunday-publican-pharisee", "Κυριακή Τελώνου και Φαρισαίου", pascha, -70, "triodion", "Έναρξη Τριωδίου"),
    event("sunday-prodigal-son", "Κυριακή Ασώτου", pascha, -63, "triodion", "Δεύτερη Κυριακή Τριωδίου"),
    event("sunday-last-judgment", "Κυριακή της Απόκρεω", pascha, -56, "triodion", "Κυριακή της Μελλούσης Κρίσεως"),
    event("sunday-forgiveness", "Κυριακή της Τυρινής", pascha, -49, "triodion", "Κυριακή της Συγχωρήσεως"),
    event("clean-monday", "Καθαρά Δευτέρα", pascha, -48, "triodion", "Έναρξη Μεγάλης Τεσσαρακοστής"),
    event("sunday-orthodoxy", "Κυριακή της Ορθοδοξίας", pascha, -42, "triodion", "Πρώτη Κυριακή των Νηστειών"),
    event("sunday-cross", "Κυριακή της Σταυροπροσκυνήσεως", pascha, -28, "triodion", "Τρίτη Κυριακή των Νηστειών"),
    event("sunday-lazarus", "Σάββατο του Λαζάρου", pascha, -8, "triodion", "Παραμονή της Κυριακής των Βαΐων"),
    event("palm-sunday", "Κυριακή των Βαΐων", pascha, -7, "triodion", "Είσοδος στην Αγία και Μεγάλη Εβδομάδα"),
    event("holy-monday", "Μεγάλη Δευτέρα", pascha, -6, "holy-week", "Αγία και Μεγάλη Εβδομάδα"),
    event("holy-thursday", "Μεγάλη Πέμπτη", pascha, -3, "holy-week", "Ο Μυστικός Δείπνος"),
    event("good-friday", "Μεγάλη Παρασκευή", pascha, -2, "holy-week", "Τα Άγια και Σωτήρια Πάθη"),
    event("holy-saturday", "Μεγάλο Σάββατο", pascha, -1, "holy-week", "Η ταφή του Κυρίου και η προσδοκία της Αναστάσεως"),
    event("pascha", "Άγιο Πάσχα", pascha, 0, "pentecostarion", "Η Ανάσταση του Κυρίου"),
    event("mid-pentecost", "Μεσοπεντηκοστή", pascha, 25, "pentecostarion", "Εικοστή πέμπτη ημέρα από το Πάσχα"),
    event("ascension", "Ανάληψη του Κυρίου", pascha, 39, "pentecostarion", "Τεσσαρακοστή ημέρα από το Πάσχα"),
    event("pentecost", "Πεντηκοστή", pascha, 49, "pentecostarion", "Πεντηκοστή ημέρα από το Πάσχα"),
    event("holy-spirit-monday", "Δευτέρα του Αγίου Πνεύματος", pascha, 50, "pentecostarion", "Δευτέρα μετά την Πεντηκοστή"),
    event("all-saints-sunday", "Κυριακή των Αγίων Πάντων", pascha, 56, "pentecostarion", "Πρώτη Κυριακή μετά την Πεντηκοστή")
  ];

  return {
    year,
    calendar: "Church of Greece — New Calendar; Orthodox Julian Paschalion",
    pascha: toIsoDate(pascha),
    triodion_starts: items[0].date,
    great_lent_starts: items[4].date,
    pentecostarion_ends: items[items.length - 1].date,
    events: items
  };
}

/**
 * Find the movable-cycle event(s) for a Gregorian date.
 */
export function getMovableEventsForDate(date) {
  const year = date instanceof Date ? date.getUTCFullYear() : Number(String(date).slice(0, 4));
  const iso = date instanceof Date ? toIsoDate(date) : String(date);
  return getMovableCycle(year).events.filter((item) => item.date === iso);
}
