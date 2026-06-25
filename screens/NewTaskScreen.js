import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useTasks, URGENCY_META } from '../context/TasksContext';

const URGENCY_ORDER = ['alta', 'media', 'baixa'];

function addDaysToToday(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString('pt-BR');
}

function isValidDate(value) {
  if (!value) return true;
  return /^\d{2}\/\d{2}\/\d{4}$/.test(value.trim());
}

export default function NewTaskScreen({ route, navigation }) {
  const { addTask, updateTask, getTaskById } = useTasks();
  const taskId = route.params?.taskId;
  const isEditing = !!taskId;
  const existingTask = isEditing ? getTaskById(taskId) : null;

  const [title, setTitle] = useState(existingTask?.title || '');
  const [description, setDescription] = useState(existingTask?.description || '');
  const [urgency, setUrgency] = useState(existingTask?.urgency || 'media');
  const [dueDate, setDueDate] = useState(existingTask?.dueDate || '');

  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Editar Tarefa' : 'Nova Tarefa' });
  }, [isEditing, navigation]);

  const handleQuickDate = useCallback((days) => {
    setDueDate(addDaysToToday(days));
  }, []);

  const handleSave = useCallback(() => {
    if (!title.trim()) {
      Alert.alert('Atenção', 'Por favor, digite o nome da tarefa!');
      return;
    }
    if (!isValidDate(dueDate)) {
      Alert.alert('Data inválida', 'Use o formato dd/mm/aaaa para a data de entrega.');
      return;
    }

    if (isEditing) {
      updateTask(taskId, {
        title: title.trim(),
        description: description.trim(),
        urgency,
        dueDate: dueDate.trim(),
      });
    } else {
      addTask({ title, description, urgency, dueDate });
    }
    navigation.goBack();
  }, [title, description, urgency, dueDate, isEditing, taskId, addTask, updateTask, navigation]);

  if (isEditing && !existingTask) {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.errorText}>Esta tarefa não foi encontrada. Ela pode já ter sido removida.</Text>
          <TouchableOpacity style={styles.saveButton} onPress={() => navigation.goBack()}>
            <Text style={styles.saveButtonText}>← Voltar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>NOME DA TAREFA</Text>
          <TextInput
            style={styles.input}
            placeholder="Ex: Estudar para a prova"
            placeholderTextColor="#555"
            value={title}
            onChangeText={setTitle}
            maxLength={80}
          />

          <Text style={styles.sectionLabel}>DESCRIÇÃO</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Adicione detalhes sobre esta tarefa..."
            placeholderTextColor="#555"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.sectionLabel}>URGÊNCIA</Text>
          <View style={styles.urgencyRow}>
            {URGENCY_ORDER.map((level) => {
              const meta = URGENCY_META[level];
              const selected = urgency === level;
              return (
                <TouchableOpacity
                  key={level}
                  style={[
                    styles.urgencyOption,
                    { borderColor: selected ? meta.color : '#2A2A2A' },
                    selected && { backgroundColor: meta.bg },
                  ]}
                  onPress={() => setUrgency(level)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.urgencyOptionText, selected && { color: meta.color }]}>
                    ● {meta.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.sectionLabel}>DATA DE ENTREGA (OPCIONAL)</Text>
          <TextInput
            style={styles.input}
            placeholder="dd/mm/aaaa"
            placeholderTextColor="#555"
            value={dueDate}
            onChangeText={setDueDate}
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
            maxLength={10}
          />
          <View style={styles.quickDateRow}>
            <TouchableOpacity style={styles.quickDateChip} onPress={() => handleQuickDate(7)}>
              <Text style={styles.quickDateChipText}>+7 dias</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDateChip} onPress={() => handleQuickDate(15)}>
              <Text style={styles.quickDateChipText}>+15 dias</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.quickDateChip} onPress={() => handleQuickDate(30)}>
              <Text style={styles.quickDateChipText}>+30 dias</Text>
            </TouchableOpacity>
            {dueDate ? (
              <TouchableOpacity style={styles.quickDateChip} onPress={() => setDueDate('')}>
                <Text style={styles.quickDateChipText}>Limpar</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>DATA DE CRIAÇÃO</Text>
          <Text style={styles.readonlyValue}>
            {isEditing ? existingTask.createdAt : new Date().toLocaleDateString('pt-BR')}
          </Text>

          <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.85}>
            <Text style={styles.saveButtonText}>
              {isEditing ? '✓ Salvar Alterações' : '+ Criar Tarefa'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelButtonText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },
  card: {
    backgroundColor: '#1C1C1C', margin: 18, padding: 22,
    borderRadius: 20, borderWidth: 1, borderColor: '#2A2A2A',
  },
  sectionLabel: { color: '#555', fontSize: 10, letterSpacing: 0.8, marginBottom: 8, marginTop: 18 },
  input: {
    backgroundColor: '#161616', color: '#FFFFFF', borderRadius: 12,
    borderWidth: 1, borderColor: '#2A2A2A', paddingHorizontal: 14,
    paddingVertical: 12, fontSize: 15,
  },
  textArea: { minHeight: 100, paddingTop: 12 },
  urgencyRow: { flexDirection: 'row', gap: 8 },
  urgencyOption: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1.5,
    alignItems: 'center', backgroundColor: '#161616',
  },
  urgencyOptionText: { color: '#888', fontSize: 13, fontWeight: '600' },
  quickDateRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  quickDateChip: {
    backgroundColor: '#161616', paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: 16, borderWidth: 1, borderColor: '#2A2A2A',
  },
  quickDateChipText: { color: '#7C6AF7', fontSize: 12, fontWeight: '600' },
  divider: { height: 1, backgroundColor: '#252525', marginTop: 22, marginBottom: 4 },
  readonlyValue: { color: '#999', fontSize: 14, fontWeight: '500' },
  saveButton: {
    backgroundColor: '#7C6AF7', padding: 16, borderRadius: 14,
    alignItems: 'center', marginTop: 26,
    shadowColor: '#7C6AF7', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  cancelButton: { padding: 14, alignItems: 'center', marginTop: 6 },
  cancelButtonText: { color: '#666', fontSize: 14, fontWeight: '600' },
  errorText: { color: '#999', fontSize: 14, textAlign: 'center', marginBottom: 18, lineHeight: 20 },
});
