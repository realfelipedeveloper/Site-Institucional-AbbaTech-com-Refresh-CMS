import { redirect } from 'next/navigation';
import { refreshRoutes } from '@/lib/refresh-paths';

export default function AdminContentTypesPage() {
  redirect(refreshRoutes.contentTypes);
}
