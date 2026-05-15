export type MealTime = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type Goal = 'cut' | 'maintain' | 'bulk';

export interface Meal {
  id: string;
  name: string;
  calories: number;
  mealTime: MealTime;
  date: string;
}

export interface WorkoutSet {
  id: string;
  reps: number;
  weight: number;
}

export interface WorkoutExercise {
  id: string;
  name: string;
  category: string;
  met: number;
  sets: WorkoutSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  exercises: WorkoutExercise[];
}

export interface Settings {
  targetCalories: number;
  weight: number;
  goal: Goal;
}

export interface ExerciseTemplate {
  name: string;
  category: string;
  met: number;
}

export const EXERCISE_TEMPLATES: ExerciseTemplate[] = [
  { name: 'ベンチプレス', category: '胸', met: 3.5 },
  { name: 'ダンベルフライ', category: '胸', met: 3.0 },
  { name: 'プッシュアップ', category: '胸', met: 3.8 },
  { name: 'スクワット', category: '脚', met: 5.0 },
  { name: 'レッグプレス', category: '脚', met: 4.0 },
  { name: 'レッグカール', category: '脚', met: 3.5 },
  { name: 'デッドリフト', category: '背中', met: 6.0 },
  { name: 'ラットプルダウン', category: '背中', met: 3.5 },
  { name: 'バーベルロウ', category: '背中', met: 4.0 },
  { name: 'チンアップ', category: '背中', met: 4.0 },
  { name: 'ショルダープレス', category: '肩', met: 3.5 },
  { name: 'サイドレイズ', category: '肩', met: 3.0 },
  { name: 'フロントレイズ', category: '肩', met: 3.0 },
  { name: 'ダンベルカール', category: '腕', met: 3.0 },
  { name: 'バーベルカール', category: '腕', met: 3.0 },
  { name: 'トライセップスプレスダウン', category: '腕', met: 3.0 },
  { name: 'クランチ', category: '体幹', met: 3.8 },
  { name: 'プランク', category: '体幹', met: 3.0 },
  { name: 'レッグレイズ', category: '体幹', met: 3.5 },
  { name: 'ランニング', category: '有酸素', met: 8.0 },
  { name: 'ロープジャンプ', category: '有酸素', met: 10.0 },
  { name: 'バイク', category: '有酸素', met: 6.0 },
];

export const MEAL_TIME_CONFIG: Record<MealTime, { label: string; color: string }> = {
  breakfast: { label: '朝食', color: '#FF9800' },
  lunch:     { label: '昼食', color: '#2196F3' },
  dinner:    { label: '夕食', color: '#4CAF50' },
  snack:     { label: '間食', color: '#9C27B0' },
};

export const GOAL_CONFIG: Record<Goal, { label: string; description: string }> = {
  cut:      { label: '減量', description: 'カロリー不足で体脂肪を減らす' },
  maintain: { label: '維持', description: '収支ゼロで現状をキープ' },
  bulk:     { label: '増量', description: 'カロリー余剰で筋肉を増やす' },
};
