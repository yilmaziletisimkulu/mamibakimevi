import { CaregiverCard } from "@/components/CaregiverCard";
import { CaregiverSearchForm } from "@/components/CaregiverSearchForm";
import { PageBanner } from "@/components/PageBanner";
import { localeFromParam, getMessages, tPath } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export default async function CaregiversPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale: raw } = await params;
  const locale = localeFromParam(raw);
  const t = getMessages(locale);
  const q = await searchParams;

  const city = String(q.city || "");
  const district = String(q.district || "");
  const careType = String(q.careType || "");
  const workType = String(q.workType || "");
  const gender = String(q.gender || "");
  const language = String(q.language || "");
  const experience = Number(q.experience || 0);

  const where: Prisma.CaregiverWhereInput = { status: "APPROVED" };
  if (city) where.city = city;
  if (district) where.district = district;
  if (gender) where.gender = gender;
  if (experience) where.experienceYears = { gte: experience };
  if (careType) where.careTypes = { contains: careType };
  if (workType) where.workTypes = { contains: workType };
  if (language) where.languages = { contains: `"${language}"` };

  let list: Awaited<ReturnType<typeof prisma.caregiver.findMany>> = [];
  try {
    list = await prisma.caregiver.findMany({
      where,
      orderBy: { publishedAt: "desc" },
    });
  } catch {
    // DB bağlantısı yoksa boş liste ile devam et
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <PageBanner
        src="/images/search-banner.jpg"
        alt={t.images.search}
        title={t.search.title}
        subtitle={t.search.subtitle}
      />

      <CaregiverSearchForm
        t={t}
        locale={locale}
        defaults={{ city, district, careType, workType, gender, language, experience }}
      />

      {list.length === 0 ? (
        <p className="mt-10 text-muted">{t.search.empty}</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((c) => (
            <CaregiverCard key={c.id} locale={locale} caregiver={c} />
          ))}
        </div>
      )}
    </div>
  );
}
