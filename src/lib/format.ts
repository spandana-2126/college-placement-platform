/** Formats an ISO date (YYYY-MM-DD) as e.g. "18 Dec 2026". */
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatLpa(value: number): string {
  return `₹${value} LPA`;
}
