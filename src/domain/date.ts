/** Tanggal kalender (YYYY-MM-DD) menurut zona waktu pengguna. toISOString() memakai UTC dan bisa mundur sehari. */
export function toLocalDate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
