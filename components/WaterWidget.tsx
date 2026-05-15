import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '@/store/useStore';

const GOAL_ML = 2000;
const STEP = 250;

interface Props {
  date: string;
}

export default function WaterWidget({ date }: Props) {
  const waterLog = useStore((s) => s.waterLog);
  const addWater = useStore((s) => s.addWater);
  const setWater = useStore((s) => s.setWater);

  const current = waterLog.find((w) => w.date === date)?.ml ?? 0;
  const progress = Math.min(current / GOAL_ML, 1);
  const cups = Math.round(current / STEP);
  const totalCups = GOAL_ML / STEP;

  const handleAdd = () => addWater(date, STEP);
  const handleRemove = () => {
    if (current >= STEP) setWater(date, current - STEP);
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Ionicons name="water" size={16} color="#2196F3" />
        <Text style={styles.title}>水分摂取</Text>
        <Text style={styles.value}>{current} / {GOAL_ML} ml</Text>
      </View>

      <View style={styles.bar}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.cups}>
        {Array.from({ length: totalCups }).map((_, i) => (
          <Ionicons
            key={i}
            name={i < cups ? 'water' : 'water-outline'}
            size={18}
            color={i < cups ? '#2196F3' : '#2A2A2A'}
          />
        ))}
      </View>

      <View style={styles.btns}>
        <TouchableOpacity style={styles.btn} onPress={handleRemove} disabled={current === 0}>
          <Ionicons name="remove" size={20} color={current === 0 ? '#3A3A3A' : '#9E9E9E'} />
        </TouchableOpacity>
        <Text style={styles.stepLabel}>+{STEP}ml</Text>
        <TouchableOpacity style={[styles.btn, styles.addBtn]} onPress={handleAdd}>
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginTop: 16,
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 16,
    gap: 10,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  value: { color: '#2196F3', fontSize: 13, fontWeight: '600' },
  bar: { height: 6, backgroundColor: '#2A2A2A', borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: '#2196F3', borderRadius: 3 },
  cups: { flexDirection: 'row', gap: 4 },
  btns: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  btn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#2A2A2A', alignItems: 'center', justifyContent: 'center',
  },
  addBtn: { backgroundColor: '#1565C0' },
  stepLabel: { flex: 1, textAlign: 'center', color: '#9E9E9E', fontSize: 13 },
});
