import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { MEAL_TIME_CONFIG } from '@/types';
import type { Meal } from '@/types';

interface Props {
  meals: Meal[];
  intake: number;
  net: number;
  remaining: number;
  targetCalories: number;
}

const SIZE = 220;
const SW = 30;
const C = SIZE / 2;
const R = (SIZE - SW) / 2;

function polar(angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: C + R * Math.cos(rad), y: C + R * Math.sin(rad) };
}

function arc(startDeg: number, sweepDeg: number): string {
  if (sweepDeg >= 359.9) {
    const a = polar(0);
    const b = polar(180);
    return `M${a.x} ${a.y} A${R} ${R} 0 1 1 ${b.x} ${b.y} A${R} ${R} 0 1 1 ${a.x} ${a.y}`;
  }
  const s = polar(startDeg);
  const e = polar(startDeg + sweepDeg);
  const large = sweepDeg > 180 ? 1 : 0;
  return `M${s.x} ${s.y} A${R} ${R} 0 ${large} 1 ${e.x} ${e.y}`;
}

export default function CalorieDonutChart({ meals, intake, net, remaining, targetCalories }: Props) {
  const isOver = net > targetCalories;

  const segments = () => {
    if (intake === 0) return [{ d: arc(0, 359.9), color: '#2A2A2A' }];

    const groups: Record<string, number> = {};
    for (const m of meals) groups[m.mealTime] = (groups[m.mealTime] ?? 0) + m.calories;

    const total = Math.max(intake, targetCalories);
    const result: { d: string; color: string }[] = [];
    let angle = 0;

    for (const [mt, cal] of Object.entries(groups)) {
      const sweep = (cal / total) * 360;
      result.push({ d: arc(angle, sweep - 0.5), color: MEAL_TIME_CONFIG[mt as keyof typeof MEAL_TIME_CONFIG].color });
      angle += sweep;
    }

    if (remaining > 0) {
      const sweep = (remaining / total) * 360;
      result.push({ d: arc(angle, sweep - 0.5), color: '#2A2A2A' });
    }

    return result;
  };

  return (
    <View style={styles.wrap}>
      <Svg width={SIZE} height={SIZE}>
        <Path d={arc(0, 359.9)} stroke="#1E1E1E" strokeWidth={SW} fill="none" />
        {segments().map((seg, i) => (
          <Path key={i} d={seg.d} stroke={seg.color} strokeWidth={SW} fill="none" strokeLinecap="butt" />
        ))}
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.value, isOver && styles.over]}>{Math.round(net).toLocaleString()}</Text>
        <Text style={styles.unit}>kcal</Text>
        <Text style={[styles.sub, isOver && styles.overSub]}>
          {isOver ? `+${Math.round(net - targetCalories)} 超過` : `残り ${Math.round(remaining)}`}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', height: SIZE },
  center: { position: 'absolute', alignItems: 'center' },
  value: { fontSize: 36, fontWeight: '700', color: '#FFF', lineHeight: 40 },
  over: { color: '#FF5252' },
  unit: { fontSize: 13, color: '#9E9E9E' },
  sub: { fontSize: 11, color: '#9E9E9E', marginTop: 2 },
  overSub: { color: '#FF8A80' },
});
