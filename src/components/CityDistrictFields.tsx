"use client";

import { useMemo, useState } from "react";
import { CITIES, NEIGHBOURHOODS } from "@/lib/constants";

const KONYA_DISTRICTS = CITIES["Konya"] ?? [];

export function CityDistrictFields({
  cityLabel,
  districtLabel,
  neighbourhoodLabel = "Mahalle",
  defaultCity = "",
  defaultDistrict = "",
  defaultNeighbourhood = "",
}: {
  cityLabel: string;
  districtLabel: string;
  neighbourhoodLabel?: string;
  defaultCity?: string;
  defaultDistrict?: string;
  defaultNeighbourhood?: string;
}) {
  const [city, setCity] = useState(defaultCity);
  const [district, setDistrict] = useState(defaultDistrict);

  const isKonya = city === "Konya";

  const neighbourhoods = useMemo(
    () => (isKonya ? NEIGHBOURHOODS["Konya"]?.[district] ?? [] : []),
    [isKonya, district],
  );

  return (
    <>
      {/* Şehir — Konya veya serbest metin */}
      <label className="field">
        {cityLabel}
        <div className="flex gap-2">
          <select
            className="input w-40 shrink-0"
            name="_citySelect"
            value={isKonya ? "Konya" : city ? "other" : ""}
            onChange={(e) => {
              if (e.target.value === "Konya") {
                setCity("Konya");
                setDistrict("");
              } else if (e.target.value === "") {
                setCity("");
                setDistrict("");
              } else {
                setCity("");
                setDistrict("");
              }
            }}
          >
            <option value="">—</option>
            <option value="Konya">Konya</option>
            <option value="other">Diğer şehir</option>
          </select>
          {!isKonya && (
            <input
              className="input flex-1"
              name="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Şehir adı yazın"
              required
            />
          )}
          {isKonya && <input type="hidden" name="city" value="Konya" />}
        </div>
      </label>

      {/* İlçe — Konya'da dropdown, diğerinde serbest */}
      <label className="field">
        {districtLabel}
        {isKonya ? (
          <select
            className="input"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
          >
            <option value="">—</option>
            {KONYA_DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        ) : (
          <input
            className="input"
            name="district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="İlçe (isteğe bağlı)"
          />
        )}
      </label>

      {/* Mahalle — sadece Konya + tanımlı ilçelerde */}
      {neighbourhoods.length > 0 && (
        <label className="field md:col-span-2">
          {neighbourhoodLabel}
          <select
            className="input"
            name="neighbourhood"
            defaultValue={defaultNeighbourhood}
          >
            <option value="">—</option>
            {neighbourhoods.map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </label>
      )}
    </>
  );
}
