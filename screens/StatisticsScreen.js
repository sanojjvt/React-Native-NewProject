import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated } from 'react-native';
import { useTasks, URGENCY_META } from '../context/TasksContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const URGENCY_ORDER = ['alta', 'media', 'baixa'];

export default function StatisticsScreen() {
  const { stats } = useTasks();
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: stats.completionRate,
      duration: 700,
      useNativeDriver: false,
    }).start();
  }, [stats.completionRate]);

  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Navbar title="📊 Estatísticas" subtitle="Acompanhe seu progresso" />

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>{stats.total}</Text>
          <Text style={styles.summaryLabel}>Total</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryNumber, styles.colorDone]}>{stats.completed}</Text>
          <Text style={styles.summaryLabel}>Concluídas</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={[styles.summaryNumber, styles.colorPending]}>{stats.pending}</Text>
          <Text style={styles.summaryLabel}>Pendentes</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Taxa de Conclusão</Text>
        <Text style={[styles.bigPercent, styles.colorDone]}>{stats.completionRate}%</Text>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFillDone, { width: widthInterpolated }]} />
        </View>
        <Text style={styles.progressCaption}>
          {stats.completed} de {stats.total || 0} tarefa(s) concluída(s)
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Taxa de Pendência</Text>
        <Text style={[styles.bigPercent, styles.colorPending]}>{stats.pendingRate}%</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFillPending, { width: `${stats.pendingRate}%` }]} />
        </View>
        <Text style={styles.progressCaption}>
          {stats.pending} tarefa(s) ainda aguardando conclusão
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tarefas por Urgência</Text>
        {URGENCY_ORDER.map((level) => {
          const meta = URGENCY_META[level];
          const count = stats.byUrgency[level];
          const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
          return (
            <View key={level} style={styles.urgencyBlock}>
              <View style={styles.urgencyLabelRow}>
                <Text style={[styles.urgencyDot, { color: meta.color }]}>●</Text>
                <Text style={styles.urgencyLabel}>{meta.label}</Text>
                <Text style={styles.urgencyCount}>{count}</Text>
              </View>
              <View style={styles.miniTrack}>
                <View style={[styles.miniFill, { width: `${pct}%`, backgroundColor: meta.color }]} />
              </View>
            </View>
          );
        })}
      </View>

      {stats.total === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyTitle}>Sem dados ainda</Text>
          <Text style={styles.emptyText}>Crie tarefas para começar a acompanhar suas estatísticas.</Text>
        </View>
      )}

      <Footer />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D0D0D' },

  summaryRow: { flexDirection: 'row', paddingHorizontal: 22, gap: 10, marginBottom: 20 },
  summaryCard: {
    flex: 1, backgroundColor: '#1C1C1C', paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', borderWidth: 1, borderColor: '#2A2A2A',
  },
  summaryNumber: { color: '#7C6AF7', fontSize: 22, fontWeight: '700' },
  summaryLabel: { color: '#666', fontSize: 11, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },
  colorDone: { color: '#3DBD7A' },
  colorPending: { color: '#F0A030' },

  card: {
    backgroundColor: '#1C1C1C', marginHorizontal: 22, marginBottom: 16,
    padding: 18, borderRadius: 16, borderWidth: 1, borderColor: '#2A2A2A',
  },
  cardTitle: { color: '#CCCCCC', fontSize: 13, fontWeight: '600', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  bigPercent: { fontSize: 36, fontWeight: '700', marginBottom: 14 },
  progressTrack: { height: 10, backgroundColor: '#161616', borderRadius: 5, overflow: 'hidden', marginBottom: 10 },
  progressFillDone: { height: '100%', backgroundColor: '#3DBD7A', borderRadius: 5 },
  progressFillPending: { height: '100%', backgroundColor: '#F0A030', borderRadius: 5 },
  progressCaption: { color: '#666', fontSize: 12 },

  urgencyBlock: { marginBottom: 14 },
  urgencyLabelRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  urgencyDot: { fontSize: 12, marginRight: 6 },
  urgencyLabel: { color: '#CCCCCC', fontSize: 13, fontWeight: '500', flex: 1 },
  urgencyCount: { color: '#888', fontSize: 13, fontWeight: '600' },
  miniTrack: { height: 6, backgroundColor: '#161616', borderRadius: 3, overflow: 'hidden' },
  miniFill: { height: '100%', borderRadius: 3 },

  emptyState: { alignItems: 'center', paddingHorizontal: 40, paddingVertical: 30 },
  emptyIcon: { fontSize: 48, marginBottom: 14 },
  emptyTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', marginBottom: 6 },
  emptyText: { color: '#555', fontSize: 13, textAlign: 'center', lineHeight: 19 },
});
