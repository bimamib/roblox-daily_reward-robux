import { useState } from "react";
import type {
  CalendarDate,
  CalendarDateTime,
  Time,
} from "@internationalized/date";
import { joinDateTime, splitDateTime } from "./picker";

/**
 * Menyimpan tanggal dan jam secara TERPISAH untuk kolom tanggal dan kolom jam,
 * lalu menggabungkannya menjadi satu nilai ke luar.
 *
 * Kenapa terpisah: jika pengguna mengosongkan salah satunya (mis. menghapus
 * segmen tanggal saat mengetik), yang lain tidak ikut hilang. Nilai ke luar
 * bernilai null selama salah satunya belum terisi.
 *
 * Nilai baru dari luar (mis. dialog dibuka lagi dengan waktu terbaru) diikuti.
 * Nilai null dari luar TIDAK menimpa isian yang sedang diketik.
 */
export function useDateTimeParts(
  value: CalendarDateTime | null,
  onChange: (value: CalendarDateTime | null) => void,
) {
  const [date, setDate] = useState<CalendarDate | null>(() =>
    value ? splitDateTime(value).date : null,
  );
  const [time, setTime] = useState<Time | null>(() =>
    value ? splitDateTime(value).time : null,
  );
  const [seen, setSeen] = useState(value);

  // Pola resmi React untuk menyesuaikan state saat prop berubah: dilakukan saat
  // render, bukan di effect, sehingga tidak ada render sementara dengan nilai lama.
  if (value !== seen) {
    setSeen(value);

    if (value) {
      const parts = splitDateTime(value);

      setDate(parts.date);
      setTime(parts.time);
    }
  }

  function update(nextDate: CalendarDate | null, nextTime: Time | null) {
    setDate(nextDate);
    setTime(nextTime);
    onChange(joinDateTime(nextDate, nextTime));
  }

  return {
    date,
    time,
    /** Gabungan tanggal+jam, atau null bila belum lengkap. */
    joined: joinDateTime(date, time),
    changeDate: (next: CalendarDate | null) => update(next, time),
    changeTime: (next: Time | null) => update(date, next),
  };
}
