import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminMapsClient } from "@/components/admin-maps-client";

export default async function AdminMapsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();

  const { saved } = await searchParams;

  const rows = await prisma.map.findMany({
    include: {
      rewards: true,
      _count: {
        select: { reports: { where: { status: "OPEN" } } },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const maps = rows.map(({ _count, ...map }) => ({
    ...map,
    openReports: _count.reports,
  }));

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      {saved === "1" && (
        <div
          role="status"
          className="mb-6 rounded-xl border border-success/20 bg-success/10 p-4 text-sm font-semibold text-success"
        >
          Perubahan berhasil disimpan.
        </div>
      )}

      <AdminMapsClient maps={maps} />
    </main>
  );
}
