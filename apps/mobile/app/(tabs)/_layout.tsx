import { Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import WebShell from '../../components/web/WebShell';

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.4 }}>
      {label}
    </Text>
  );
}

const isWeb = Platform.OS === 'web';

export default function TabLayout() {
  const tabs = (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: isWeb
          ? { display: 'none' }
          : { backgroundColor: '#0d0d0f', borderTopColor: 'rgba(255,255,255,0.06)' },
        tabBarActiveTintColor: '#c9a96e',
        tabBarInactiveTintColor: '#636366',
      }}
    >
      <Tabs.Screen
        name="library"
        options={{
          title: 'My Songs',
          tabBarIcon: ({ focused }) => <TabIcon label="♬" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="roadmap"
        options={{
          title: 'Roadmap',
          tabBarIcon: ({ focused }) => <TabIcon label="◈" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="chords"
        options={{
          title: 'Chord Lab',
          tabBarIcon: ({ focused }) => <TabIcon label="⬡" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="metronome"
        options={{
          title: 'Metronome',
          tabBarIcon: ({ focused }) => <TabIcon label="◷" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ focused }) => <TabIcon label="▦" focused={focused} />,
        }}
      />
    </Tabs>
  );

  if (isWeb) {
    return <WebShell>{tabs}</WebShell>;
  }
  return tabs;
}
