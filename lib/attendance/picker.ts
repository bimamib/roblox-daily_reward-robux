import { CalendarDate, CalendarDateTime, Time } from "@internationalized/date";

/**
 * Pembantu untuk DatePicker dan TimeField HeroUI pada dialog "Isi absensi
 * sebelumnya". Nilai gabungannya bertipe CalendarDateTime dari
 * @internationalized/date: tanggal dan jam dinding tanpa zona waktu. Kolom
 * tanggal memakai CalendarDate dan kolom jam memakai Time.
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

/** Tanggal hari ini (waktu perangkat) sebagai batas pilihan kalender. */
export function todayDate(now: Date = new Date()) {
  return new CalendarDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Ubah nilai apa pun dari DatePicker menjadi CalendarDate polos. */
export function toCalendarDate(value: {
  year: number;
  month: number;
  day: number;
}) {
  return new CalendarDate(value.year, value.month, value.day);
}

/** Ubah nilai apa pun dari TimeField menjadi Time (jam dan menit saja). */
export function toTime(value: { hour: number; minute: number }) {
  return new Time(value.hour, value.minute);
}

/** Pisahkan nilai gabungan menjadi tanggal (untuk DatePicker) dan jam (untuk TimeField). */
export function splitDateTime(value: Required<DateTimeParts>) {
  return {
    date: toCalendarDate(value),
    time: toTime(value),
  };
}

/**
 * Gabungkan tanggal dan jam menjadi satu nilai, atau null bila salah satunya
 * belum terisi (mis. sedang dikosongkan saat mengetik).
 */
export function joinDateTime(
  date: { year: number; month: number; day: number } | null,
  time: { hour: number; minute: number } | null,
) {
  if (!date || !time) return null;

  return new CalendarDateTime(
    date.year,
    date.month,
    date.day,
    time.hour,
    time.minute,
  );
}
