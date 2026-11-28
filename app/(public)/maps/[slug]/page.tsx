import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  Gamepad2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
import { getMapBySlug } from "@/lib/maps/queries";
import { linkButton } from "@/lib/ui";
import { buildMetadata } from "@/lib/site";
import { safeRobloxUrl } from "@/lib/roblox";
import { Badge } from "@/components/badge";
import { DEFAULT_TIME_ZONE, describeReset } from "@/lib/attendance/rules";
import { AttendanceClient } from "@/components/attendance-client";
import { ReportMapButton } from "@/components/report-map-button";

/** Ringkas teks menjadi maksimal `max` karakter untuk deskripsi meta. */
function summarize(text: string, max = 155) {
  const clean = text.replace(/\s+/g, " ").trim();

  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const map = await getMapBySlug(slug);

  if (!map) {
    return { title: "Map tidak ditemukan", robots: { index: false } };
  }

  const description = map.description?.trim()
    ? summarize(map.description)
    : `Catat absensi ${map.durationDays} hari dan pantau reward Robux di map ${map.name} karya ${map.creatorName}.`;

  return buildMetadata({
    title: map.name,
    description,
    path: `/maps/${map.slug}`,
  });
}

export default async function MapDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Data map dan sesi pengguna tidak saling bergantung: diambil BERSAMAAN.
  // Setiap query yang berurutan menambah satu kali bolak-balik ke database,
  // jadi semakin sedikit tahap, semakin cepat halaman (dan check-in) terasa.
  const supabase = await createClient();
  const [map, authResult] = await Promise.all([
    getMapBySlug(slug),
    supabase.auth.getUser(),
  ]);

  if (!map) notFound();

  const user = authResult.data.user;

  // Profil (zona waktu akun), tracker, dan reward pribadi juga bersamaan.
  const userData = user
    ? await Promise.all([
        prisma.profile.findUnique({
          where: { id: user.id },
          select: { timezone: true },
        }),
        prisma.attendanceTracker.findFirst({
          where: {
            userId: user.id,
            mapId: map.id,
            status: { in: ["ACTIVE", "COMPLETED"] },
          },
          include: {
            attendanceLogs: { orderBy: { dayNumber: "asc" } },
            claims: { orderBy: { dayNumber: "asc" } },
          },
          orderBy: { cycleNumber: "desc" },
        }),
        prisma.userMapReward.findMany({
          where: { userId: user.id, mapId: map.id },
          orderBy: { dayNumber: "asc" },
        }),
      ])
    : null;

  const profile = userData?.[0] ?? null;
  const tracker = userData?.[1] ?? null;
  const userRewards = userData?.[2] ?? [];

  // Zona waktu akun dipakai untuk aturan reset "tengah malam waktu kamu"
  // dan untuk menampilkan jam.
  const timeZone = profile?.timezone ?? DEFAULT_TIME_ZONE;

  // URL map Roblox: hanya tautan roblox.com yang dipakai sebagai href.
  const robloxHref = safeRobloxUrl(map.robloxUrl);

  const publicRobuxTotal = map.rewards.reduce(
    (sum, reward) => sum + (reward.rewardType === "ROBUX" ? reward.amount : 0),
    0,
  );

  const personalRobuxTarget = userRewards.reduce(
    (sum, reward) => sum + (reward.rewardType === "ROBUX" ? reward.amount : 0),
    0,
  );

  const robuxSent = (tracker?.claims ?? []).reduce(
    (sum, claim) =>
      sum +
      (claim.rewardType === "ROBUX" && claim.deliveryStatus === "SENT"
        ? claim.rewardAmount
        : 0),
    0,
  );

  const robuxPending = (tracker?.claims ?? []).reduce(
    (sum, claim) =>
      sum +
      (claim.rewardType === "ROBUX" && claim.deliveryStatus !== "SENT"
        ? claim.rewardAmount
        : 0),
    0,
  );

  const target = user ? personalRobuxTarget : publicRobuxTotal;
  const robuxProgress =
    target > 0 ? Math.min(100, Math.round((robuxSent / target) * 100)) : 0;

  const initials = map.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <Link href="/" className={`${linkButton("secondary", "sm")} mb-5`}>
        <ChevronLeft className="size-4" aria-hidden="true" />
        Kembali ke daftar map
      </Link>

      <section className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-7">
        <div className="relative flex min-h-52 min-w-0 flex-col justify-between overflow-hidden map-detail-cover rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-violet-700 to-indigo-950 p-5 text-white sm:min-h-64 sm:p-7">
          {/* Lencana kaca gelap: terbaca jelas di seluruh gradien banner
              (kontras minimal 7:1), apa pun tema aplikasinya. */}
          <div className="relative flex flex-wrap gap-2">
            {map.verificationStatus === "VERIFIED" ? (
              <Badge tone="success" icon={BadgeCheck} onDark>
                Verified
              </Badge>
            ) : (
              <Badge tone="warning" icon={CircleAlert} onDark>
                Belum verified
              </Badge>
            )}

            <Badge icon={CalendarDays} onDark>
              {map.durationDays} hari
            </Badge>
          </div>

          <div className="relative mt-8">
            <div className="mb-3 flex size-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-xl font-black tracking-tight sm:size-20 sm:text-2xl">
              {initials}
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-200">
              Roblox reward map
            </p>
            <p className="mt-1 text-sm text-white/75">
              Fase {map.phaseNumber ?? 1}
            </p>
          </div>
        </div>

        <div className="min-w-0 rounded-3xl border border-default-200/70 bg-content1 p-5 sm:p-7">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-500">
            Detail map
          </p>

          <h1 className="mt-3 wrap-break-word text-3xl font-black leading-tight tracking-tight sm:text-4xl">
            {map.name}
          </h1>

          <p className="mt-2 wrap-break-word text-sm text-default-500">
            Dibuat oleh {map.creatorName}
          </p>

          <p className="mt-1 text-xs text-(--text-muted)">
            Reset reward: {describeReset(map.resetMode, timeZone)}
          </p>

          {map.parentMap && map.parentMap.status === "ACTIVE" && (
            <p className="mt-1 text-xs">
              <Link
                href={`/maps/${map.parentMap.slug}`}
                className="inline-flex items-center gap-1 font-semibold text-violet-500 hover:underline"
              >
                <ArrowLeft className="size-3.5 shrink-0" aria-hidden="true" />
                Fase {map.parentMap.phaseNumber}: {map.parentMap.name}
              </Link>
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {robloxHref && (
              <a
                href={robloxHref}
                target="_blank"
                rel="noopener noreferrer"
                className={linkButton("primary", "sm")}
              >
                <Gamepad2 className="size-4 shrink-0" aria-hidden="true" />
                Buka di Roblox
              </a>
            )}

            {user && <ReportMapButton mapId={map.id} mapName={map.name} />}
          </div>

          {map.description && (
            <p className="mt-4 whitespace-pre-line wrap-break-word text-sm leading-7 text-default-600">
              {map.description}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-default-200 bg-default-50/60 p-4">
              <p className="text-xs text-default-500">
                {user ? "Target Robux pribadi" : "Total Robux publik"}
              </p>
              <p className="mt-1 wrap-break-word text-xl font-black text-success-600">
                {target.toLocaleString("id-ID")} R$
              </p>
            </div>

            <div className="rounded-2xl border border-default-200 bg-default-50/60 p-4">
              <p className="text-xs text-default-500">Robux Terkirim</p>
              <p className="mt-1 wrap-break-word text-xl font-black">
                {robuxSent.toLocaleString("id-ID")} R$
              </p>
            </div>

            <div className="rounded-2xl border border-default-200 bg-default-50/60 p-4">
              <p className="text-xs text-default-500">Belum Terkirim</p>
              <p className="mt-1 wrap-break-word text-xl font-black">
                {robuxPending.toLocaleString("id-ID")} R$
              </p>
            </div>
          </div>

          <div className="mt-5">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold">Progress Robux Terkirim</span>
              <span className="font-bold">{robuxProgress}%</span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-default-200"
              role="progressbar"
              aria-label="Progress Robux terkirim"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={robuxProgress}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400 transition-all"
                style={{ width: `${robuxProgress}%` }}
              />
            </div>
            {!user && (
              <p className="mt-2 text-xs text-default-500">
                Masuk untuk melihat target reward pribadi dan status klaim.
              </p>
            )}
            {user && personalRobuxTarget === 0 && (
              <p className="mt-2 text-xs text-default-500">
                Atur milestone Robux pribadi di bagian pengaturan reward.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="mt-8 min-w-0">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-violet-500">
            Attendance Tracker
          </p>
          <h2 className="mt-1 text-2xl font-black sm:text-3xl">
            Absensi Harian
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-default-500">
            Atur reward pribadi, lakukan check-in sesuai urutan hari, dan
            perbarui status pengiriman Robux dari klaim yang tercatat.
          </p>
        </div>

        {/* Fase ini sudah selesai -> arahkan ke fase berikutnya. */}
        {tracker?.status === "COMPLETED" && map.nextPhases.length > 0 && (
          <div className="mb-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <p className="font-bold">
              Fase {map.phaseNumber} selesai! Lanjutkan ke fase berikutnya.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {map.nextPhases.map((phase) => (
                <Link
                  key={phase.id}
                  href={`/maps/${phase.slug}`}
                  className={linkButton("primary", "sm")}
                >
                  Lanjut ke Fase {phase.phaseNumber}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {user ? (
          <AttendanceClient
            map={{
              id: map.id,
              name: map.name,
              durationDays: map.durationDays,
            }}
            tracker={tracker}
            userRewards={userRewards.map((reward) => ({
              ...reward,
              description: reward.description ?? null,
            }))}
            resetMode={map.resetMode}
            timeZone={timeZone}
            serverNow={new Date().getTime()}
          />
        ) : (
          <div className="rounded-3xl border border-default-200 bg-content1 p-6 sm:p-8">
            <h3 className="text-lg font-bold">Masuk untuk mulai mencatat</h3>
            <p className="mt-2 text-sm leading-6 text-default-500">
              Pengaturan reward pribadi dan riwayat absensi hanya tersedia
              setelah kamu masuk ke akun.
            </p>
            <Link href="/login" className={`${linkButton("primary")} mt-5`}>
              Masuk ke akun
            </Link>
          </div>
        )}
      </section>

      {map.nextPhases.length > 0 && (
        <section className="mt-8 rounded-3xl border border-default-200 bg-content1 p-5 sm:p-7">
          <h2 className="text-xl font-black">Fase selanjutnya</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {map.nextPhases.map((phase) => (
              <Link
                key={phase.id}
                href={`/maps/${phase.slug}`}
                className={linkButton("secondary")}
              >
                Fase {phase.phaseNumber}: {phase.name}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
