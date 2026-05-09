import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from 'react-query';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { AuthProvider } from '@/contexts/AuthContext';
import { VPNProvider } from '@/contexts/VPNContext';
import { BiometricProvider } from '@/contexts/BiometricContext';
import { QuantumProvider } from '@/contexts/QuantumContext';
import { AppNavigator } from '@/navigation/AppNavigator';
import { theme } from '@/theme/theme';

const queryClient = new QueryClient();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={theme}>
            <PaperProvider theme={theme}>
              <AuthProvider>
                <VPNProvider>
                  <BiometricProvider>
                    <QuantumProvider>
                      <NavigationContainer>
                        <StatusBar style="light" backgroundColor="#000000" />
                        <AppNavigator />
                      </NavigationContainer>
                    </QuantumProvider>
                  </BiometricProvider>
                </VPNProvider>
              </AuthProvider>
            </PaperProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
