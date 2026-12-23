/**
 * Local-calendar YYYY-MM-DD date utilities.
 * Using local calendar strings prevents timezone off-by-one shifts.
 */

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatDateToYMD(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(now: Date = new Date()): string {
  return formatDateToYMD(now);
}

export function parseYMDToLocalDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function addDaysToDateString(dateStr: string, days: number): string {
  const parsed = parseYMDToLocalDate(dateStr);
  if (!parsed) return dateStr;
  parsed.setDate(parsed.getDate() + days);
  return formatDateToYMD(parsed);
}

export function isValidYMD(dateStr: string | null): boolean {
  if (!dateStr) return false;
  return parseYMDToLocalDate(dateStr) !== null;
}

export function isOverdue(
  dueDate: string | null,
  completed: boolean,
  todayStr: string = getTodayDateString()
): boolean {
  if (completed || !dueDate) return false;
  return dueDate < todayStr;
}

export function isDueToday(
  dueDate: string | null,
  todayStr: string = getTodayDateString()
): boolean {
  return dueDate !== null && dueDate === todayStr;
}

export function isUpcoming(
  dueDate: string | null,
  completed: boolean,
  todayStr: string = getTodayDateString()
): boolean {
  if (completed || !dueDate) return false;
  return dueDate > todayStr;
}

export function formatDueDateLabel(
  dueDate: string | null,
  todayStr: string = getTodayDateString()
): string {
  if (!dueDate) return '';
  const tomorrowStr = addDaysToDateString(todayStr, 1);
  const yesterdayStr = addDaysToDateString(todayStr, -1);

  if (dueDate === todayStr) return 'Today';
  if (dueDate === tomorrowStr) return 'Tomorrow';
  if (dueDate === yesterdayStr) return 'Yesterday';

  const parsed = parseYMDToLocalDate(dueDate);
  const todayDate = parseYMDToLocalDate(todayStr);
  if (!parsed) return dueDate;

  const sameYear = todayDate ? parsed.getFullYear() === todayDate.getFullYear() : true;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(sameYear ? {} : { year: 'numeric' }),
  });
}
