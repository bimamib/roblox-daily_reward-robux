import { CalendarDate, Time } from "@internationalized/date";

/**
 * Pembantu untuk DatePicker dan TimeField HeroUI pada dialog
 * "Isi absensi sebelumnya". Keduanya memakai tipe dari @internationalized/date
 * (CalendarDate dan Time), bukan string atau Date biasa.
 */

type DateParts = { year: number; month: number; day: number };
type TimeParts = { hour: number; minute: number };

/** Tanggal dan jam perangkat saat ini, sebagai nilai awal kedua kolom. */
export function nowForPickers(now: Date = new Date()) {
  return {
    date: new CalendarDate(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
    ),
    time: new Time(now.getHours(), now.getMinutes()),
  };
}

/**
 * Ubah nilai apa pun dari DatePicker (CalendarDate, CalendarDateTime, atau
 * ZonedDateTime) menjadi CalendarDate polos. Semuanya punya year/month/day.
 */
export function toCalendarDate(value: DateParts) {
  return new CalendarDate(value.year, value.month, value.day);
}

/** Sama untuk TimeField: nilai apa pun menjadi Time (jam dan menit saja). */
export function toTime(value: TimeParts) {
  return new Time(value.hour, value.minute);
}

/** Gabungkan tanggal dan jam (waktu perangkat) menjadi satu Date. */
export function combineDateTime(date: DateParts, time: TimeParts) {
  return new Date(date.year, date.month - 1, date.day, time.hour, time.minute);
}

/** Pratinjau yang tidak ambigu, mis. "Minggu, 29 November 2026 pukul 05.11". */
export function describePickedDateTime(when: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(when);
}
