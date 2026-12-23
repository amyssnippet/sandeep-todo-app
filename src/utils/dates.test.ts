import { describe, expect, it } from 'vitest';
import {
  addDaysToDateString,
  formatDueDateLabel,
  getTodayDateString,
  isDueToday,
  isOverdue,
  isUpcoming,
  isValidYMD,
} from './dates';

describe('dates utilities', () => {
  it('formats local date as YYYY-MM-DD', () => {
    const sample = new Date(2026, 11, 23, 23, 45, 0); // Dec 23, 2026 local
    expect(getTodayDateString(sample)).toBe('2026-12-23');
  });

  it('adds and subtracts days across month and year boundaries safely', () => {
    expect(addDaysToDateString('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysToDateString('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDaysToDateString('2024-02-28', 1)).toBe('2024-02-29'); // leap year
  });

  it('validates real calendar YYYY-MM-DD dates', () => {
    expect(isValidYMD('2026-12-23')).toBe(true);
    expect(isValidYMD('2026-02-30')).toBe(false);
    expect(isValidYMD('not-a-date')).toBe(false);
    expect(isValidYMD(null)).toBe(false);
  });

  it('computes overdue, dueToday, and upcoming accurately', () => {
    const today = '2026-12-23';
    expect(isOverdue('2026-12-22', false, today)).toBe(true);
    expect(isOverdue('2026-12-22', true, today)).toBe(false);
    expect(isOverdue('2026-12-23', false, today)).toBe(false);

    expect(isDueToday('2026-12-23', today)).toBe(true);
    expect(isDueToday('2026-12-24', today)).toBe(false);

    expect(isUpcoming('2026-12-24', false, today)).toBe(true);
    expect(isUpcoming('2026-12-24', true, today)).toBe(false);
    expect(isUpcoming('2026-12-23', false, today)).toBe(false);
  });

  it('formats friendly due date labels', () => {
    const today = '2026-12-23';
    expect(formatDueDateLabel('2026-12-23', today)).toBe('Today');
    expect(formatDueDateLabel('2026-12-24', today)).toBe('Tomorrow');
    expect(formatDueDateLabel('2026-12-22', today)).toBe('Yesterday');
    expect(formatDueDateLabel('2026-12-28', today)).toBe('Dec 28');
    expect(formatDueDateLabel('2027-01-05', today)).toContain('2027');
  });
});
