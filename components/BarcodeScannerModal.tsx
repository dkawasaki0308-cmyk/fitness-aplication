import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { CameraView } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onScanned: (data: string) => void;
}

export default function BarcodeScannerModal({ visible, onClose, onScanned }: Props) {
  return (
    <Modal visible={visible} animationType="slide">
      <View style={styles.wrap}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          onBarcodeScanned={({ data }) => {
            onScanned(data);
            onClose();
          }}
        />
        <TouchableOpacity style={styles.close} onPress={onClose}>
          <Ionicons name="close" size={28} color="#FFF" />
        </TouchableOpacity>
        <View style={styles.frame} />
        <Text style={styles.hint}>バーコードをフレームに合わせてください</Text>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  close: { position: 'absolute', top: 60, right: 20, zIndex: 10 },
  frame: { width: 250, height: 150, borderWidth: 2, borderColor: '#4CAF50', borderRadius: 8 },
  hint: { position: 'absolute', bottom: 100, color: '#FFF', fontSize: 14 },
});
