import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Animated,
  Alert,
  ScrollView,
} from 'react-native';
import { useTasks, URGENCY_META } from '../context/TasksContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

function TaskItem({ item, onToggle, onDelete, onPress }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const urgency = URGENCY_META[item.urgency] || URGENCY_META.media;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
  }, []);

function handleDelete() {
  Animated.timing(fadeAnim, {
    toValue: 0,
    duration: 200,
    useNativeDriver: true,
  }).start(() => onDelete(item.id));
}

  return (
    <Animated.View style={{ opacity: fadeAnim }}>
      <TouchableOpacity
        style={[styles.taskCard, item.completed && styles.taskCardCompleted]}
        onPress={() => onPress(item.id)}
        activeOpacity={0.75}
      >
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={() => onToggle(item.id)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <View style={[styles.checkbox, item.completed && styles.checkboxChecked]}>
            {item.completed && <Text style={styles.checkmark}>✓</Text>}
          </View>
        </TouchableOpacity>

        <View style={styles.taskContent}>
          <Text
            style={[styles.taskTitle, item.completed && styles.taskTitleCompleted]}
            numberOfLines={1}
          >
            {item.title}
          </Text>

          <View style={styles.taskMetaRow}>
            <Text style={styles.taskDate}>📅 {item.createdAt}</Text>
            {item.dueDate ? <Text style={styles.taskDate}>⏰ {item.dueDate}</Text> : null}
          </View>

          <View style={styles.badgeRow}>
            <View style={[styles.urgencyBadge, { backgroundColor: urgency.bg }]}>
              <Text style={[styles.urgencyBadgeText, { color: urgency.color }]}>
                ● {urgency.label}
              </Text>
            </View>
            <View style={[styles.statusBadge, item.completed ? styles.statusDoneBg : styles.statusPendingBg]}>
              <Text style={[styles.statusBadgeText, item.completed ? styles.statusDoneText : styles.statusPendingText]}>
                {item.completed ? 'Concluída' : 'Pendente'}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function HomeScreen({ navigation }) {
  const { tasks, removeTask, toggleComplete, stats } = useTasks();
  const [filter, setFilter] = useState('all');
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const filteredTasks = (() => {
    if (filter === 'active') return tasks.filter((t) => !t.completed);
    if (filter === 'completed') return tasks.filter((t) => t.completed);
    return tasks;
  })();

  const renderItem = ({ item }) => (
    <TaskItem
      item={item}
      onToggle={toggleComplete}
      onDelete={removeTask}
      onPress={(id) => navigation.navigate('Detalhes', { taskId: id })}
    />
  );

  const FILTERS = [
    { key: 'all', label: 'Todas' },
    { key: 'active', label: 'Pendentes' },
    { key: 'completed', label: 'Concluídas' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <Navbar
          title="📋 Minhas Tarefas"
          subtitle="Organize seu dia com eficiência"
          rightActions={[
            {
              icon: '🔍',
              onPress: () => navigation.navigate('Pesquisar'),
              accessibilityLabel: 'Pesquisar tarefas',
            },
            {
              icon: '⚙️',
              onPress: () => navigation.navigate('Configuracoes'),
              accessibilityLabel: 'Configurações',
            },
          ]}
        />

        <Animated.View style={{ opacity: fadeAnim }}>
          <TouchableOpacity
            style={styles.statsCard}
            onPress={() => navigation.navigate('Estatisticas')}
            activeOpacity={0.85}
          >
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statDone]}>{stats.completed}</Text>
                <Text style={styles.statLabel}>Concluídas</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, styles.statPending]}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pendentes</Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${stats.completionRate}%` }]} />
            </View>
            <Text style={styles.statsLink}>Ver estatísticas completas →</Text>
          </TouchableOpacity>
        </Animated.View>

        <View style={styles.filterContainer}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterButton, filter === f.key && styles.filterButtonActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎯</Text>
            <Text style={styles.emptyTitle}>
              {filter === 'all'
                ? 'Nenhuma tarefa ainda'
                : filter === 'active'
                ? 'Nenhuma tarefa pendente'
                : 'Nenhuma tarefa concluída'}
            </Text>
            <Text style={styles.emptyText}>
              {filter === 'all'
                ? 'Toque no botão + para criar sua primeira tarefa!'
                : 'Troque o filtro para ver outras tarefas.'}
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredTasks}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            scrollEnabled={false}
            contentContainerStyle={styles.listContainer}
          />
        )}

        <Footer />
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NovaTarefa')}
        activeOpacity={0.85}
        accessibilityLabel="Criar nova tarefa"
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },

  statsCard: {
    marginHorizontal: 22,
    marginBottom: 20,
    backgroundColor: '#1C1C1C',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    padding: 16,
  },
  statsRow: { flexDirection: 'row', marginBottom: 14 },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { color: '#7C6AF7', fontSize: 22, fontWeight: '700' },
  statDone: { color: '#3DBD7A' },
  statPending: { color: '#F0A030' },
  statLabel: { color: '#666', fontSize: 11, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  progressTrack: { height: 8, backgroundColor: '#161616', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#7C6AF7', borderRadius: 4 },
  statsLink: { color: '#7C6AF7', fontSize: 12, fontWeight: '600', marginTop: 10, textAlign: 'right' },

  filterContainer: { flexDirection: 'row', paddingHorizontal: 22, gap: 8, marginBottom: 18 },
  filterButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  filterButtonActive: { backgroundColor: '#7C6AF7', borderColor: '#7C6AF7' },
  filterText: { color: '#777', fontSize: 13, fontWeight: '500' },
  filterTextActive: { color: '#FFFFFF', fontWeight: '600' },

  listContainer: { paddingHorizontal: 22, paddingBottom: 10 },
  taskCard: {
    backgroundColor: '#1C1C1C',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  taskCardCompleted: { opacity: 0.6, backgroundColor: '#161616' },
  checkboxContainer: { marginRight: 12 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#7C6AF7',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  checkboxChecked: { backgroundColor: '#7C6AF7', borderColor: '#7C6AF7' },
  checkmark: { color: '#FFFFFF', fontSize: 12, fontWeight: 'bold' },
  taskContent: { flex: 1 },
  taskTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '500', marginBottom: 6 },
  taskTitleCompleted: { textDecorationLine: 'line-through', color: '#666' },
  taskMetaRow: { flexDirection: 'row', gap: 12, marginBottom: 6, flexWrap: 'wrap' },
  taskDate: { color: '#555', fontSize: 12 },
  badgeRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  urgencyBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  urgencyBadgeText: { fontSize: 10, fontWeight: '600' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  statusBadgeText: { fontSize: 10, fontWeight: '600' },
  statusPendingBg: { backgroundColor: 'rgba(240,160,48,0.12)' },
  statusPendingText: { color: '#F0A030' },
  statusDoneBg: { backgroundColor: 'rgba(61,189,122,0.12)' },
  statusDoneText: { color: '#3DBD7A' },
  deleteButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(255,68,68,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  deleteButtonText: { fontSize: 18 },

  emptyState: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 50 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', marginBottom: 8 },
  emptyText: { color: '#555', fontSize: 14, textAlign: 'center', lineHeight: 20 },

  fab: {
    position: 'absolute',
    right: 22,
    bottom: 26,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#7C6AF7',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7C6AF7',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  fabIcon: { color: '#FFFFFF', fontSize: 30, fontWeight: '400', marginTop: -2 },
});
