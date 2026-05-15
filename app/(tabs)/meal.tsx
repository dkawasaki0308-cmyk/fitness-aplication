import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Modal,
  TextInput, Pressable, KeyboardAvoidingView, Platform, Alert, ScrollView, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '@/store/useStore';
import type { FavoriteMeal } from '@/store/useStore';
import { MEAL_TIME_CONFIG, MealTime } from '@/types';
import BarcodeScannerModal from '@/components/BarcodeScannerModal';

const MEAL_TIMES: MealTime[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export default function MealScreen() {
  const selectedDate = useStore((s) => s.selectedDate);
  const meals = useStore((s) => s.meals.filter((m) => m.date === selectedDate));
  const favorites = useStore((s) => s.favoriteMeals);
  const addMeal = useStore((s) => s.addMeal);
  const deleteMeal = useStore((s) => s.deleteMeal);
  const addFavorite = useStore((s) => s.addFavorite);
  const removeFavorite = useStore((s) => s.removeFavorite);

  const [modalVisible, setModalVisible] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanning, setScanning] = useState(false);
  const isNative = Platform.OS !== 'web';
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [mealTime, setMealTime] = useState<MealTime>('breakfast');
  const totalCalories = meals.reduce((sum, m) => sum + m.calories, 0);

  const resetForm = () => { setName(''); setCalories(''); setMealTime('breakfast'); };

  const handleAdd = () => {
    const cal = parseFloat(calories);
    if (!name.trim() || isNaN(cal) || cal <= 0) return;
    addMeal({ name: name.trim(), calories: cal, mealTime, date: selectedDate });
    resetForm();
    setModalVisible(false);
  };

  const handleFavoriteAdd = (fav: FavoriteMeal) => {
    addMeal({ name: fav.name, calories: fav.calories, mealTime: fav.mealTime, date: selectedDate });
  };

  const handleSaveToFavorites = () => {
    const cal = parseFloat(calories);
    if (!name.trim() || isNaN(cal) || cal <= 0) return;
    addFavorite({ name: name.trim(), calories: cal, mealTime });
    Alert.alert('保存しました', `「${name}」をお気に入りに追加しました`);
  };

  const handleBarcode = () => setScannerVisible(true);

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    if (scanning) return;
    setScanning(true);
    setScannerVisible(false);
    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${data}.json`);
      const json = await res.json();
      if (json.status === 1 && json.product) {
        const p = json.product;
        setName(p.product_name_ja || p.product_name || data);
        const kcal = p.nutriments?.['energy-kcal_100g'] ?? p.nutriments?.['energy-kcal'] ?? '';
        setCalories(kcal ? String(Math.round(kcal)) : '');
        setModalVisible(true);
      } else {
        Alert.alert('商品が見つかりませんでした');
      }
    } catch {
      Alert.alert('取得に失敗しました');
    } finally {
      setScanning(false);
    }
  };

  const handleDelete = (id: string, mealName: string) => {
    Alert.alert('削除', `「${mealName}」を削除しますか？`, [
      { text: 'キャンセル', style: 'cancel' },
      { text: '削除', style: 'destructive', onPress: () => deleteMeal(id) },
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.totalBar}>
        <Text style={styles.totalLabel}>今日の合計</Text>
        <Text style={styles.totalValue}>{Math.round(totalCalories).toLocaleString()} kcal</Text>
      </View>

      <FlatList
        data={meals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="restaurant-outline" size={56} color="#3A3A3A" />
            <Text style={styles.emptyText}>食事を記録しましょう</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.mealRow}>
            <View style={[styles.mealBar, { backgroundColor: MEAL_TIME_CONFIG[item.mealTime].color }]} />
            <View style={styles.mealInfo}>
              <Text style={styles.mealName}>{item.name}</Text>
              <Text style={styles.mealTimeText}>{MEAL_TIME_CONFIG[item.mealTime].label}</Text>
            </View>
            <Text style={styles.mealCal}>{Math.round(item.calories)} kcal</Text>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={18} color="#616161" />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Scan button - native only */}
      {isNative && (
        <TouchableOpacity style={styles.scanFab} onPress={handleBarcode}>
          {scanning ? <ActivityIndicator color="#FFF" /> : <Ionicons name="barcode-outline" size={24} color="#FFFFFF" />}
        </TouchableOpacity>
      )}

      {/* Add button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      {/* Barcode Scanner */}
      <BarcodeScannerModal
        visible={scannerVisible}
        onClose={() => setScannerVisible(false)}
        onScanned={handleBarcodeScanned}
      />

      {/* Add Meal Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheet}>
          <Text style={styles.sheetTitle}>食事を追加</Text>

          {/* Favorites */}
          {favorites.length > 0 && (
            <View>
              <Text style={styles.sectionLabel}>お気に入り</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.favScroll}>
                {favorites.map((fav) => (
                  <TouchableOpacity key={fav.id} style={styles.favChip} onPress={() => {
                    handleFavoriteAdd(fav);
                    setModalVisible(false);
                  }}>
                    <Text style={styles.favName} numberOfLines={1}>{fav.name}</Text>
                    <Text style={styles.favCal}>{Math.round(fav.calories)} kcal</Text>
                    <TouchableOpacity onPress={() => removeFavorite(fav.id)} style={styles.favDelete}>
                      <Ionicons name="close" size={12} color="#9E9E9E" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          <TextInput
            style={styles.input}
            placeholder="食事名"
            placeholderTextColor="#616161"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="カロリー (kcal)"
            placeholderTextColor="#616161"
            value={calories}
            onChangeText={setCalories}
            keyboardType="decimal-pad"
          />

          <View style={styles.mealTimeRow}>
            {MEAL_TIMES.map((mt) => (
              <TouchableOpacity
                key={mt}
                style={[styles.mealTimeBtn, mealTime === mt && { backgroundColor: MEAL_TIME_CONFIG[mt].color }]}
                onPress={() => setMealTime(mt)}
              >
                <Text style={[styles.mealTimeBtnText, mealTime === mt && styles.mealTimeBtnTextActive]}>
                  {MEAL_TIME_CONFIG[mt].label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.favSaveBtn} onPress={handleSaveToFavorites}>
              <Ionicons name="heart-outline" size={16} color="#FF5722" />
              <Text style={styles.favSaveBtnText}>お気に入り保存</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
              <Text style={styles.addBtnText}>追加</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#121212' },
  totalBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#1E1E1E', paddingHorizontal: 20, paddingVertical: 14, marginBottom: 8,
  },
  totalLabel: { color: '#9E9E9E', fontSize: 14 },
  totalValue: { color: '#4CAF50', fontSize: 20, fontWeight: '700' },
  list: { padding: 16, gap: 10, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyText: { color: '#616161', fontSize: 15 },
  mealRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#1E1E1E',
    borderRadius: 14, overflow: 'hidden', gap: 12, paddingRight: 8,
  },
  mealBar: { width: 5, height: '100%', minHeight: 56 },
  mealInfo: { flex: 1, paddingVertical: 14 },
  mealName: { color: '#FFFFFF', fontSize: 15, fontWeight: '500' },
  mealTimeText: { color: '#9E9E9E', fontSize: 12, marginTop: 2 },
  mealCal: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  deleteBtn: { padding: 8 },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    width: 56, height: 56, borderRadius: 28, backgroundColor: '#4CAF50',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#4CAF50', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
  scanFab: {
    position: 'absolute', bottom: 24, right: 92,
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#1565C0',
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3, shadowRadius: 4, elevation: 4,
  },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  sheet: {
    backgroundColor: '#1E1E1E', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, gap: 14,
  },
  sheetTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  sectionLabel: { color: '#9E9E9E', fontSize: 12, marginBottom: 8 },
  favScroll: { flexGrow: 0, marginBottom: 4 },
  favChip: {
    backgroundColor: '#2C2C2C', borderRadius: 10, padding: 10,
    marginRight: 8, minWidth: 90, maxWidth: 120, position: 'relative',
  },
  favName: { color: '#FFFFFF', fontSize: 12, fontWeight: '600', paddingRight: 16 },
  favCal: { color: '#9E9E9E', fontSize: 11, marginTop: 2 },
  favDelete: { position: 'absolute', top: 6, right: 6 },
  input: {
    backgroundColor: '#2C2C2C', borderRadius: 12, paddingHorizontal: 16,
    paddingVertical: 14, color: '#FFFFFF', fontSize: 15,
  },
  mealTimeRow: { flexDirection: 'row', gap: 6 },
  mealTimeBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10,
    backgroundColor: '#2C2C2C', alignItems: 'center',
  },
  mealTimeBtnText: { color: '#9E9E9E', fontSize: 12, fontWeight: '500' },
  mealTimeBtnTextActive: { color: '#FFFFFF' },
  actionRow: { flexDirection: 'row', gap: 10 },
  favSaveBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, backgroundColor: '#2C2C2C', borderRadius: 14, paddingVertical: 14,
  },
  favSaveBtnText: { color: '#FF5722', fontSize: 14, fontWeight: '600' },
  addBtn: {
    flex: 2, backgroundColor: '#4CAF50', borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
