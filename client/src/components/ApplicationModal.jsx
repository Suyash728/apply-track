import { LoaderCircle, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { getApiError } from '../api/applications.js';
import { isJobLink, statuses } from '../applicationFields.js';

const notesLimit = 500;

function Field({ name, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={'application-' + name} className="mb-1.5 block text-sm font-medium text-slate-800">
        {label}
      </label>
      {children}
      {error ? <p id={'application-' + name + '-error'} className="mt-1 text-sm text-red-700">{error}</p> : null}
      {hint ? <p className="mt-1 text-xs text-slate-600">{hint}</p> : null}
    </div>
  );
}

export default function ApplicationModal({ application, onSave, onClose, fallbackFocus }) {
  const dialogRef = useRef(null);
  const companyRef = useRef(null);
  const [form, setForm] = useState(() => ({
    company: application?.company ?? '',
    role: application?.role ?? '',
    status: application?.status ?? 'Applied',
    location: application?.location ?? '',
    jobLink: application?.jobLink ?? '',
    appliedDate: application?.appliedDate?.slice(0, 10) ?? '',
    notes: application?.notes ?? '',
  }));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = document.activeElement;
    const fallback = fallbackFocus.current;
    dialog.showModal();
    companyRef.current.focus();

    return () => {
      dialog.close();
      const nextFocus = trigger?.isConnected ? trigger : fallback;
      nextFocus?.focus();
    };
  }, [fallbackFocus]);

  function inputProps(name) {
    return {
      id: 'application-' + name,
      name,
      value: form[name],
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? 'application-' + name + '-error' : undefined,
      onChange(event) {
        const value = event.target.value;
        setForm((current) => ({ ...current, [name]: value }));
        setErrors((current) => ({ ...current, [name]: undefined }));
        setMessage('');
      },
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;
    setMessage('');

    const values = {
      ...form,
      company: form.company.trim(),
      role: form.role.trim(),
      location: form.location.trim(),
      jobLink: form.jobLink.trim(),
      appliedDate: form.appliedDate || undefined,
    };
    const invalid = {};
    if (!values.company) invalid.company = 'Enter a company.';
    if (!values.role) invalid.role = 'Enter a role.';
    if (values.jobLink && !isJobLink(values.jobLink)) invalid.jobLink = 'Enter a valid HTTP or HTTPS URL.';
    if (application && !values.appliedDate) invalid.appliedDate = 'Enter an applied date.';
    if (values.notes.length > notesLimit) invalid.notes = 'Keep notes to 500 characters or fewer.';
    setErrors(invalid);

    const invalidName = Object.keys(invalid)[0];
    if (invalidName) {
      event.currentTarget.elements.namedItem(invalidName)?.focus();
      return;
    }

    setSaving(true);
    try {
      await onSave(values);
    } catch (error) {
      const details = getApiError(error, 'Could not save the application. Try again.');
      setMessage(details.message);
      setErrors(details.errors);
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="application-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
        <h2 id="application-modal-title" className="text-lg font-semibold tracking-tight">
          {application ? 'Edit application' : 'Add application'}
        </h2>
        <button type="button" aria-label="Close form" onClick={onClose} disabled={saving} className="icon-button">
          <X aria-hidden="true" size={19} />
        </button>
      </div>
      <form onSubmit={handleSubmit} noValidate aria-busy={saving}>
        <div className="space-y-4 p-5 sm:px-6">
          {message ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{message}</p> : null}
          <fieldset disabled={saving} className="grid gap-4 sm:grid-cols-2">
            <Field name="company" label="Company" error={errors.company}>
              <input {...inputProps('company')} ref={companyRef} required className="control w-full" />
            </Field>
            <Field name="role" label="Role" error={errors.role}>
              <input {...inputProps('role')} required className="control w-full" />
            </Field>
            <Field name="status" label="Status" error={errors.status}>
              <select {...inputProps('status')} className="control w-full">
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </Field>
            <Field name="appliedDate" label="Applied date" error={errors.appliedDate} hint={application ? undefined : 'Defaults to today.'}>
              <input {...inputProps('appliedDate')} type="date" className="control w-full" />
            </Field>
            <Field name="location" label="Location" error={errors.location}>
              <input {...inputProps('location')} className="control w-full" />
            </Field>
            <Field name="jobLink" label="Job link" error={errors.jobLink}>
              <input {...inputProps('jobLink')} type="url" placeholder="https://" className="control w-full" />
            </Field>
            <div className="sm:col-span-2">
              <Field name="notes" label="Notes" error={errors.notes} hint={form.notes.length + ' / ' + notesLimit + ' characters'}>
                <textarea {...inputProps('notes')} maxLength={notesLimit} rows={3} className="control block w-full resize-y" />
              </Field>
            </div>
          </fieldset>
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <button type="button" onClick={onClose} disabled={saving} className="button button-secondary">Cancel</button>
          <button type="submit" disabled={saving} className="button button-primary">
            {saving ? <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" /> : null}
            {saving ? 'Saving…' : application ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
