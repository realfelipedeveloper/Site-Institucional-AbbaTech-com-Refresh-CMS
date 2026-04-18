import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { getPublicNavigation } from '@/lib/public-api';
import { PortalShell } from '@/components/portal/portal-shell';

export const dynamic = 'force-dynamic';

export default async function ProjectLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ projectCode: string }>;
}) {
  const { projectCode } = await params;

  try {
    const navigation = await getPublicNavigation(projectCode);

    return (
      <PortalShell navigation={navigation} projectCode={projectCode}>
        {children}
      </PortalShell>
    );
  } catch {
    notFound();
  }
}
