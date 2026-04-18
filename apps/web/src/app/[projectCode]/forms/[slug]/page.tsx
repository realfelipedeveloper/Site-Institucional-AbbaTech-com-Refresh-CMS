import { notFound } from 'next/navigation';
import { PublicForm } from '@/components/portal/public-form';

export const dynamic = 'force-dynamic';

type PublicFormResponse = {
  id: string;
  name: string;
  slug: string;
  successMessage: string | null;
  project: {
    code: string;
    name: string;
    publicTitle: string | null;
  };
  fields: Array<{
    id: string;
    fieldKey: string;
    label: string;
    fieldType: string;
    required: boolean;
  }>;
};

async function getPublicForm(projectCode: string, slug: string) {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3011/api';
  const response = await fetch(`${apiBase}/forms/public/${projectCode}/${slug}`, {
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error('Formulario publico indisponivel.');
  }

  return (await response.json()) as PublicFormResponse;
}

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ projectCode: string; slug: string }>;
}) {
  const { projectCode, slug } = await params;

  try {
    const form = await getPublicForm(projectCode, slug);

    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <section className="rounded-[2rem] border border-[#d9cbb6] bg-white p-8 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-teal">
            Formulario publico
          </p>
          <h1 className="mt-3 text-4xl font-black text-brand-ink">{form.name}</h1>
          <p className="mt-4 text-base leading-8 text-slate-700">
            Canal público do projeto {form.project.publicTitle ?? form.project.name}.
          </p>

          <div className="mt-8">
            <PublicForm
              fields={form.fields}
              projectCode={projectCode}
              slug={slug}
              successMessage={form.successMessage}
            />
          </div>
        </section>
      </div>
    );
  } catch {
    notFound();
  }
}
