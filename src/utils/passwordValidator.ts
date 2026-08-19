import { ValidationError } from './errors';

export function validatePassword(password: string): void {
  if (password.length < 8 || password.length > 128) {
    throw new ValidationError('Пароль должен содержать от 8 до 128 символов');
  }
  if (!/[a-zа-я]/u.test(password) || !/[A-ZА-Я]/u.test(password) || !/\d/u.test(password)) {
    throw new ValidationError(
      'Пароль должен содержать строчную и заглавную буквы, а также цифру'
    );
  }
}
