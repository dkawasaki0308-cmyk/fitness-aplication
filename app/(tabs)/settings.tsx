import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Polyline, Circle as SvgCircle, Line } from 'react-native-svg';
import { useStore } from '@/store/useStore';
import { GOAL_CONFIG, Goal } from '@/types';

const GOALS: Goal[] = ['cut', 'maintain', 'bulk'];

export default function SettingsScreen() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const weightLog = useStore((s) => s.weightLog);
  const logWeight = useStore((s) => s.logWeight);
  const deleteWeight = useStore((s) => s.deleteWeight);

  const [targetCal, setTargetCal] = useState(String(settings.targetCalories));
  const [weight, setWeight] = useState(String(settings.weight));
  const [todayWeight, setTodayWeight] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const todayEntry = weightLog.find((w) => w.date === today);

  useEffect(() => {
    if (todayEntry) setTodayWeight(String(todayEntry.weight));
  }, []);

  useEffect(() => {
    const cal = parseInt(targetCal);
    if (!isNaN(cal) && cal > 0) updateSettings({ targetCalories: cal });
  }, [targetCal]);

  useEffect(() => {
    const w = parseFloat(weight);
    if (!isNaN(w) && w > 0) updateSettings({ weight: w });
  }, [weight]);

  const handleLogWeight = () => {
    const w = parseFloat(todayWeight);
    if (isNaN(w) || w <= 0) return;
    logWeight(today, w);
    Alert.alert('記録しました', `${w}kg を記録しました`);
  };

  const sorted = [...weightLog].sort((a, b) => a.date.localeCompare(b.date)).slice(-14);

  const minW = sorted.length > 0 ? Math.min(...sorted.map((w) => w.weight)) - 1 : 50;
  const maxW = sorted.length > 0 ? Math.max(...sorted.map((w) => w.weight)) + 1 : 80;
  const chartW = 300;
  const chartH = 80;

  const points = sorted.map((entry, i) => {
    const x = sorted.length > 1 ? (i / (sorted.length - 1)) * chartW : chartW / 2;
    const y = chartH - ((entry.weight - minW) / (maxW - minW)) * chartH;
    return { x, y, ...entry };
  });

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      <SectionTitle label="基本設定" />
      <View style={styles.card}>
        <SettingRow icon="flag" iconColor="#2196F3" label="目標カロリー" unit="kcal / 日">
          <TextInput
            style={styles.valueInput}
            value={targetCal}
            onChangeText={setTargetCal}
            keyboardType="number-pad"
            selectTextOnFocus
          />
        </SettingRow>
        <Divider />
        <SettingRow icon="body" iconColor="#9C27B0" label="体重（カロリー計算用）" unit="kg">
          <TextInput
            style={styles.valueInput}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            selectTextOnFocus
          />
        </SettingRow>
      </View>

      <SectionTitle label="体重記録" />
      <View style={styles.card}>
        <View style={styles.settingRow}>
          <View style={[styles.iconBox, { backgroundColor: '#9C27B022' }]}>
            <Ionicons name="scale" size={18} color="#9C27B0" />
          </View>
          <Text style={styles.settingLabel}>今日の体重</Text>
          <View style={styles.settingRight}>
            <TextInput
              style={styles.valueInput}
              value={todayWeight}
              onChangeText={setTodayWeight}
              keyboardType="decimal-pad"
              placeholder="--"
              placeholderTextColor="#616161"
              selectTextOnFocus
            />
            <Text style={styles.unit}>kg</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.logBtn} onPress={handleLogWeight}>
          <Text style={styles.logBtnText}>記録する</Text>
        </TouchableOpacity>

        {sorted.length >= 2 && (
          <View style={styles.chartWrap}>
            <Text style={styles.chartTitle}>直近14日間の推移</Text>
            <Svg width={chartW} height={chartH + 10}>
              <Polyline
                points={polylinePoints}
                fill="none"
                stroke="#9C27B0"
                strokeWidth={2}
              />
              {points.map((p, i) => (
                <SvgCircle key={i} cx={p.x} cy={p.y} r={3} fill="#9C27B0" />
              ))}
            </Svg>
            <View style={styles.chartLabels}>
              {sorted.length > 0 && (
                <>
                  <Text style={styles.chartLabel}>{sorted[0].date.slice(5).replace('-', '/')}</Text>
                  <Text style={styles.chartLabel}>{sorted[sorted.length - 1].date.slice(5).replace('-', '/')}</Text>
                </>
              )}
            </View>
          </View>
        )}

        {weightLog.length > 0 && (
          <View style={styles.weightHistory}>
            <Text style={styles.chartTitle}>記録履歴</Text>
            {[...weightLog].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7).map((entry) => (
              <View key={entry.id} style={styles.weightRow}>
                <Text style={styles.weightDate}>{entry.date.slice(5).replace('-', '/')}</Text>
                <Text style={styles.weightVal}>{entry.weight} kg</Text>
                <TouchableOpacity onPress={() => deleteWeight(entry.id)}>
                  <Ionicons name="trash-outline" size={16} color="#616161" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      <SectionTitle label="トレーニング目的" />
      <View style={styles.card}>
        {GOALS.map((goal, i) => (
          <React.Fragment key={goal}>
            {i > 0 && <Divider />}
            <TouchableOpacity style={styles.goalRow} onPress={() => updateSettings({ goal })}>
              <View style={styles.goalText}>
                <Text style={styles.goalLabel}>{GOAL_CONFIG[goal].label}</Text>
                <Text style={styles.goalDescription}>{GOAL_CONFIG[goal].description}</Text>
              </View>
              {settings.goal === goal && <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />}
            </TouchableOpacity>
          </React.Fragment>
        ))}
      </View>
    </ScrollView>
  );
}

function SectionTitle({ label }: { label: string }) {
  return <Text style={styles.sectionTitle}>{label}</Text>;
}

function SettingRow({ icon, iconColor, label, unit, children }: {
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  label: string;
  unit: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.settingRow}>
      <View style={[styles.iconBox, { backgroundColor: iconColor + '22' }]}>
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.settingLabel}>{label}</Text>
      <View style={styles.settingRight}>
        {children}
        <Text style={styles.unit}>{unit}</Text>
      </View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#121212' },
  content: { padding: 16, gap: 8, paddingBottom: 40 },
  sectionTitle: {
    color: '#9E9E9E', fontSize: 12, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 0.8,
    marginTop: 16, marginBottom: 6, marginLeft: 4,
  },
  card: { backgroundColor: '#1E1E1E', borderRadius: 16, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: '#2A2A2A', marginLeft: 56 },
  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14, gap: 12,
  },
  iconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  settingLabel: { flex: 1, color: '#FFFFFF', fontSize: 14 },
  settingRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  valueInput: { color: '#FFFFFF', fontSize: 18, fontWeight: '600', minWidth: 60, textAlign: 'right' },
  unit: { color: '#9E9E9E', fontSize: 13 },
  logBtn: {
    marginHorizontal: 16, marginBottom: 16, backgroundColor: '#9C27B0',
    borderRadius: 12, paddingVertical: 12, alignItems: 'center',
  },
  logBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  chartWrap: { paddingHorizontal: 16, paddingBottom: 16, alignItems: 'center' },
  chartTitle: { color: '#9E9E9E', fontSize: 12, alignSelf: 'flex-start', marginBottom: 8 },
  chartLabels: { flexDirection: 'row', justifyContent: 'space-between', width: 300, marginTop: 4 },
  chartLabel: { color: '#616161', fontSize: 10 },
  weightHistory: { paddingHorizontal: 16, paddingBottom: 16, gap: 8 },
  weightRow: { flexDirection: 'row', alignItems: 'center' },
  weightDate: { flex: 1, color: '#9E9E9E', fontSize: 13 },
  weightVal: { color: '#FFFFFF', fontSize: 14, fontWeight: '600', marginRight: 12 },
  goalRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, gap: 12 },
  goalText: { flex: 1 },
  goalLabel: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  goalDescription: { color: '#9E9E9E', fontSize: 12, marginTop: 2 },
});
