type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const missing: Readonly<Record<string, string>> = {
  name: 'Podaj imię.',
  email: 'Podaj adres e-mail.',
  phone: 'Podaj numer telefonu.',
  service: 'Wybierz usługę.',
  message: 'Opisz, czego potrzebujesz.',
};

function errorFor(field: Field) {
  const value = field.value.trim();
  if (!value) return missing[field.name] ?? 'Uzupełnij pole.';
  if (field.validity.typeMismatch) return 'Podaj poprawny adres e-mail, np. imie@example.com.';
  if (field instanceof HTMLInputElement && field.name === 'name' && value.length < field.minLength) {
    return 'Wpisz co najmniej 2 znaki.';
  }
  if (field instanceof HTMLTextAreaElement && value.length < field.minLength) {
    return 'Wpisz co najmniej 10 znaków.';
  }
  if (field.name === 'phone' && !/^\+?(?:[\s().-]*\d){7,15}[\s().-]*$/.test(value)) {
    return 'Podaj numer zawierający od 7 do 15 cyfr.';
  }
  return '';
}

export function initContact() {
  const form = document.querySelector<HTMLFormElement>('[data-contact]');
  const status = form?.querySelector('[role="status"]');
  const fieldset = form?.querySelector('fieldset');
  if (!form || !status || !fieldset) return;

  const fields = [
    ...form.querySelectorAll<Field>('input[required], select[required], textarea[required]'),
  ];

  function check(field: Field) {
    field.setCustomValidity('');
    const message = errorFor(field);
    field.setCustomValidity(message);
    const error = document.getElementById(`${field.id}-error`);
    if (error) {
      error.textContent = message;
      error.hidden = field.validity.valid;
    }
    if (field.validity.valid) field.removeAttribute('aria-invalid');
    else field.setAttribute('aria-invalid', 'true');
    return field.validity.valid;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    const invalid = fields.filter((field) => !check(field));

    if (invalid.length) {
      invalid[0]?.focus();
      return;
    }

    status.textContent =
      'Dane przeszły walidację. Wiadomość nie została wysłana, ponieważ to projekt demonstracyjny.';
  });
  form.addEventListener('input', (event) => {
    status.textContent = '';
    const field = fields.find((candidate) => candidate === event.target);
    if (field?.hasAttribute('aria-invalid')) check(field);
  });

  form.noValidate = true;
  fieldset.disabled = false;
}
