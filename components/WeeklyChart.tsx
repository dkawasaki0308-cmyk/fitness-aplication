import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Line } from 'react-native-svg';
import { useWeeklyCalories } from '@/store/useStore';

const W = 320;
const H = 100;
const BAR_W = 32;
const GAP = (W - BAR_W * 7) / 8;

export default function WeeklyChart() {
  const data = useWeeklyCalories();
  const maxNet = Math.max(...data.map((d) => d.net), data[0]?.target ?? 2000);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>週間カロリー推移</Text>
      <Svg width={W} height={H + 24}>
        {/* Target line */}
        {data[0] && (
          <Line
            x1={0}
            y1={(1 - data[0].target / (maxNet * 1.1)) * H}
            x2={W}
            y2={(1 - data[0].target / (maxNet * 1.1)) * H}
            stroke="#2196F3"
            strokeWidth={1}
            strokeDasharray="4 4"
          />
        )}
        {data.map((d, i) => {
          const x = GAP + i * (BAR_W + GAP);
          const barH = maxNet > 0 ? (d.net / (maxNet * 1.1)) * H : 0;
          const y = H - barH;
          const color = d.net > d.target ? '#FF5252' : d.net > 0 ? '#4CAF50' : '#2A2A2A';
          const isToday = i === 6;
          return (
            <React.Fragment key={d.date}>
              <Rect
                x={x}
                y={y}
                width={BAR_W}
                height={Math.max(barH, 2)}
                fill={color}
                opacity={isToday ? 1 : 0.6}
                rx={4}
              />
            </React.Fragment>
          );
        })}
      </Svg>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={d.date} style={[styles.label, i === 6 && styles.todayLabel]}>
            {i === 6 ? '今日' : d.label.split('/')[1] + '日'}
          </Text>
        ))}
      </View>
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#4CAF50' }]} />
          <Text style={styles.legendText}>目標内</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#FF5252' }]} />
          <Text style={styles.legendText}>超過</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: '#2196F3' }]} />
          <Text style={styles.legendText}>目標ライン</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
  },
  title: { color: '#9E9E9E', fontSize: 13, fontWeight: '600', alignSelf: 'flex-start', marginBottom: 12 },
  labels: { flexDirection: 'row', width: W, justifyContent: 'space-around', marginTop: 4 },
  label: { color: '#616161', fontSize: 10, width: BAR_W + GAP, textAlign: 'center' },
  todayLabel: { color: '#FFFFFF', fontWeight: '700' },
  legend: { flexDirection: 'row', gap: 16, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: '#9E9E9E', fontSize: 11 },
});
