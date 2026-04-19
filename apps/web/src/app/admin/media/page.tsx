import { redirect } from 'next/navigation';
import { refreshRoutes } from '@/lib/refresh-paths';

export default function AdminMediaPage() {
  redirect(refreshRoutes.media);
}
