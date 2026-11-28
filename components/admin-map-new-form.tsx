"use client";

import {
  Button,
  Input,
  Label,
  ListBox,
  Select,
  TextField,
} from "@heroui/react";
import { createMapAdminAction } from "@/actions/admin";
import { useDialogs } from "@/components/dialog-provider";
import { isActionFailure } from "@/lib/action-result";
import { DEFAULT_RESET_MODE, resetModeOptions } from "@/lib/attendance/rules";
import {
  inputClass,
  listBoxClass,
  optionClass,
  popoverClass,
  selectTriggerClass,
  skeuoButton,
} from "@/lib/ui";

type ParentMap = {
  id: string;
  name: string;
};

export function AdminMapNewForm({ parents }: { parents: ParentMap[] }) {
  const { notify } = useDialogs();

  async function submit(formData: FormData) {
    // Jika berhasil, server mengarahkan kembali ke daftar map.
    const result = await createMapAdminAction(formData);

    if (isActionFailure(result)) {
      await notify({
        title: "Map gagal dibuat",
        description: result.error,
        tone: "danger",
      });
    }
  }

  return (
    <form action={submit} className="mt-8 space-y-5">
      <TextField name="name" isRequired>
        <Label>Map Name</Label>
        <Input className={inputClass} />
      </TextField>

      <TextField name="creatorName" isRequired>
        <Label>Creator</Label>
        <Input className={inputClass} />
      </TextField>

      <TextField name="robloxUrl" isRequired>
        <Label>Roblox URL</Label>
        <Input className={inputClass} />
      </TextField>

      <TextField name="durationDays" isRequired>
        <Label>Duration</Label>
        <Input className={inputClass} type="number" placeholder="7 / 14 / 30" />
      </TextField>

      <Select
        name="resetMode"
        defaultSelectedKey={DEFAULT_RESET_MODE}
        isRequired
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

      <TextField name="phaseNumber" defaultValue="1" isRequired>
        <Label>Phase Number</Label>
        <Input className={inputClass} type="number" />
      </TextField>

      <Select name="parentMapId">
        <Label>Parent Phase (optional)</Label>

        <Select.Trigger className={selectTriggerClass}>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>

        <Select.Popover className={popoverClass}>
          <ListBox className={listBoxClass}>
            <ListBox.Item
              id="none"
              textValue="No parent"
              className={optionClass}
            >
              No parent
            </ListBox.Item>

            {parents.map((parent) => (
              <ListBox.Item
                key={parent.id}
                id={parent.id}
                textValue={parent.name}
                className={optionClass}
              >
                {parent.name}
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>

      <Button type="submit" className={skeuoButton("primary")}>
        Create Map
      </Button>
    </form>
  );
}
