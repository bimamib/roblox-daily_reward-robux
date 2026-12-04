"use client";

import { useMemo } from "react";
import type { TimeValue } from "@heroui/react";
import {
  Calendar,
  DateField,
  DatePicker,
  Label,
  TimeField,
} from "@heroui/react";
import type { CalendarDateTime } from "@internationalized/date";
import { CalendarDays } from "lucide-react";
import {
  describePickedDateTime,
  endOfToday,
  toCalendarDateTime,
  toJsDate,
} from "@/lib/attendance/picker";

/**
 * Kotak kolom tanggal+jam: sama dengan input lain (tinggi 36px, sudut membulat
 * 12px, border tipis). Penanda `field-ring-within` memakai focus ring seragam,
 * dan `field-segments` membuat teks 16px di layar sentuh agar iOS tidak
 * memperbesar halaman.
 */
const groupClass =
  "field-ring-within field-segments h-9 w-full min-w-0 whitespace-nowrap rounded-xl border border-[color:var(--input-border)] bg-[color:var(--input-bg)] px-3 text-base md:text-sm text-[color:var(--text)] shadow-none ring-0 ring-offset-0";

const iconClass = "size-4 shrink-0 text-[color:var(--text-muted)]";

/**
 * Pemilih "kapan terakhir absen": SATU kolom DatePicker HeroUI berisi tanggal
 * dan jam (diketik langsung), dengan kalender di popover. Di popover ada kolom
 * jam tambahan (disembunyikan di layar sentuh, lihat `.app-popover-time` di
 * app/globals.css). Waktu memakai jam perangkat, format 24 jam, tanpa nol di
 * depan yang dipaksakan, dan hari setelah hari ini tidak bisa dipilih.
 */
export function LastAttendancePicker({
  value,
  onChange,
}: {
  value: CalendarDateTime | null;
  onChange: (value: CalendarDateTime | null) => void;
}) {
  const maxValue = useMemo(() => endOfToday(), []);

  const picked = value ? toJsDate(value) : null;

  return (
    <div className="min-w-0">
      <DatePicker
        value={value}
        onChange={(next) => onChange(next ? toCalendarDateTime(next) : null)}
        granularity="minute"
        hourCycle={24}
        maxValue={maxValue}
        isRequired
        className="min-w-0"
      >
        {({ state }) => (
          <>
            <Label>Kapan terakhir absen?</Label>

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

            <DatePicker.Popover className="flex flex-col gap-3 border">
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
                    {(date) => <Calendar.Cell date={date} />}
                  </Calendar.GridBody>
                </Calendar.Grid>

                <Calendar.YearPickerGrid>
                  <Calendar.YearPickerGridBody>
                    {({ year }) => <Calendar.YearPickerCell year={year} />}
                  </Calendar.YearPickerGridBody>
                </Calendar.YearPickerGrid>
              </Calendar>

              <div className="app-popover-time flex items-center justify-between">
                <Label>Jam</Label>
                <TimeField
                  aria-label="Jam"
                  granularity="minute"
                  hourCycle={24}
                  value={state.timeValue}
                  onChange={(next) => state.setTimeValue(next as TimeValue)}
                >
                  <TimeField.Group variant="secondary">
                    <TimeField.Input>
                      {(segment) => <TimeField.Segment segment={segment} />}
                    </TimeField.Input>
                  </TimeField.Group>
                </TimeField>
              </div>
            </DatePicker.Popover>
          </>
        )}
      </DatePicker>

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
