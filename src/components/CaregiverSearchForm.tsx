"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CITIES, CARE_TYPES, GENDERS, LANGUAGES, WORK_TYPES } from "@/lib/constants";
import type { Messages } from "@/messages/tr";

const KONYA_DISTRICTS = CITIES["Konya"] ?? [];

interface Props {
  t: Messages;
  locale: string;
  defaults: {
    city: string;
    district: string;
    careType: string;
    workType: string;
    gender: string;
    language: string;
    experience: number;
  };
}

export function CaregiverSearchForm({ t, locale, defaults }: Props) {
  const router = useRouter();
  const [city, setCity] = useState(defaults.city);
  const [district, setDistrict] = useState(defaults.district);

  const isKonya = city === "Konya";
  const districts = useMemo(() => (isKonya ? KONYA_DISTRICTS : []), [isKonya]);

  function handleCityChange(val: string) {
    setCity(val);
    setDistrict("");
  }

  return (
    <form
      className="card mt-8 grid gap-4 p-5 md:grid-cols-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const params = new URLSearchParams();
        fd.forEach((v, k) => { if (v && k !== "_citySelect") params.set(k, String(v)); });
        router.push(`/${locale}/caregivers?${params.toString()}`);
      }}
    >
      {/* Şehir */}
      <label className="field">
        {t.search.city}
        <div className="flex gap-2">
          <select
            className="input w-36 shrink-0"
            name="_citySelect"
            value={isKonya ? "Konya" : city ? "other" : ""}
            onChange={(e) => {
              if (e.target.value === "Konya") handleCityChange("Konya");
              else if (e.target.value === "") handleCityChange("");
              else handleCityChange("");
            }}
          >
            <option value="">{t.search.all}</option>
            <option value="Konya">Konya</option>
            <option value="other">Diğer</option>
          </select>
          {!isKonya && city !== "" && (
            <input
              className="input flex-1"
              name="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Şehir yazın"
            />
          )}
          {isKonya && <input type="hidden" name="city" value="Konya" />}
        </div>
      </label>

      {/* İlçe */}
      <label className="field">
        {t.search.district}
        {isKonya ? (
          <select
            className="input"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
          >
            <option value="">{t.search.all}</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        ) : (
          <input
            className="input"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder={t.search.all}
          />
        )}
      </label>

      {/* Bakım türü */}
      <label className="field">
        {t.search.careType}
        <select className="input" name="careType" defaultValue={defaults.careType}>
          <option value="">{t.search.all}</option>
          {CARE_TYPES.map((c) => (
            <option key={c} value={c}>{t.care[c]}</option>
          ))}
        </select>
      </label>

      {/* Çalışma tercihi */}
      <label className="field">
        {t.search.workType}
        <select className="input" name="workType" defaultValue={defaults.workType}>
          <option value="">{t.search.all}</option>
          {WORK_TYPES.map((w) => (
            <option key={w} value={w}>{t.work[w]}</option>
          ))}
        </select>
      </label>

      {/* Cinsiyet */}
      <label className="field">
        {t.search.gender}
        <select className="input" name="gender" defaultValue={defaults.gender}>
          <option value="">{t.search.all}</option>
          {GENDERS.map((g) => (
            <option key={g} value={g}>{t.gender[g]}</option>
          ))}
        </select>
      </label>

      {/* Dil */}
      <label className="field">
        {t.search.language}
        <select className="input" name="language" defaultValue={defaults.language}>
          <option value="">{t.search.all}</option>
          {LANGUAGES.map((l) => (
            <option key={l} value={l}>{t.spoken[l]}</option>
          ))}
        </select>
      </label>

      {/* Deneyim */}
      <label className="field">
        {t.search.experience}
        <input
          className="input"
          name="experience"
          type="number"
          min={0}
          defaultValue={defaults.experience || ""}
        />
      </label>

      {/* Butonlar */}
      <div className="flex items-end gap-2">
        <button className="btn-primary" type="submit">
          {t.search.applyFilters}
        </button>
        <a className="btn-ghost" href={`/${locale}/caregivers`}>
          {t.search.reset}
        </a>
      </div>
    </form>
  );
}
