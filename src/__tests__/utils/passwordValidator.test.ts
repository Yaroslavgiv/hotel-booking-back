import { validatePassword } from '../../utils/passwordValidator';
import { ValidationError } from '../../utils/errors';

describe('validatePassword', () => {
  it('accepts a strong password', () => {
    expect(() => validatePassword('Hotel2026Secure')).not.toThrow();
  });

  it.each(['Short1', 'onlylowercase1', 'ONLYUPPERCASE1', 'NoDigitsHere'])(
    'rejects weak password %p',
    (password) => {
      expect(() => validatePassword(password)).toThrow(ValidationError);
    }
  );
});
