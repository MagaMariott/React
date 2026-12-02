// Form rules shared by the signup form and the exhibition form.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isEmail(value) {
  return EMAIL.test(String(value).trim());
}

// The password rules, each with its own check so the form can tick them off one by one.
export const PASSWORD_RULES = [
  { id: "length", label: "At least 8 characters", test: (value) => value.length >= 8 },
  { id: "number", label: "At least one number", test: (value) => /\d/.test(value) },
  { id: "special", label: "At least one special character (!, #, ?, …)", test: (value) => /[^A-Za-z0-9\s]/.test(value) },
];

export function checkPassword(value) {
  return PASSWORD_RULES.map((rule) => ({ id: rule.id, label: rule.label, ok: rule.test(value) }));
}

/** @returns {Record<string, string>} field name -> message; empty when the form is valid */
export function validateSignup({ email, password, confirm }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required.";
  else if (!isEmail(email)) errors.email = "Enter an email like name@example.com.";
  if (!password) errors.password = "Password is required.";
  else if (checkPassword(password).some((rule) => !rule.ok)) errors.password = "The password does not meet every rule below.";
  if (!confirm) errors.confirm = "Repeat the password.";
  else if (confirm !== password) errors.confirm = "The two passwords do not match.";
  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required.";
  else if (!isEmail(email)) errors.email = "Enter an email like name@example.com.";
  if (!password) errors.password = "Password is required.";
  return errors;
}

// The same checks the API runs, repeated in the browser so mistakes show before a request.
export function validateExhibition(values) {
  const errors = {};
  const title = values.title.trim();
  const capacity = Number(values.capacity);
  const insuranceCap = Number(values.insuranceCap);

  if (title.length < 3) errors.title = "Give the exhibition a title of at least 3 characters.";
  else if (title.length > 70) errors.title = "Keep the title under 70 characters.";
  if (!values.hall) errors.hall = "Choose a hall.";
  if (!values.opensOn) errors.opensOn = "Enter the opening date.";
  if (!values.closesOn) errors.closesOn = "Enter the closing date.";
  else if (values.opensOn && values.closesOn <= values.opensOn) errors.closesOn = "Closing has to be after opening.";
  if (values.capacity === "" || !Number.isInteger(capacity) || capacity < 1 || capacity > 40) {
    errors.capacity = "Display cases: a whole number from 1 to 40.";
  }
  if (values.insuranceCap === "" || !Number.isFinite(insuranceCap) || insuranceCap < 1000) {
    errors.insuranceCap = "Insurance cap: at least $1,000.";
  }
  if (values.note.trim().length > 240) errors.note = "Keep the note under 240 characters.";
  return errors;
}
