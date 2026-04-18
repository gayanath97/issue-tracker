const MIN_LEN = 8;

export function validatePasswordStrength(password: string): string | null {
  if (password.length < MIN_LEN) {
    return `Password must be at least ${MIN_LEN} characters`;
  }
  if (!/[A-Za-z]/.test(password)) {
    return 'Password must include at least one letter';
  }
  if (!/\d/.test(password)) {
    return 'Password must include at least one number';
  }
  return null;
}
