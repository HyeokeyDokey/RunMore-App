import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient'; 
import { AICoachingInsight } from '../components/AICoachingInsight';
import MapView, { Polyline } from 'react-native-maps';

// -----------------------------------------------------------------
// ⭐️ 헬퍼 함수들을 utils/runningUtils.js에서 가져오도록 수정
// -----------------------------------------------------------------
import {
  getDistance,
  formatTime,
  formatPace,
  calculateSplits // ⭐️ 스플릿 계산 함수도 utils로 이동 가정
} from '../utils/runningUtils'; // ⭐️ 경로 확인!

// (만약 아직 runningUtils로 옮기지 않았다면, 이전처럼 함수들을 여기에 두셔도 됩니다)
// ...

export default function RecordDetailPage() {
  const router = useRouter();
  const { id } = useLocalSearchParams(); 
  const [run, setRun] = useState(null); 
  const mapRef = useRef(null);

  useEffect(() => {
    if (id) {
      const loadRunDetails = async () => {
        const runDataString = await AsyncStorage.getItem(id);
        if (runDataString) {
          setRun(JSON.parse(runDataString));
        } else {
          Alert.alert("오류", "기록을 불러오는 데 실패했습니다.");
          router.back();
        }
      };
      loadRunDetails();
    }
  }, [id]);

  const onMapReady = () => {
    if (run && run.path.length > 0 && mapRef.current) {
      mapRef.current.fitToCoordinates(run.path, {
        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
        animated: true,
      });
    }
  };

  if (!run) {
    return (
      <View style={styles.loadingContainer}>
        <FontAwesome name="spinner" size={24} color="#a1a1aa" />
        <Text style={styles.loadingText}>Loading Run Details...</Text>
      </View>
    );
  }

  const splits = calculateSplits(run.path); // utils에서 가져온 함수 사용

  return (
    // ⭐️ [수정] 다크 모드 배경
    <LinearGradient colors={['#18181b', '#18181b']} style={styles.mainContainer}>
      {/* Header (다크 모드) */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
          <FontAwesome name="arrow-left" size={20} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Run Details</Text>
        <TouchableOpacity style={styles.iconButton}>
          <FontAwesome name="share-alt" size={20} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Content (다크 모드) */}
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* Run Stats Card */}
        <View style={[styles.card, styles.primaryBorder]}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Run Complete!</Text>
          </View>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statValuePrimary}>{(run.distance / 1000).toFixed(2)}</Text>
              <Text style={styles.statLabel}>Distance (km)</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{formatTime(run.duration)}</Text>
              <Text style={styles.statLabel}>Total Time</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValueAccent}>{formatPace(run.distance, run.duration)}</Text>
              <Text style={styles.statLabel}>Avg Pace</Text>
            </View>
          </View>
        </View>

        {/* Map Card */}
        <View style={[styles.card, styles.mutedBg]}>
          <MapView
            ref={mapRef}
            style={styles.map}
            onMapReady={onMapReady} // 맵 로딩 완료 시 onMapReady 함수 실행
            pitchEnabled={false} // 3D 각도 비활성화
            rotateEnabled={false} // 회전 비활성화
            scrollEnabled={false} // 스크롤 비활성화
            zoomEnabled={false} // 줌 비활성화
          >
            <Polyline
              coordinates={run.path} // ⭐️ 저장된 경로
              strokeColor="#73e269" // 'RUN' 버튼 초록색
              strokeWidth={4}
            />
          </MapView>
        </View>

        {/* AI Coaching Insight */}
        <AICoachingInsight run={run} />

        {/* Additional Stats - Split Times */}
        <View style={styles.card}>
          <View style={styles.splitHeader}>
            <FontAwesome name="clock-o" size={16} color="#a1a1aa" />
            <Text style={styles.splitTitle}>Split Times (1km)</Text>
          </View>
          
          <View style={styles.splitContainer}>
            {splits.length === 0 ? (
              <View style={styles.emptySplitContainer}>
                <Text style={styles.emptySplitText}>1km 이상 주행 시 구간 기록이 표시됩니다.</Text>
              </View>
            ) : (
              splits.map((split) => (
                <View key={split.km} style={styles.splitRow}>
                  <Text style={styles.splitText}>{split.km} km</Text>
                  <Text style={styles.splitTime}>{split.time}</Text>
                </View>
              ))
            )}
          </View>
        </View>

      </ScrollView>
    </LinearGradient>
  );
}

// -----------------------------------------------------------------
// ⭐️ [수정] StyleSheet (다크 모드)
// -----------------------------------------------------------------
const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 10, backgroundColor: '#18181b' },
  loadingText: { fontSize: 16, color: '#a1a1aa' },
  header: {
    backgroundColor: '#27272a',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#3f3f46',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 40, 
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#ffffff' },
  iconButton: { padding: 8 },
  contentContainer: {
    padding: 16,
    gap: 16, 
    paddingBottom: 80, 
  },
  card: {
    backgroundColor: '#27272a',
    borderRadius: 12,
    padding: 24, 
    borderWidth: 1,
    borderColor: '#3f3f46',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  primaryBorder: {
    borderWidth: 2,
    borderColor: 'rgba(34, 197, 94, 0.3)', 
  },
  mutedBg: {
    backgroundColor: '#18181b', 
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#ffffff' },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around', 
    gap: 24, 
  },
  statBox: { alignItems: 'center' },
  statValuePrimary: { fontSize: 28, fontWeight: 'bold', color: '#22c55e' },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#ffffff' },
  statValueAccent: { fontSize: 28, fontWeight: 'bold', color: '#84cc16' },
  statLabel: { fontSize: 12, color: '#a1a1aa', marginTop: 4 },
  mapPlaceholder: {
    aspectRatio: 16 / 9,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#27272a', // ⭐️ 수정
    borderRadius: 8,
  },
  map: {
    aspectRatio: 16 / 9,
    borderRadius: 8,
  },
  splitTitle: { fontSize: 14, color: '#a1a1aa', fontWeight: '600' },
  splitContainer: { gap: 8 },
  splitRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 14,
  },
  splitText: { color: '#e4e4e7' }, // ⭐️ 밝은 회색
  splitTime: { color: '#ffffff', fontWeight: '600' },
  emptySplitContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptySplitText: {
    fontSize: 14,
    color: '#a1a1aa',
    fontStyle: 'italic',
  },
});