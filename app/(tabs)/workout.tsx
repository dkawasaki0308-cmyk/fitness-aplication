import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Modal, TextInput, FlatList, Pressable, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore, useLastExerciseData } from '@/store/useStore';
import { EXERCISE_TEMPLATES, ExerciseTemplate, WorkoutExercise, WorkoutSession } from '@/types';

const CATEGORIES = ['全て', '胸', '背中', '脚', '肩', '腕', '体幹', '有酸素'];

export default function WorkoutScreen() {
  const selectedDate = useStore((s) => s.selectedDate);
  const sessions = useStore((s) => s.workoutSessions.filter((s) => s.date === selectedDate));
  const settings = useStore((s) => s.settings);
  const addWorkoutSession = useStore((s) => s.addWorkoutSession);
  const deleteWorkoutSession = useStore((s) => s.deleteWorkoutSession);
  const addExercise = useStore((s) => s.addExercise);
  const addSet = useStore((s) => s.addSet);
  const deleteSet = useStore((s) => s.deleteSet);

  const [exerciseModal, setExerciseModal] = useState<{ sessionId: string } | null>(null);
  const [setModal, setSetModal] = useState<{ sessionId: string; exerciseId: string; exerciseName: string } | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('全て');
  const [search, setSearch] = useState('');
  const [reps, setReps] = useState('10');
  const [weight, setWeight] = useState('60');

  const totalBurned = sessions.reduce((sum, session) =>
    sum + session.exercises.reduce((exSum, ex) => {
      const hours = (ex.sets.length * 2) / 60;
      return exSum + ex.met * settings.weight * hours;
    }, 0), 0);

  const filteredExercises = EXERCISE_TEMPLATES.filter((e) => {
    const matchCat = categoryFilter === '全て' || e.category === categoryFilter;
    const matchSearch = !search || e.name.includes(search);
    return matchCat && matchSearch;
  });

  const handleAddExercise = (template: ExerciseTemplate) => {
    if (!exerciseModal) return;
    addExercise(exerciseModal.sessionId, template);
    setExerciseModal(null);
    setSearch('');
  };

  const handleAddSet = () => {
    if (!setModal) return;
    const r = parseInt(reps);
    const w = parseFloat(weight);
    if (isNaN(r) || r <= 0) return;
    addSet(setModal.sessionId, setModal.exerciseId, r, isNaN(w) ? 0 : w);
    setSetModal(null);
    setReps('10');
    setWeight('60');
  };

  const handleDeleteSession = (id: string) => {
    Alert.alert('削除', 'このワークアウトを削除しますか？', [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => deleteWorkoutSession(id) },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>今日の消費カロリー</Text>
        <Text style={styles.totalValue}>{Math.round(totalBurned)} kcal</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {sessions.length === 0 && (
          <View style={styles.empty}>
            <Ionicons name="barbell-outline" size={56} color="#3A3A3A" />
            <Text style={styles.emptyText}>トレーニングを記録しましょう</Text>
          </View>
        )}

        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            userWeight={settings.weight}
            onAddExercise={() => setExerciseModal({ sessionId: session.id })}
            onAddSet={(exerciseId, exerciseName) =>
              setSetModal({ sessionId: session.id, exerciseId, exerciseName })
            }
            onDeleteSet={(exerciseId, setId) => deleteSet(session.id, exerciseId, setId)}
            onDeleteSession={() => handleDeleteSession(session.id)}
          />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          const id = addWorkoutSession(selectedDate);
          setExerciseModal({ sessionId: id });
        }}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Exercise Picker Modal */}
      <Modal visible={!!exerciseModal} animationType="slide" transparent>
        <Pressable style={styles.overlay} onPress={() => setExerciseModal(null)} />
        <View style={styles.exerciseSheet}>
          <Text style={styles.sheetTitle}>種目を選択</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="種目を検索..."
            placeholderTextColor="#616161"
            value={search}
            onChangeText={setSearch}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, categoryFilter === cat && styles.catChipActive]}
                onPress={() => setCategoryFilter(cat)}
              >
                <Text style={[styles.catChipText, categoryFilter === cat && styles.catChipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <FlatList
            data={filteredExercises}
            keyExtractor={(item) => item.name}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.exerciseItem} onPress={() => handleAddExercise(item)}>
                <View>
                  <Text style={styles.exerciseName}>{item.name}</Text>
                  <Text style={styles.exerciseCategory}>{item.category}</Text>
                </View>
                <Ionicons name="add-circle-outline" size={22} color="#FF5722" />
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Add Set Modal */}
      <Modal visible={!!setModal} animationType="fade" transparent>
        <Pressable style={styles.overlay} onPress={() => setSetModal(null)} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.setSheet}
        >
          <Text style={styles.sheetTitle}>{setModal?.exerciseName}</Text>
          {setModal && <LastDataHint exerciseName={setModal.exerciseName} sessionId={setModal.sessionId} />}
          <Text style={styles.setModalLabel}>重量 (kg)</Text>
          <TextInput
            style={styles.input}
            value={weight}
            onChangeText={setWeight}
            keyboardType="decimal-pad"
            selectTextOnFocus
          />
          <Text style={styles.setModalLabel}>回数</Text>
          <TextInput
            style={styles.input}
            value={reps}
            onChangeText={setReps}
            keyboardType="number-pad"
            selectTextOnFocus
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddSet}>
            <Text style={styles.addBtnText}>セットを追加</Text>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function LastDataHint({ exerciseName, sessionId }: { exerciseName: string; sessionId: string }) {
  const last = useLastExerciseData(exerciseName, sessionId);
  if (!last) return null;
  return (
    <View style={styles.lastHint}>
      <Ionicons name="time-outline" size={13} color="#9E9E9E" />
      <Text style={styles.lastHintText}>前回: {last.weight}kg × {last.reps}回</Text>
    </View>
  );
}

