"use client";

import {
  Button,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
} from "@heroui/react";
import { useDialogs } from "@/components/dialog-provider";
import { isActionFailure, type ActionFailure } from "@/lib/action-result";
import { resetModeOptions } from "@/lib/attendance/rules";
import {
  inputClass,
  listBoxClass,
  optionClass,
  popoverClass,
  selectTriggerClass,
  skeuoButton,
} from "@/lib/ui";

type Reward = {
  id: string;
  dayNumber: number;
  amount: number;
  title: string | null;
};

type AdminMapEditFormProps = {
  map: {
    id: string;
    name: string;
    creatorName: string;
    robloxUrl: string;
    durationDays: number;
    phaseNumber: number;
    resetMode: string;
    parentMapId: string | null;
  };
  /** Map lain yang bisa dipilih sebagai fase sebelumnya. */
  parents: { id: string; name: string; phaseNumber: number }[];
  rewards: Reward[];
  updateMapAdminAction: (formData: FormData) => Promise<ActionFailure | void>;
  saveRewardsAction: (
    mapId: string,
    rewards: {
      dayNumber: number;
      amount: number;
      title: string;
      rewardType: "ROBUX" | "OTHER";
    }[],
  ) => Promise<ActionFailure | void>;
};

/**
 * `defaultValue` diberikan ke <TextField>, bukan ke <Input>: TextField sudah
 * mengelola `value` untuk Input di dalamnya (kalau tidak, muncul error
 * "both value and defaultValue" dan kolom tampil kosong).
 */
export function AdminMapEditForm({
  map,
  parents,
  rewards,
  updateMapAdminAction,
  saveRewardsAction,
}: AdminMapEditFormProps) {
  const { notify } = useDialogs();

  const rewardByDay = new Map(
    rewards.map((reward) => [reward.dayNumber, reward]),
  );
  const days = Array.from(
    { length: map.durationDays },
    (_, index) => index + 1,
  );

  return (
    <>
      {/* Map Information */}
      <form
        action={async (formData) => {
          // Jika berhasil, server mengarahkan kembali ke daftar map.
          const result = await updateMapAdminAction(formData);

          if (isActionFailure(result)) {
            await notify({
              title: "Map gagal disimpan",
              description: result.error,
              tone: "danger",
            });
          }
        }}
        className="mt-8 grid gap-4 md:grid-cols-2"
      >
        <input type="hidden" name="id" value={map.id} />

        <TextField name="name" defaultValue={map.name}>
          <Label>Map Name</Label>
          <Input className={inputClass} />
        </TextField>

        <TextField name="creatorName" defaultValue={map.creatorName}>
          <Label>Creator</Label>
          <Input className={inputClass} />
        </TextField>

        <TextField name="robloxUrl" defaultValue={map.robloxUrl}>
          <Label>Roblox URL</Label>
          <Input className={inputClass} />
        </TextField>

        <TextField name="durationDays" defaultValue={String(map.durationDays)}>
          <Label>Duration</Label>
          <Input className={inputClass} type="number" />
        </TextField>

        <TextField name="phaseNumber" defaultValue={String(map.phaseNumber)}>
          <Label>Phase</Label>
          <Input className={inputClass} type="number" />
        </TextField>

        <Select
          name="parentMapId"
          defaultSelectedKey={map.parentMapId ?? "none"}
          className="md:col-span-2"
        >
          <Label>Fase sebelumnya (parent phase)</Label>

          <Select.Trigger className={selectTriggerClass}>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>

          <Select.Popover className={popoverClass}>
            <ListBox className={listBoxClass}>
              <ListBox.Item
                id="none"
                textValue="Tidak ada (ini fase pertama)"
                className={optionClass}
              >
                Tidak ada (ini fase pertama)
              </ListBox.Item>

              {parents.map((parent) => (
                <ListBox.Item
                  key={parent.id}
                  id={parent.id}
                  textValue={`Fase ${parent.phaseNumber}: ${parent.name}`}
                  className={optionClass}
                >
                  Fase {parent.phaseNumber}: {parent.name}
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>

          <p className="mt-1 text-xs text-[color:var(--text-muted)]">
            Mengubah angka &ldquo;Phase&rdquo; saja hanya mengganti label. Agar
            muncul tombol &ldquo;Lanjut ke Fase&rdquo; di map sebelumnya, pilih
            map fase sebelumnya di sini.
          </p>
        </Select>

        <Select
          name="resetMode"
          defaultSelectedKey={map.resetMode}
          isRequired
          className="md:col-span-2"
        >
          <Label>Aturan reset reward harian</Label>

          <Select.Trigger className={selectTriggerClass}>
            <Select.Value />
            <Select.Indicator />
          </Select.Trigger>

          <Select.Popover className={popoverClass}>
            <ListBox className={listBoxClass}>
              {resetModeOptions.map((option) => (
                <ListBox.Item
                  key={option.id}
                  id={option.id}
                  textValue={option.label}
                  className={optionClass}
                >
                  {option.label}
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
        </Select>

        <div className="md:col-span-2">
          <Button type="submit" className={skeuoButton("primary")}>
            Save Map
          </Button>
        </div>
      </form>

      {/* Daily Rewards */}
      <form
        action={async (fd) => {
          const rewardsData = days.map((dayNumber) => {
            const amount = Number(fd.get(`amount-${dayNumber}`) || 0);

            const title = String(
              fd.get(`title-${dayNumber}`) || "Regular Reward",
            );

            return {
              dayNumber,
              amount,
              title,
              rewardType: amount > 0 ? ("ROBUX" as const) : ("OTHER" as const),
            };
          });

          const result = await saveRewardsAction(map.id, rewardsData);

          if (isActionFailure(result)) {
            await notify({
              title: "Reward gagal disimpan",
              description: result.error,
              tone: "danger",
            });
          }
        }}
        className="mt-10 space-y-3"
      >
        <h2 className="text-2xl font-black">Daily Rewards</h2>

        {days.map((day) => {
          const reward = rewardByDay.get(day);

          return (
            <div
              key={day}
              className="grid gap-3 rounded-xl border border-[color:var(--border)] p-3 md:grid-cols-[90px_1fr_160px]"
            >
              <div className="font-black">Day {day}</div>

              <TextField
                name={`title-${day}`}
                defaultValue={reward?.title ?? "Regular Reward"}
              >
                <Label>Title</Label>
                <Input className={inputClass} />
              </TextField>

              <TextField
                name={`amount-${day}`}
                defaultValue={String(reward?.amount ?? 0)}
              >
                <Label>Robux</Label>
                <Input className={inputClass} type="number" />
              </TextField>
            </div>
          );
        })}

        <Button type="submit" className={skeuoButton("primary")}>
          Save Rewards
        </Button>
      </form>
    </>
  );
}
