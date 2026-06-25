import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';

import { TasksProvider } from './context/TasksContext';
import HomeScreen from './screens/HomeScreen';
import DetailsScreen from './screens/DetailsScreen';
import NewTaskScreen from './screens/NewTaskScreen';
import StatisticsScreen from './screens/StatisticsScreen';
import SearchScreen from './screens/SearchScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <TasksProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0D0D0D" />
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: '#161616' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: { fontWeight: '600' },
            animation: 'slide_from_right',
            contentStyle: { backgroundColor: '#0D0D0D' },
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />

          <Stack.Screen
            name="Detalhes"
            component={DetailsScreen}
            options={{
              title: 'Detalhes da Tarefa',
              headerBackTitle: 'Voltar',
              headerTintColor: '#7C6AF7',
            }}
          />

          <Stack.Screen
            name="NovaTarefa"
            component={NewTaskScreen}
            options={({ route }) => ({
              title: route.params?.taskId ? 'Editar Tarefa' : 'Nova Tarefa',
              headerBackTitle: 'Voltar',
              headerTintColor: '#7C6AF7',
            })}
          />

          <Stack.Screen
            name="Pesquisar"
            component={SearchScreen}
            options={{
              title: 'Pesquisar Tarefas',
              headerBackTitle: 'Voltar',
              headerTintColor: '#7C6AF7',
            }}
          />

          {/* Estatísticas e Configurações usam o componente Navbar internamente
              como cabeçalho ilustrado, então o header nativo fica só com a seta de voltar */}
          <Stack.Screen
            name="Estatisticas"
            component={StatisticsScreen}
            options={{
              title: '',
              headerStyle: { backgroundColor: '#0D0D0D' },
              headerShadowVisible: false,
              headerTintColor: '#FFFFFF',
              headerBackTitle: 'Voltar',
            }}
          />

          <Stack.Screen
            name="Configuracoes"
            component={SettingsScreen}
            options={{
              title: '',
              headerStyle: { backgroundColor: '#0D0D0D' },
              headerShadowVisible: false,
              headerTintColor: '#FFFFFF',
              headerBackTitle: 'Voltar',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </TasksProvider>
  );
}
