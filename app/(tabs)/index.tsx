import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore, useDailySummary } from '@/store/useStore';
import CalorieDonutChart from '@/components/CalorieDonutChart';
import WeeklyChart from '@/components/WeeklyChart';
import WaterWidget from '@/components/WaterWidget';
import { MEAL_TIME_CONFIG } from '@/types';

const formatDate = (dateStr: string) => {
  const today = new Date().toISOString().split('T')[0];
  if (dateStr === today) return '今日';
  const date = new Date(dateStr + 'T00:00:00');
  return `${date.getMonth() + 1}月${date.getDate()}日`;
};

const addDays = (dateStr: string, days: number) => {
  const date = new Date(dateStr + 'T00:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export default function HomeScreen() {
  const selectedDate = useStore((s) => s.selectedDate);
  const setSelectedDate = useStore((s) => s.setSelectedDate);
  const today = new Date().toISOString().split('T')[0];
  const summary = useDailySummary(selectedDate);

  const mealGroups = summary.meals.reduce<Record<string, number>>((acc, m) => {
    acc[m.mealTime] = (acc[m.mealTime] ?? 0) + m.calories;
    return acc;
  }, {});

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Date Navigation */}
      <View style={styles.dateRow}>
        <TouchableOpacity onPress={() => setSelectedDate(addDays(selectedDate, -1))}>
          <Ionicons name="chevron-back" size={24} color="#9E9E9E" />
        </TouchableOpacity>
        <Text style={styles.dateText}>{formatDate(selectedDate)}</Text>
        <TouchableOpacity
          onPress={() => setSelectedDate(addDays(selectedDate, 1))}
          disabled={selectedDate >= today}
        >
          <Ionicons name="chevron-forward" size={24} color={selectedDate >= today ? '#3A3A3A' : '#9E9E9E'} />
        </TouchableOpacity>
      </View>

      {/* Donut Chart */}
      <CalorieDonutChart {...summary} />

      {/* Summary Cards */}
      <View style={styles.cardRow}>
        <SummaryCard label="摂取" value={Math.round(summary.intake)} color="#4CAF50" icon="restaurant" />
        <SummaryCard label="消費" value={Math.round(summary.burned)} color="#FF5722" icon="flame" />
        <SummaryCard label="目標" value={summary.targetCalories} color="#2196F3" icon="flag" />
      </View>

      {/* Legend */}
      {Object.entries(mealGroups).length > 0 && (
        <View style={styles.legend}>
          <Text style={styles.legendTitle}>内訳</Text>
          {Object.entries(mealGroups).map(([mealTime, cal]) => (
            <View key={mealTime} style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: MEAL_TIME_CONFIG[mealTime as keyof typeof MEAL_TIME_CONFIG].color }]} />
              <Text style={styles.legendLabel}>{MEAL_TIME_CONFIG[mealTime as keyof typeof MEAL_TIME_CONFIG].label}</Text>
              <Text style={styles.legendValue}>{Math.round(cal)} kcal</Text>
            </View>
          ))}
          {summary.burned > 0 && (
            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: '#FF5722' }]} />
              <Text style={styles.legendLabel}>筋トレ消費</Text>
              <Text style={styles.legendValue}>−{Math.round(summary.burned)} kcal</Text>
            </View>
          )}
        </View>
      )}

      {/* Water Intake */}
      <WaterWidget date={selectedDate} />

      {/* Weekly Chart */}
      <WeeklyChart />
    </ScrollView>
  );
}

function SummaryCard({ label, value, color, icon }: {
  label: string; value: number; color: string; icon: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={styles.cardValue}>{value.toLocaleString()}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#121212' },
  content: { paddingBottom: 40 },
  dateRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 24, paddingVertical: 16,
  },
  dateText: { fontSize: 20, fontWeight: '700', color: '#FFFFFF', minWidth: 80, textAlign: 'center' },
  cardRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: 8 },
  card: { flex: 1, backgroundColor: '#1E1E1E', borderRadius: 14, padding: 14, alignItems: 'center', gap: 4 },
  cardValue: { fontSize: 18, fontWeight: '700', color: '#FFFFFF' },
  cardLabel: { fontSize: 11, color: '#9E9E9E' },
  legend: { marginTop: 16, marginHorizontal: 16, backgroundColor: '#1E1E1E', borderRadius: 14, padding: 16, gap: 10 },
  legendTitle: { fontSize: 13, color: '#9E9E9E', marginBottom: 4, fontWeight: '600' },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { flex: 1, color: '#FFFFFF', fontSize: 14 },
  legendValue: { color: '#9E9E9E', fontSize: 14 },
});