function SessionCard({
  session, userWeight, onAddExercise, onAddSet, onDeleteSet, onDeleteSession,
}: {
  session: WorkoutSession;
  userWeight: number;
  onAddExercise: () => void;
  onAddSet: (exerciseId: string, exerciseName: string) => void;
  onDeleteSet: (exerciseId: string, setId: string) => void;
  onDeleteSession: () => void;
}) {
  const sessionCalories = session.exercises.reduce((sum, ex) => {
    const hours = (ex.sets.length * 2) / 60;
    return sum + ex.met * userWeight * hours;
  }, 0);

  return (
    <View style={styles.sessionCard}>
      <View style={styles.sessionHeader}>
        <Ionicons name="barbell" size={18} color="#FF5722" />
        <Text style={styles.sessionTitle}>ワークアウト</Text>
        <View style={{ flex: 1 }} />
        <Text style={styles.sessionCal}>約 {Math.round(sessionCalories)} kcal</Text>
        <TouchableOpacity onPress={onDeleteSession} style={styles.deleteSessionBtn}>
          <Ionicons name="trash-outline" size={16} color="#616161" />
        </TouchableOpacity>
      </View>

      {session.exercises.map((ex) => (
        <ExerciseBlock
          key={ex.id}
          exercise={ex}
          onAddSet={() => onAddSet(ex.id, ex.name)}
          onDeleteSet={(setId) => onDeleteSet(ex.id, setId)}
        />
      ))}

      <TouchableOpacity style={styles.addExerciseBtn} onPress={onAddExercise}>
        <Ionicons name="add" size={16} color="#FF5722" />
        <Text style={styles.addExerciseBtnText}>種目を追加</Text>
      </TouchableOpacity>
    </View>
  );
}

