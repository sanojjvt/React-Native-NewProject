import React, { useState, useCallback } from 'react';
import { View, Text, TouchableOpacity, Switch, StyleSheet, Alert, ScrollView } from 'react-native';
import { useTasks } from '../context/TasksContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function SettingsScreen({ navigation }) {
  const { tasks, clearAllTasks } = useTasks();
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const handleClearAll = useCallback(() => {
    if (tasks.length === 0) {
      Alert.alert('Nenhuma tarefa', 'Não há tarefas para remover.');
      return;
    }
    Alert.alert(
      'Limpar todas as tarefas',
      `Isso removerá permanentemente ${tasks.length} tarefa(s). Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpar tudo', style: 'destructive', onPress: clearAllTasks },
      ]
    );
  }, [tasks, clearAllTasks]);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Navbar title="⚙️ Configurações" subtitle="Personalize sua experiência" />

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Preferências</Text>

        <View style={styles.settingRow}>
          <View style={styles.settingTextGroup}>
            <Text style={styles.settingLabel}>Notificações de tarefas</Text>
            <Text style={styles.settingHint}>Em breve — receba alertas antes do vencimento</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: '#2A2A2A', true: '#7C6AF7' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Acesso Rápido</Text>
        <TouchableOpacity style={styles.linkRow} onPress={() => navigation.navigate('Estatisticas')}>
          <Text style={styles.linkText}>📊 Ver estatísticas</Text>
          <Text style={styles.linkArrow}>→</Text>
        </TouchableOpacity>
        <View style={styles.linkDivider} />
        <TouchableOpacity style={styles.linkRow} onPress={() => navigation.navigate('Pesquisar')}>
          <Text style={styles.linkText}>🔍 Pesquisar tarefas</Text>
          <Text style={styles.linkArrow}>→</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dados</Text>
        <Text style={styles.dataHint}>
          Você tem {tasks.length} tarefa(s) salva(s) nesta sessão.
        </Text>
        <TouchableOpacity style={styles.dangerButton} onPress={handleClearAll} activeOpacity={0.85}>
          <Text style={styles.dangerButtonText}>🗑️ Limpar todas as tarefas</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sobre o App</Text>
        <Text style={styles.aboutText}>
          TaskFlow é um app de tarefas para o seu dia a dia, com estatísticas, busca e organização por urgência.
        </Text>
        <Text style={styles.aboutVersion}>Versão 2.1.0</Text>
      </View>

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  card: {
    backgroundColor: '#1C1C1C', marginHorizontal: 22, marginBottom: 16,
    padding: 18, borderRadius: 16, borderWidth: 1, borderColor: '#2A2A2A',
  },
  cardTitle: { color: '#CCCCCC', fontSize: 13, fontWeight: '600', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 0.5 },

  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  settingTextGroup: { flex: 1, paddingRight: 12 },
  settingLabel: { color: '#FFFFFF', fontSize: 14, fontWeight: '500', marginBottom: 4 },
  settingHint: { color: '#666', fontSize: 12 },

  linkRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  linkText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
  linkArrow: { color: '#7C6AF7', fontSize: 16 },
  linkDivider: { height: 1, backgroundColor: '#252525', marginVertical: 4 },

  dataHint: { color: '#888', fontSize: 13, marginBottom: 14, lineHeight: 18 },
  dangerButton: {
    backgroundColor: '#1E1E1E', padding: 14, borderRadius: 12,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,68,68,0.2)',
  },
  dangerButtonText: { color: '#FF5555', fontSize: 14, fontWeight: '600' },

  aboutText: { color: '#888', fontSize: 13, lineHeight: 19, marginBottom: 10 },
  aboutVersion: { color: '#555', fontSize: 12, fontWeight: '500' },
});
