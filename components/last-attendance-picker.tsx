"use client";

import { useId } from "react";
import {
  Calendar,
  DateField,
  DatePicker,
  Label,
  TimeField,
} from "@heroui/react";
import {
  getLocalTimeZone,
  today,
  type CalendarDate,
  type Time,
} from "@internationalized/date";
import { CalendarDays, Clock } from "lucide-react";
import {
  combineDateTime,
  describePickedDateTime,
  toCalendarDate,
  toTime,
} from "@/lib/attendance/picker";

/**
 * Kotak kolom tanggal dan jam: sama dengan input lain (tinggi 36px, sudut
 * membulat 12px, border tipis). Penanda `field-ring-within` memakai focus ring
 * seragam, dan `field-segments` membuat teks 16px di layar sentuh agar iOS tidak
 * memperbesar halaman.
 */
const groupClass =
  "field-ring-within field-segments h-9 w-full min-w-0 whitespace-nowrap rounded-xl border border-[color:var(--input-border)] bg-[color:var(--input-bg)] px-3 text-base md:text-sm text-[color:var(--text)] shadow-none ring-0 ring-offset-0";

/** Ikon kalender dan jam memakai set, ukuran, dan warna yang sama. */
const iconClass = "size-4 shrink-0 text-[color:var(--text-muted)]";

/**
 * Pemilih "kapan terakhir absen": DatePicker HeroUI (kalender) + TimeField
 * HeroUI (jam). Waktu memakai jam perangkat, dan tanggal di masa depan tidak
 * bisa dipilih.
 */
export function LastAttendancePicker({
  date,
  time,
  onDateChange,
  onTimeChange,
}: {
  date: CalendarDate | null;
  time: Time | null;
  onDateChange: (value: CalendarDate | null) => void;
  onTimeChange: (value: Time | null) => void;
}) {
  const headingId = useId();

  const maxDate = today(getLocalTimeZone());
  const picked = date && time ? combineDateTime(date, time) : null;

  return (
    <div role="group" aria-labelledby={headingId} className="min-w-0">
      <p
        id={headingId}
        className="mb-1.5 text-sm font-medium text-[color:var(--text-secondary)]"
      >
        Kapan terakhir absen?
        <span className="ml-0.5 text-danger" aria-hidden="true">
          *
        </span>
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_7rem]">
        <DatePicker
          value={date}
          onChange={(value) =>
            onDateChange(value ? toCalendarDate(value) : null)
          }
          maxValue={maxDate}
          isRequired
          className="min-w-0"
        >
          <Label>Tanggal</Label>

          <DateField.Group fullWidth className={groupClass}>
            <DateField.Input>
              {(segment) => <DateField.Segment segment={segment} />}
            </DateField.Input>

            <DateField.Suffix>
              <DatePicker.Trigger>
                <CalendarDays className={iconClass} aria-hidden="true" />
              </DatePicker.Trigger>
            </DateField.Suffix>
          </DateField.Group>

          <DatePicker.Popover className="rounded-2xl shadow-lg border">
            <Calendar aria-label="Tanggal absen terakhir">
              <Calendar.Header>
                <Calendar.YearPickerTrigger>
                  <Calendar.YearPickerTriggerHeading />
                  <Calendar.YearPickerTriggerIndicator />
                </Calendar.YearPickerTrigger>
                <Calendar.NavButton slot="previous" />
                <Calendar.NavButton slot="next" />
              </Calendar.Header>

              <Calendar.Grid>
                <Calendar.GridHeader>
                  {(day) => <Calendar.HeaderCell>{day}</Calendar.HeaderCell>}
                </Calendar.GridHeader>
                <Calendar.GridBody>
                  {(cellDate) => <Calendar.Cell date={cellDate} />}
                </Calendar.GridBody>
              </Calendar.Grid>

              <Calendar.YearPickerGrid>
                <Calendar.YearPickerGridBody>
                  {({ year }) => <Calendar.YearPickerCell year={year} />}
                </Calendar.YearPickerGridBody>
              </Calendar.YearPickerGrid>
            </Calendar>
          </DatePicker.Popover>
        </DatePicker>

        <TimeField
          value={time}
          onChange={(value) => onTimeChange(value ? toTime(value) : null)}
          hourCycle={24}
          isRequired
          className="min-w-0"
        >
          <Label>Jam</Label>

          <TimeField.Group fullWidth className={groupClass}>
            <TimeField.Input>
              {(segment) => <TimeField.Segment segment={segment} />}
            </TimeField.Input>

            <TimeField.Suffix>
              <Clock className={iconClass} aria-hidden="true" />
            </TimeField.Suffix>
          </TimeField.Group>
        </TimeField>
      </div>

      {/* Pratinjau tidak ambigu: urutan hari dan bulan pada kolom mengikuti
          bahasa browser, jadi tanggal yang dipilih ditulis ulang lengkap. */}
      <p
        className="mt-2 text-xs text-[color:var(--text-muted)]"
        aria-live="polite"
      >
        {picked
          ? `Dipilih: ${describePickedDateTime(picked)}`
          : "Pilih tanggal dan jam absen terakhirmu."}
      </p>
    </div>
  );
}
