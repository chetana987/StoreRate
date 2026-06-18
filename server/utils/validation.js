const validateUserInput = ({ name, email, password, address }) => {
  const errors = [];
  if (!name || name.length < 20 || name.length > 60) {
    errors.push('Name must be between 20 and 60 characters');
  }
  if (!address || address.length > 400) {
    errors.push('Address must not exceed 400 characters');
  }
  if (!password || password.length < 8 || password.length > 16) {
    errors.push('Password must be between 8 and 16 characters');
  } else if (!/[A-Z]/.test(password)) {
    errors.push('Password must include at least one uppercase letter');
  } else if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must include at least one special character');
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Invalid email format');
  }
  return errors;
};

module.exports = { validateUserInput };
