"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { fail, type ActionFailure } from "@/lib/action-result";
import { DEFAULT_RESET_MODE, isResetMode } from "@/lib/attendance/rules";

/** Batas durasi map buatan admin (event nyata bisa 5, 10, 15 hari, dst.). */
const MAX_DURATION_DAYS = 60;

function isValidDuration(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_DURATION_DAYS;
}

const DURATION_MESSAGE = `Durasi harus bilangan bulat dari 1 sampai ${MAX_DURATION_DAYS} hari.`;

/** Setelah berhasil menyimpan, admin kembali ke daftar map. */
const LIST_URL = "/admin/maps?saved=1";

export async function createMapAdminAction(
  formData: FormData,
): Promise<ActionFailure | void> {
  await requireAdmin();
  const name = String(formData.get("name") || "").trim();
  const creatorName = String(formData.get("creatorName") || "").trim();
  const robloxUrl = String(formData.get("robloxUrl") || "").trim();
  const durationDays = Number(formData.get("durationDays"));
  const phaseNumber = Number(formData.get("phaseNumber"));
  const parent = String(formData.get("parentMapId") || "none");
  const resetMode = String(formData.get("resetMode") || DEFAULT_RESET_MODE);

  if (!name || !creatorName || !robloxUrl) {
    return fail("Nama map, creator, dan Roblox URL wajib diisi.");
  }

  if (!isValidDuration(durationDays)) return fail(DURATION_MESSAGE);

  if (!Number.isInteger(phaseNumber) || phaseNumber < 1) {
    return fail("Nomor phase harus bilangan bulat minimal 1.");
  }

  if (!isResetMode(resetMode)) return fail("Aturan reset tidak valid.");

  if (parent !== "none") {
    const parentExists = await prisma.map.findUnique({
      where: { id: parent },
      select: { id: true },
    });

    if (!parentExists) return fail("Parent phase tidak ditemukan.");
  }

  const slug = `${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")}-${Date.now()}`;
  await prisma.map.create({
    data: {
      name,
      slug,
      creatorName,
      robloxUrl,
      durationDays,
      resetMode,
      phaseNumber,
      parentMapId: parent === "none" ? null : parent,
      status: "ACTIVE",
      verificationStatus: "VERIFIED",
      publishedAt: new Date(),
      lastVerifiedAt: new Date(),
      rewards: {
        create: Array.from({ length: durationDays }, (_, i) => ({
          dayNumber: i + 1,
          rewardType: "OTHER",
          amount: 0,
          title: "Regular Reward",
        })),
      },
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/maps");

  redirect(LIST_URL);
}

export async function updateMapAdminAction(
  formData: FormData,
): Promise<ActionFailure | void> {
  await requireAdmin();
  const id = String(formData.get("id") || "");
  const name = String(formData.get("name") || "").trim();
  const creatorName = String(formData.get("creatorName") || "").trim();
  const robloxUrl = String(formData.get("robloxUrl") || "").trim();
  const durationDays = Number(formData.get("durationDays"));
  const phaseNumber = Number(formData.get("phaseNumber"));
  const resetMode = String(formData.get("resetMode") || "");
  const rawParent = String(formData.get("parentMapId") || "none");

  if (!id) return fail("ID map tidak ditemukan.");

  if (!name || !creatorName || !robloxUrl) {
    return fail("Nama map, creator, dan Roblox URL wajib diisi.");
  }

  if (!isValidDuration(durationDays)) return fail(DURATION_MESSAGE);

  if (!Number.isInteger(phaseNumber) || phaseNumber < 1) {
    return fail("Nomor phase harus bilangan bulat minimal 1.");
  }

  if (!isResetMode(resetMode)) return fail("Aturan reset tidak valid.");

  // Parent phase: map ini menjadi fase lanjutan dari map yang dipilih.
  let parentMapId: string | null = null;

  if (rawParent !== "none") {
    if (rawParent === id) {
      return fail("Map tidak bisa menjadi fase dari dirinya sendiri.");
    }

    // Telusuri rantai induk calon parent; tidak boleh bertemu map ini
    // (jika ya, rantai fase akan berputar).
    let cursor: string | null = rawParent;

    for (let depth = 0; cursor && depth < 20; depth++) {
      if (cursor === id) {
        return fail("Pilihan parent membuat rantai fase berputar.");
      }

      const node: { parentMapId: string | null } | null =
        await prisma.map.findUnique({
          where: { id: cursor },
          select: { parentMapId: true },
        });

      if (!node) return fail("Parent phase tidak ditemukan.");

      cursor = node.parentMapId;
    }

    parentMapId = rawParent;
  }

  await prisma.map.update({
    where: { id },
    data: {
      name,
      creatorName,
      robloxUrl,
      durationDays,
      phaseNumber,
      resetMode,
      parentMapId,
    },
  });
  revalidatePath("/");
  revalidatePath("/admin/maps");
  revalidatePath(`/admin/maps/${id}/edit`);

  redirect(LIST_URL);
}
