import { HONEYPOT_FIELD } from "@/lib/anti-spam";

// Görünmez honeypot alanı — botlar doldurur, insanlar görmez.
export function HoneypotField() {
  return (
    <div aria-hidden="true" className="hidden">
      <label>
        Bu alanı boş bırakın
        <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}
