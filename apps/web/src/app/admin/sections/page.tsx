import { redirect } from 'next/navigation';
import { refreshRoutes } from '@/lib/refresh-paths';

export default function AdminSectionsPage() {
  redirect(refreshRoutes.sections);
}
