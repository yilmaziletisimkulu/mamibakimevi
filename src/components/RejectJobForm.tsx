"use client";

import { setJobStatus } from "@/app/actions";

export function RejectJobForm({ id }: { id: string }) {
  return (
    <form
      action={setJobStatus}
      className="flex items-center gap-2"
      onSubmit={(e) => {
        const reason = e.currentTarget.elements.namedItem("rejectionReason") as HTMLInputElement | null;
        if (reason && !reason.value.trim()) {
          if (!confirm("Red sebebi girmediniz. Yine de kapatmak istediğinize emin misiniz?")) {
            e.preventDefault();
          }
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value="CLOSED" />
      <input
        className="input !w-56 !py-1.5"
        name="rejectionReason"
        placeholder="Red sebebi (isteğe bağlı)"
      />
      <button
        type="submit"
        className="rounded-full bg-terracotta/10 px-4 py-1.5 text-sm font-semibold text-terracotta hover:bg-terracotta/20"
      >
        ❌ Reddet / Kapat
      </button>
    </form>
  );
}
