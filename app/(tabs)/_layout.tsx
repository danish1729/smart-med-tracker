import { Image } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, PlusCircle, BarChart } from 'lucide-react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <Tabs
      screenOptions={{
        headerTitle: 'Medicine Reminder',
        headerLeft: () => (
          <Image 
            source={require('../../assets/images/icon.png')} 
            style={{ width: 32, height: 32, marginLeft: 16, borderRadius: 8 }} 
          />
        ),
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        tabBarStyle: {
          backgroundColor: colors.background,
          borderTopColor: colors.border,
        },
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerShown: useClientOnlyValue(false, true),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color }) => <Home size={28} color={color} style={{ marginBottom: -3 }} />,
        }}
      />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add Med',
          tabBarIcon: ({ color }) => <PlusCircle size={28} color={color} style={{ marginBottom: -3 }} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: 'Reports',
          tabBarIcon: ({ color }) => <BarChart size={28} color={color} style={{ marginBottom: -3 }} />,
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          href: null, // Hides the tab
        }}
      />
    </Tabs>
  );
}
