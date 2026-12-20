/** "03 April 2019", matching the old Jekyll `date_to_long_string` format. */
export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric', timeZone: 'UTC' });
}
