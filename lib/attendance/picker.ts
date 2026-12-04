import { CalendarDateTime } from "@internationalized/date";

/**
 * Pembantu untuk DatePicker HeroUI (tanggal + jam dalam satu kolom) pada dialog
 * "Isi absensi sebelumnya". Nilainya bertipe CalendarDateTime dari
 * @internationalized/date: tanggal dan jam dinding tanpa zona waktu, sehingga
 * kolom tidak menampilkan "GMT+7".
 */

/** Bagian tanggal-jam dari nilai apa pun yang dikirim DatePicker. */
type DateTimeParts = {
  year: number;
  month: number;
  day: number;
  /** Tidak ada pada CalendarDate (hanya tanggal). */
  hour?: number;
  minute?: number;
};

/** Tanggal dan jam perangkat saat ini, sebagai nilai awal kolom. */
export function nowForPicker(now: Date = new Date()) {
  return new CalendarDateTime(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    now.getHours(),
    now.getMinutes(),
  );
}

/** Batas pilihan kalender: akhir hari ini (hari setelahnya dinonaktifkan). */
export function endOfToday(now: Date = new Date()) {
  return new CalendarDateTime(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
    23,
    59,
  );
}

/**
 * Ubah nilai apa pun dari DatePicker (CalendarDate, CalendarDateTime, atau
 * ZonedDateTime) menjadi CalendarDateTime polos. Jika tidak ada jam, 00.00.
 */
export function toCalendarDateTime(value: DateTimeParts) {
  return new CalendarDateTime(
    value.year,
    value.month,
    value.day,
    value.hour ?? 0,
    value.minute ?? 0,
  );
}

/** Ubah nilai tanggal-jam (waktu perangkat) menjadi Date. */
export function toJsDate(value: Required<DateTimeParts>) {
  return new Date(
    value.year,
    value.month - 1,
    value.day,
    value.hour,
    value.minute,
  );
}

/** Pratinjau yang tidak ambigu, mis. "Minggu, 29 November 2026 pukul 05.11". */
export function describePickedDateTime(when: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(when);
}
