import { useState } from "react";
import { validateExhibition } from "../services/validation.js";
import { Notice } from "./Feedback.jsx";
import Field from "./Field.jsx";

const EMPTY = {
  title: "",
  hall: "",
  opensOn: "",
  closesOn: "",
  capacity: "8",
  insuranceCap: "250000",
  daylight: false,
  status: "planning",
  note: "",
};

function toValues(exhibition) {
  if (!exhibition) return EMPTY;
  return {
    title: exhibition.title,
    hall: exhibition.hall,
    opensOn: exhibition.opensOn,
    closesOn: exhibition.closesOn,
    capacity: String(exhibition.capacity),
    insuranceCap: String(exhibition.insuranceCap),
    daylight: exhibition.daylight,
    status: exhibition.status,
    note: exhibition.note || "",
  };
}

/**
 * The create / edit form for an exhibition.
 * @param {{initial?: object, halls: string[], statuses: string[], pending: boolean,
 *          serverError: Error|null, submitLabel: string, onSubmit: (values: object) => void,
 *          onEdit?: () => void, onCancel: () => void}} props
 */
export default function ExhibitionForm({
  initial,
  halls,
  statuses,
  pending,
  serverError,
  submitLabel,
  onSubmit,
  onEdit,
  onCancel,
}) {
  const [values, setValues] = useState(() => toValues(initial));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  // Field messages from the API (for example a duplicate title) are shown under the
  // same fields as the browser-side ones.
  const serverFields = serverError && serverError.details && serverError.details.fields;
  const shown = { ...(serverFields || {}), ...errors };

  function change(name, value) {
    const next = { ...values, [name]: value };
    setValues(next);
    // An answer from the API describes the previous attempt, so editing clears it.
    if (serverError && onEdit) onEdit();
    // After the first submit attempt, messages update while the user fixes the form.
    if (submitted) setErrors(validateExhibition(next));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    const found = validateExhibition(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({
      ...values,
      title: values.title.trim(),
      note: values.note.trim(),
      capacity: Number(values.capacity),
      insuranceCap: Number(values.insuranceCap),
    });
  }

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      <Field label="Title" error={shown.title}>
        <input value={values.title} onChange={(event) => change("title", event.target.value)} maxLength={80} />
      </Field>

      <div className="form-row">
        <Field label="Hall" error={shown.hall}>
          <select value={values.hall} onChange={(event) => change("hall", event.target.value)}>
            <option value="">Choose a hall</option>
            {halls.map((hall) => (
              <option key={hall} value={hall}>
                {hall}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status" error={shown.status}>
          <select value={values.status} onChange={(event) => change("status", event.target.value)}>
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status[0].toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="form-row">
        <Field label="Opens on" error={shown.opensOn}>
          <input type="date" value={values.opensOn} onChange={(event) => change("opensOn", event.target.value)} />
        </Field>
        <Field label="Closes on" error={shown.closesOn}>
          <input type="date" value={values.closesOn} onChange={(event) => change("closesOn", event.target.value)} />
        </Field>
      </div>

      <div className="form-row">
        <Field label="Display cases" error={shown.capacity} hint="How many artifacts fit: 1 to 40.">
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="40"
            value={values.capacity}
            onChange={(event) => change("capacity", event.target.value)}
          />
        </Field>
        <Field label="Insurance cap, USD" error={shown.insuranceCap} hint="Total insured value the policy covers.">
          <input
            type="number"
            inputMode="numeric"
            min="1000"
            step="1000"
            value={values.insuranceCap}
            onChange={(event) => change("insuranceCap", event.target.value)}
          />
        </Field>
      </div>

      <label className="checkbox">
        <input type="checkbox" checked={values.daylight} onChange={(event) => change("daylight", event.target.checked)} />
        <span>The hall has daylight (light-sensitive artifacts cannot be placed here)</span>
      </label>

      <Field label="Note for the team" error={shown.note} hint={`${values.note.length}/240`}>
        <textarea rows={3} value={values.note} onChange={(event) => change("note", event.target.value)} />
      </Field>

      {serverError && !serverFields ? <Notice tone="error">{serverError.message}</Notice> : null}
      {serverFields ? <Notice tone="error">The depot server rejected some fields. See the messages above.</Notice> : null}

      <div className="form-actions">
        <button type="submit" className="button button-primary" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </button>
        <button type="button" className="button button-quiet" onClick={onCancel} disabled={pending}>
          Cancel
        </button>
      </div>
    </form>
  );
}
