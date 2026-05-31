import { format, isAfter, isBefore, addDays, startOfDay, parseISO, isValid } from 'date-fns';

export function formatDate(dateString) {
  if (!dateString) return null;
  try {
    const d = parseISO(dateString);
    if (!isValid(d)) return null;
    return format(d, 'MMM d, yyyy');
  } catch {
    return null;
  }
}

export function formatDateShort(dateString) {
  if (!dateString) return null;
  try {
    const d = parseISO(dateString);
    if (!isValid(d)) return null;
    return format(d, 'MMM d');
  } catch {
    return null;
  }
}

export function formatDateTime(dateString) {
  if (!dateString) return null;
  try {
    const d = parseISO(dateString);
    if (!isValid(d)) return null;
    return format(d, 'MMM d, yyyy h:mm a');
  } catch {
    return null;
  }
}

export function getDueDateStatus(dateString) {
  if (!dateString) return 'none';
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) return 'none';
    const today = startOfDay(new Date());
    const soonThreshold = addDays(today, 3);
    if (isBefore(date, today)) return 'overdue';
    if (isBefore(date, soonThreshold)) return 'due-soon';
    return 'upcoming';
  } catch {
    return 'none';
  }
}

export function toInputDateValue(dateString) {
  if (!dateString) return '';
  try {
    const d = parseISO(dateString);
    if (!isValid(d)) return '';
    return format(d, 'yyyy-MM-dd');
  } catch {
    return '';
  }
}

export function fromInputDateValue(value) {
  if (!value) return null;
  return `${value}T00:00:00.000Z`;
}
