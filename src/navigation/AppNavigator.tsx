import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { HomeScreen } from '../screens/HomeScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ServerListScreen } from '../screens/ServerListScreen';
import { SecurityScreen } from '../screens/SecurityScreen';
import { PersonaScreen } from '../screens/PersonaScreen';
import { StatisticsScreen } from '../screens/StatisticsScreen';

export type RootStackParamList = {
  Home: undefined;
  Settings: undefined;
  ServerList: undefined;
  Security: undefined;
  Persona: undefined;
  Statistics: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#007AFF',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{
            title: 'Phantom VPN',
            headerShown: true,
          }}
        />
        <Stack.Screen
          name="ServerList"
          component={ServerListScreen}
          options={{
            title: 'Server List',
          }}
        />
        <Stack.Screen
          name="Security"
          component={SecurityScreen}
          options={{
            title: 'Security Settings',
          }}
        />
        <Stack.Screen
          name="Persona"
          component={PersonaScreen}
          options={{
            title: 'Persona Management',
          }}
        />
        <Stack.Screen
          name="Statistics"
          component={StatisticsScreen}
          options={{
            title: 'Connection Statistics',
          }}
        />
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            title: 'Settings',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
