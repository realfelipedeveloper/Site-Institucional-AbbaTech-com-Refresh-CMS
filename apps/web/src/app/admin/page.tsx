import { redirect } from 'next/navigation';
import { refreshRoutes } from '@/lib/refresh-paths';

export default function AdminPage() {
  redirect(refreshRoutes.dashboard);
}