function ExerciseBlock({
  exercise, onAddSet, onDeleteSet,
}: {
  exercise: WorkoutExercise;
  onAddSet: () => void;
  onDeleteSet: (setId: string) => void;
}) {
  return (
    <View style={styles.exerciseBlock}>
      <View style={styles.exerciseBlockHeader}>
        <View>
          <Text style={styles.exerciseBlockName}>{exercise.name}</Text>
          <Text style={styles.exerciseBlockCat}>{exercise.category}</Text>
        </View>
        <TouchableOpacity onPress={onAddSet} style={styles.addSetBtn}>
          <Text style={styles.addSetBtnText}>+ セット</Text>
        </TouchableOpacity>
      </View>

      {exercise.sets.length > 0 && (
        <View style={styles.setTable}>
          <View style={styles.setTableHeader}>
            <Text style={[styles.setCell, styles.setCellHeader]}>SET</Text>
            <Text style={[styles.setCell, styles.setCellHeader, styles.setCellWide]}>重量</Text>
            <Text style={[styles.setCell, styles.setCellHeader, styles.setCellWide]}>回数</Text>
            <View style={styles.setCellDelete} />
          </View>
          {exercise.sets.map((set, i) => (
            <View key={set.id} style={styles.setRow}>
              <Text style={styles.setCell}>{i + 1}</Text>
              <Text style={[styles.setCell, styles.setCellWide]}>{set.weight} kg</Text>
              <Text style={[styles.setCell, styles.setCellWide]}>{set.reps} 回</Text>
              <TouchableOpacity onPress={() => onDeleteSet(set.id)} style={styles.setCellDelete}>
                <Ionicons name="close" size={14} color="#616161" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#121212' },
  totalBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginBottom: 8,
  },
  totalLabel: { color: '#9E9E9E', fontSize: 14 },
  totalValue: { color: '#FF5722', fontSize: 20, fontWeight: '700' },
  content: { padding: 16, gap: 14, paddingBottom: 96 },
  empty: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#616161', fontSize: 15 },

  sessionCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  sessionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2C2C2C',
  },
  sessionTitle: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  sessionCal: { color: '#FF5722', fontSize: 13 },
  deleteSessionBtn: { padding: 4 },

  exerciseBlock: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#2A2A2A' },
  exerciseBlockHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  exerciseBlockName: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  exerciseBlockCat: { color: '#9E9E9E', fontSize: 11, marginTop: 2 },
  addSetBtn: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#2C2C2C', borderRadius: 8 },
  addSetBtnText: { color: '#FF5722', fontSize: 13, fontWeight: '600' },
  lastHint: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 4 },
  lastHintText: { color: '#9E9E9E', fontSize: 12 },

  setTable: { gap: 4 },
  setTableHeader: { flexDirection: 'row', paddingBottom: 4 },
  setRow: { flexDirection: 'row', alignItems: 'center' },
  setCell: { color: '#FFFFFF', fontSize: 13, width: 36 },
  setCellHeader: { color: '#9E9E9E', fontSize: 11 },
  setCellWide: { flex: 1 },
  setCellDelete: { width: 28, alignItems: 'center' },

  addExerciseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 14,
  },
  addExerciseBtnText: { color: '#FF5722', fontSize: 14, fontWeight: '600' },

  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FF5722',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF5722',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },

  exerciseSheet: {
    height: '75%',
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  sheetTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '700' },
  searchInput: {
    backgroundColor: '#2C2C2C',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 14,
  },
  catScroll: { flexGrow: 0 },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#2C2C2C',
    marginRight: 8,
  },
  catChipActive: { backgroundColor: '#FF5722' },
  catChipText: { color: '#9E9E9E', fontSize: 13 },
  catChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2A2A2A',
  },
  exerciseName: { color: '#FFFFFF', fontSize: 15 },
  exerciseCategory: { color: '#9E9E9E', fontSize: 12, marginTop: 2 },

  setSheet: {
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    gap: 10,
  },
  setModalLabel: { color: '#9E9E9E', fontSize: 13, marginTop: 4 },
  input: {
    backgroundColor: '#2C2C2C',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  addBtn: {
    backgroundColor: '#FF5722',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 6,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
