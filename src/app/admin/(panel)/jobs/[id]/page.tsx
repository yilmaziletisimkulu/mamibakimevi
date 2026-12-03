import Link from "next/link";
import { notFound } from "next/navigation";
import { saveJob, setJobStatus } from "@/app/actions";
import { prisma } from "@/lib/prisma";
import { parseList } from "@/lib/files";
import { CARE_TYPES, WORK_TYPES } from "@/lib/constants";

const CARE_LABELS: Record<string, string> = {
  ELDERLY: "Yaşlı bakımı",
  PATIENT: "Hasta bakımı",
  ALZHEIMER: "Alzheimer / demans",
  DISABILITY: "Engelli bakımı",
  POST_OP: "Ameliyat sonrası",
  PALLIATIVE: "Palyatif bakım",
};

const WORK_LABELS: Record<string, string> = {
  LIVE_IN: "Yatılı",
  DAYTIME: "Gündüzlü",
  HOURLY: "Saatlik",
  FLEXIBLE: "Esnek",
};

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Taslak",
  PENDING: "Onay bekliyor",
  PUBLISHED: "Yayında",
  CLOSED: "Kapatıldı",
};

export default async function JobEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const job = await prisma.jobPosting.findUnique({ where: { id } });
  if (!job) notFound();

  const selectedCare = parseList(job.careTypes);
  const selectedWork = parseList(job.workTypes);

  return (
    <div className="max-w-3xl space-y-6">
      <Link href="/admin/jobs" className="text-sm text-teal hover:underline">
        ← İlan listesine dön
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl">{job.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {STATUS_LABEL[job.status] || job.status} · {job.city}
            {job.district ? ` / ${job.district}` : ""}
            {job.publishedAt ? ` · Yayın: ${new Date(job.publishedAt).toLocaleDateString("tr-TR")}` : ""}
          </p>
        </div>
        {/* Hızlı durum butonları */}
        <div className="flex flex-wrap gap-2">
          {job.status !== "PUBLISHED" && (
            <form action={setJobStatus}>
              <input type="hidden" name="id" value={job.id} />
              <input type="hidden" name="status" value="PUBLISHED" />
              <button className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700">
                ✅ Yayınla
              </button>
            </form>
          )}
          {job.status !== "CLOSED" && (
            <form action={setJobStatus}>
              <input type="hidden" name="id" value={job.id} />
              <input type="hidden" name="status" value="CLOSED" />
              <button className="rounded-full border border-terracotta/40 px-4 py-1.5 text-sm font-semibold text-terracotta hover:bg-terracotta/10">
                🔒 Kapat
              </button>
            </form>
          )}
          {job.status !== "DRAFT" && (
            <form action={setJobStatus}>
              <input type="hidden" name="id" value={job.id} />
              <input type="hidden" name="status" value="DRAFT" />
              <button className="rounded-full border border-ink/20 px-4 py-1.5 text-sm font-semibold text-muted hover:bg-ink/5">
                📝 Taslağa al
              </button>
            </form>
          )}
        </div>
      </div>

      {job.rejectionReason && (
        <div className="card border border-terracotta/30 bg-terracotta/5 p-4 text-sm">
          <p className="font-semibold text-terracotta">Red / kapatma sebebi</p>
          <p className="mt-1">{job.rejectionReason}</p>
        </div>
      )}

      <form action={saveJob} className="card space-y-4 p-6">
        <input type="hidden" name="id" value={job.id} />

        <label className="field">
          Başlık
          <input className="input" name="title" defaultValue={job.title} required />
        </label>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="field">
            Şehir
            <input className="input" name="city" defaultValue={job.city} required />
          </label>
          <label className="field">
            İlçe
            <input className="input" name="district" defaultValue={job.district || ""} />
          </label>
          <label className="field">
            Mahalle
            <input className="input" name="neighbourhood" defaultValue={job.neighbourhood || ""} />
          </label>
        </div>

        <fieldset className="field">
          <legend className="mb-2 text-sm font-semibold">Bakım türleri</legend>
          <div className="flex flex-wrap gap-2">
            {CARE_TYPES.map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 px-3 py-1.5 text-sm has-[:checked]:bg-teal has-[:checked]:text-white has-[:checked]:border-teal transition-all"
              >
                <input
                  type="checkbox"
                  name="careTypes"
                  value={key}
                  className="accent-teal"
                  defaultChecked={selectedCare.includes(key)}
                />
                {CARE_LABELS[key] || key}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend className="mb-2 text-sm font-semibold">Çalışma şekli</legend>
          <div className="flex flex-wrap gap-2">
            {WORK_TYPES.map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-ink/15 px-3 py-1.5 text-sm has-[:checked]:bg-teal has-[:checked]:text-white has-[:checked]:border-teal transition-all"
              >
                <input
                  type="checkbox"
                  name="workTypes"
                  value={key}
                  className="accent-teal"
                  defaultChecked={selectedWork.includes(key)}
                />
                {WORK_LABELS[key] || key}
              </label>
            ))}
          </div>
        </fieldset>

        <label className="field">
          Açıklama
          <textarea className="input min-h-32" name="description" defaultValue={job.description} required />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            İlan sahibi (Ad soyad)
            <input className="input" name="firstName" defaultValue={job.firstName || ""} />
          </label>
          <label className="field">
            Telefon
            <input className="input" name="phone" defaultValue={job.phone || ""} />
          </label>
          <label className="field">
            WhatsApp
            <input className="input" name="whatsapp" defaultValue={job.whatsapp || ""} />
          </label>
          <label className="field">
            E-posta
            <input className="input" name="email" defaultValue={job.email || ""} />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field">
            Durum
            <select className="input" name="status" defaultValue={job.status}>
              <option value="DRAFT">Taslak</option>
              <option value="PENDING">Onay bekliyor</option>
              <option value="PUBLISHED">Yayında</option>
              <option value="CLOSED">Kapatıldı</option>
            </select>
          </label>
          <label className="field">
            Red / kapatma sebebi
            <input className="input" name="rejectionReason" defaultValue={job.rejectionReason || ""} />
          </label>
        </div>

        <button className="btn-primary" type="submit">
          Kaydet
        </button>
      </form>
    </div>
  );
}
