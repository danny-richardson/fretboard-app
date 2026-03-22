import { View } from 'react-native';
import Sidebar from './Sidebar';
import Header from './Header';

export default function WebShell({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#0d0d0f' }}>
      <Sidebar />
      <View style={{ flex: 1, flexDirection: 'column' }}>
        <Header />
        <View style={{ flex: 1 }}>
          {children}
        </View>
      </View>
    </View>
  );
}
