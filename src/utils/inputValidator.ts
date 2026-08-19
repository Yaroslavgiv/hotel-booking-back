import { ValidationError } from './errors';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parsePositiveId(value: string, fieldName: string): number {
  if (!/^\d+$/.test(value)) {
    throw new ValidationError(`${fieldName} должен быть целым положительным числом`);
  }

  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new ValidationError(`${fieldName} должен быть целым положительным числом`);
  }

  return id;
}

export function parseDate(value: string, fieldName: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`${fieldName} содержит некорректную дату`);
  }
  return date;
}

export function normalizeGuestName(value: string): string {
  const normalizedName = value.trim().replace(/\s+/g, ' ');
  if (normalizedName.length < 2 || normalizedName.length > 100) {
    throw new ValidationError('Имя гостя должно содержать от 2 до 100 символов');
  }
  return normalizedName;
}

export function normalizeGuestEmail(value: string): string {
  const normalizedEmail = value.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
    throw new ValidationError('Укажите корректный email гостя');
  }
  return normalizedEmail;
}
