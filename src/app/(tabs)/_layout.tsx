import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/navigation/tab-bar';
import { useIncomingCount } from '@/features/duels/duel-store';

export default function TabsLayout() {
  const incoming = useIncomingCount();
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} />}>
      <Tabs.Screen name="(play)" />
      <Tabs.Screen name="(rankings)" />
      {/* Rozet: yanıt bekleyen düello sayısı (docs/03 §2). */}
      <Tabs.Screen name="(duels)" options={{ tabBarBadge: incoming || undefined }} />
      <Tabs.Screen name="(training)" />
    </Tabs>
  );
}
