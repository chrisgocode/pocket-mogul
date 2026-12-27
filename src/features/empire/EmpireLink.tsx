import { useRouter } from 'expo-router';

import { selectEmpire } from '@/application/empireView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ListRow } from '@/ui/ListRow';

export function EmpireLink() {
  const router = useRouter();
  const { companies, runningCount, linkCount } = selectEmpire(useGameSnapshot(), getContent());
  if (companies.length === 0) return null;
  const ready = companies.filter((company) => company.status === 'ready').length;
  const synergies = `${runningCount} of ${linkCount} synergies running`;
  return (
    <ListRow
      variant="card"
      title="Your empire"
      subtitle={ready === 0 ? synergies : `${synergies} · ${ready} ready to go public`}
      value="→"
      onPress={() => router.push('/businesses/empire')}
    />
  );
}
