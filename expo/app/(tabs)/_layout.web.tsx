import { Tabs } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";

import { FloatingTabBar } from "@/components/floating-tab-bar";
import { accent, tabs } from "@/lib/tabs";
import { useUnread } from "@/lib/unread";

export default function TabsLayout() {
  const unread = useUnread();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: accent }} tabBar={(props) => <FloatingTabBar {...props} />}>
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => <SymbolView name={{ web: tab.md }} tintColor={color} size={size} />,
            ...(tab.name === "activity" && unread > 0 ? { tabBarBadge: unread > 99 ? "99+" : unread } : {}),
          }}
        />
      ))}
    </Tabs>
  );
}
