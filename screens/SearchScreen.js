import React, { useState, useMemo } from 'react';
import { View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useTasks, URGENCY_META } from '../context/TasksContext';

export default function SearchScreen({ navigation }) {
  const { tasks } = useTasks();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return tasks.filter((t) => t.title.toLowerCase().includes(normalized));
  }, [query, tasks]);

  const renderItem = ({ item }) => {
    const meta = URGENCY_META[item.urgency] || URGENCY_META.media;
    return (
      <TouchableOpacity
        style={styles.resultCard}
        onPress={() => navigation.navigate('Detalhes', { taskId: item.id })}
        activeOpacity={0.8}
      >
        <View style={styles.resultContent}>
          <Text style={[styles.resultTitle, item.completed && styles.resultTitleDone]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.resultMetaRow}>
            <Text style={[styles.resultUrgency, { color: meta.color }]}>● {meta.label}</Text>
            <Text style={styles.resultStatus}>{item.completed ? 'Concluída' : 'Pendente'}</Text>
            {item.dueDate ? <Text style={styles.resultDate}>⏰ {item.dueDate}</Text> : null}
          </View>
        </View>
        <Text style={styles.resultArrow}>→</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar por título da tarefa..."
          placeholderTextColor="#555"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
        {query ? (
          <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {query.trim() === '' ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🔍</Text>
          <Text style={styles.emptyTitle}>Pesquise suas tarefas</Text>
          <Text style={styles.emptyText}>Digite o título da tarefa que você está procurando.</Text>
        </View>
      ) : results.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🤷</Text>
          <Text style={styles.emptyTitle}>Nenhum resultado</Text>
          <Text style={styles.emptyText}>Não encontramos tarefas com "{query}".</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', margin: 18,
    backgroundColor: '#1C1C1C', borderRadius: 14, borderWidth: 1,
    borderColor: '#2A2A2A', paddingHorizontal: 14, paddingVertical: 12,
  },
  searchIcon: { fontSize: 16, marginRight: 10 },
  searchInput: { flex: 1, color: '#FFFFFF', fontSize: 15 },
  clearIcon: { color: '#666', fontSize: 16, paddingHorizontal: 4 },

  listContainer: { paddingHorizontal: 18, paddingBottom: 20 },
  resultCard: {
    backgroundColor: '#1C1C1C', padding: 14, borderRadius: 14, marginBottom: 10,
    flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#2A2A2A',
  },
  resultContent: { flex: 1 },
  resultTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '500', marginBottom: 6 },
  resultTitleDone: { textDecorationLine: 'line-through', color: '#666' },
  resultMetaRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  resultUrgency: { fontSize: 12, fontWeight: '600' },
  resultStatus: { color: '#666', fontSize: 12 },
  resultDate: { color: '#555', fontSize: 12 },
  resultArrow: { color: '#7C6AF7', fontSize: 18, marginLeft: 10 },

  emptyState: { alignItems: 'center', paddingHorizontal: 40, paddingTop: 60 },
  emptyIcon: { fontSize: 52, marginBottom: 16 },
  emptyTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '600', marginBottom: 8 },
  emptyText: { color: '#555', fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
