'use client';

import { FormEvent, useMemo, useState } from 'react';
import { getPublicApiOrigin } from '@/lib/platform-paths';

type PublicFormField = {
  id: string;
  fieldKey: string;
  label: string;
  fieldType: string;
  required: boolean;
};

type PublicFormProps = {
  projectCode: string;
  slug: string;
  fields: PublicFormField[];
  successMessage?: string | null;
};

export function PublicForm({
  projectCode,
  slug,
  fields,
  successMessage,
}: PublicFormProps) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((field) => [field.fieldKey, ''])),
  );
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const endpoint = useMemo(
    () => `${getPublicApiOrigin()}/api/forms/public/${projectCode}/${slug}/submissions`,
    [projectCode, slug],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          payloadJson: values,
        }),
      });

      const payload = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(payload.message ?? 'Nao foi possivel enviar o formulario.');
      }

      setValues(Object.fromEntries(fields.map((field) => [field.fieldKey, ''])));
      setFeedback(payload.message ?? successMessage ?? 'Formulario enviado com sucesso.');
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Falha no envio do formulario.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {fields.map((field) => {
        const commonProps = {
          className:
            'w-full rounded-2xl border border-[#d9cbb6] bg-white px-4 py-3 text-sm text-brand-ink',
          value: values[field.fieldKey] ?? '',
          required: field.required,
          onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            setValues((current) => ({
              ...current,
              [field.fieldKey]: event.target.value,
            })),
        };

        return (
          <label key={field.id} className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">
              {field.label}
            </span>
            {field.fieldType === 'textarea' ? (
              <textarea {...commonProps} className={`${commonProps.className} min-h-32`} />
            ) : (
              <input
                {...commonProps}
                type={field.fieldType === 'number' ? 'number' : 'text'}
              />
            )}
          </label>
        );
      })}

      {feedback ? (
        <div className="rounded-2xl border border-[#d9cbb6] bg-[#faf6f0] px-4 py-3 text-sm text-slate-700">
          {feedback}
        </div>
      ) : null}

      <button
        className="rounded-2xl bg-brand-teal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-ink disabled:opacity-70"
        disabled={submitting}
        type="submit"
      >
        {submitting ? 'Enviando...' : 'Enviar formulario'}
      </button>
    </form>
  );
}
