import { GrandHotelApp } from '@/components/GrandHotelApp';
import { getPropertySnapshot } from '@/lib/db';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const snapshot = getPropertySnapshot();
  return <GrandHotelApp initialSnapshot={snapshot} />;
}
