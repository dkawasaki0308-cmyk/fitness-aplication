import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Meal, WorkoutSession, Settings, ExerciseTemplate, MealTime } from '@/types';

const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export interface FavoriteMeal {
  id: string;
  name: string;
  calories: number;
  mealTime: MealTime;
}

export interface WeightEntry {
  id: string;
  date: string;
  weight: number;
}

export interface WaterEntry {
  date: string;
  ml: number;
}

interface AppStore {
  selectedDate: string;
  meals: Meal[];
  workoutSessions: WorkoutSession[];
  settings: Settings;
  favoriteMeals: FavoriteMeal[];
  weightLog: WeightEntry[];
  waterLog: WaterEntry[];

  setSelectedDate: (date: string) => void;

  addMeal: (meal: Omit<Meal, 'id'>) => void;
  deleteMeal: (id: string) => void;

  addFavorite: (meal: Omit<FavoriteMeal, 'id'>) => void;
  removeFavorite: (id: string) => void;

  addWorkoutSession: (date: string) => string;
  deleteWorkoutSession: (id: string) => void;
  addExercise: (sessionId: string, template: ExerciseTemplate) => string;
  addSet: (sessionId: string, exerciseId: string, reps: number, weight: number) => void;
  deleteSet: (sessionId: string, exerciseId: string, setId: string) => void;

  updateSettings: (patch: Partial<Settings>) => void;

  logWeight: (date: string, weight: number) => void;
  deleteWeight: (id: string) => void;

  addWater: (date: string, ml: number) => void;
  setWater: (date: string, ml: number) => void;
}

export const useStore = create<AppStore>()(
  persist(
    (set) => ({
      selectedDate: new Date().toISOString().split('T')[0],
      meals: [],
      workoutSessions: [],
      settings: { targetCalories: 2000, weight: 65, goal: 'maintain' },
      favoriteMeals: [],
      weightLog: [],
      waterLog: [],

      setSelectedDate: (date) => set({ selectedDate: date }),

      addMeal: (meal) =>
        set((s) => ({ meals: [...s.meals, { ...meal, id: uid() }] })),
      deleteMeal: (id) =>
        set((s) => ({ meals: s.meals.filter((m) => m.id !== id) })),

      addFavorite: (meal) =>
        set((s) => ({ favoriteMeals: [...s.favoriteMeals, { ...meal, id: uid() }] })),
      removeFavorite: (id) =>
        set((s) => ({ favoriteMeals: s.favoriteMeals.filter((f) => f.id !== id) })),

      addWorkoutSession: (date) => {
        const id = uid();
        set((s) => ({ workoutSessions: [...s.workoutSessions, { id, date, exercises: [] }] }));
        return id;
      },
      deleteWorkoutSession: (id) =>
        set((s) => ({ workoutSessions: s.workoutSessions.filter((s) => s.id !== id) })),

      addExercise: (sessionId, template) => {
        const id = uid();
        set((s) => ({
          workoutSessions: s.workoutSessions.map((session) =>
            session.id === sessionId
              ? { ...session, exercises: [...session.exercises, { id, ...template, sets: [] }] }
              : session
          ),
        }));
        return id;
      },

      addSet: (sessionId, exerciseId, reps, weight) =>
        set((s) => ({
          workoutSessions: s.workoutSessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  exercises: session.exercises.map((ex) =>
                    ex.id === exerciseId
                      ? { ...ex, sets: [...ex.sets, { id: uid(), reps, weight }] }
                      : ex
                  ),
                }
              : session
          ),
        })),

      deleteSet: (sessionId, exerciseId, setId) =>
        set((s) => ({
          workoutSessions: s.workoutSessions.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  exercises: session.exercises.map((ex) =>
                    ex.id === exerciseId
                      ? { ...ex, sets: ex.sets.filter((st) => st.id !== setId) }
                      : ex
                  ),
                }
              : session
          ),
        })),

      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      logWeight: (date, weight) =>
        set((s) => {
          const existing = s.weightLog.find((w) => w.date === date);
          if (existing) {
            return { weightLog: s.weightLog.map((w) => w.date === date ? { ...w, weight } : w) };
          }
          return { weightLog: [...s.weightLog, { id: uid(), date, weight }] };
        }),
      deleteWeight: (id) =>
        set((s) => ({ weightLog: s.weightLog.filter((w) => w.id !== id) })),

      addWater: (date, ml) =>
        set((s) => {
          const existing = s.waterLog.find((w) => w.date === date);
          if (existing) {
            return { waterLog: s.waterLog.map((w) => w.date === date ? { ...w, ml: w.ml + ml } : w) };
          }
          return { waterLog: [...s.waterLog, { date, ml }] };
        }),
      setWater: (date, ml) =>
        set((s) => {
          const existing = s.waterLog.find((w) => w.date === date);
          if (existing) {
            return { waterLog: s.waterLog.map((w) => w.date === date ? { ...w, ml } : w) };
          }
          return { waterLog: [...s.waterLog, { date, ml }] };
        }),
    }),
    {
      name: 'fitness-store',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export const useDailySummary = (date: string) => {
  const allMeals = useStore((s) => s.meals);
  const allSessions = useStore((s) => s.workoutSessions);
  const settings = useStore((s) => s.settings);

  const meals = allMeals.filter((m) => m.date === date);
  const sessions = allSessions.filter((s) => s.date === date);
  const { targetCalories, weight } = settings;

  const intake = meals.reduce((sum, m) => sum + m.calories, 0);
  const burned = sessions.reduce((sum, session) =>
    sum + session.exercises.reduce((exSum, ex) => {
      const durationHours = (ex.sets.length * 2) / 60;
      return exSum + ex.met * weight * durationHours;
    }, 0), 0);

  const net = intake - burned;
  const remaining = targetCalories - net;

  return { meals, sessions, intake, burned, net, remaining, targetCalories };
};

export const useLastExerciseData = (exerciseName: string, currentSessionId: string) => {
  const allSessions = useStore((s) => s.workoutSessions);
  const pastSessions = allSessions
    .filter((s) => s.id !== currentSessionId)
    .sort((a, b) => b.date.localeCompare(a.date));

  for (const session of pastSessions) {
    const ex = session.exercises.find((e) => e.name === exerciseName);
    if (ex && ex.sets.length > 0) {
      const lastSet = ex.sets[ex.sets.length - 1];
      return { weight: lastSet.weight, reps: lastSet.reps, date: session.date };
    }
  }
  return null;
};

export const useWeeklyCalories = () => {
  const allMeals = useStore((s) => s.meals);
  const allSessions = useStore((s) => s.workoutSessions);
  const settings = useStore((s) => s.settings);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  return days.map((date) => {
    const meals = allMeals.filter((m) => m.date === date);
    const sessions = allSessions.filter((s) => s.date === date);
    const intake = meals.reduce((sum, m) => sum + m.calories, 0);
    const burned = sessions.reduce((sum, s) =>
      sum + s.exercises.reduce((es, ex) => {
        const hours = (ex.sets.length * 2) / 60;
        return es + ex.met * settings.weight * hours;
      }, 0), 0);
    const net = intake - burned;
    const label = date.slice(5).replace('-', '/');
    return { date, net, intake, burned, label, target: settings.targetCalories };
  });
};
