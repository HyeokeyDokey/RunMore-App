import React, { useState, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// -----------------------------------------------------------------
// 헬퍼 함수 (이전과 동일)
// -----------------------------------------------------------------
const formatTime = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};
const formatDate = (isoString) => {
  const date = new Date(isoString);
  return `${date.getFullYear()}.${(date.getMonth() + 1).toString().padStart(2, '0')}.${date.getDate().toString().padStart(2, '0')}`;
};
const formatPace = (distance, duration) => {
  if (distance === 0 || duration === 0) return '0:00';
  const km = distance / 1000;
  const paceMs = duration / km;
  return formatTime(paceMs);
};
// -----------------------------------------------------------------


export default function RecordsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isSelectionMode = params.selectionMode === 'true';

  const [runs, setRuns] = useState([]);

  useFocusEffect(
    useCallback(() => {
      loadRuns();
    }, [])
  );

  const loadRuns = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const runKeys = keys.filter(key => key.startsWith('run_'));
      const runDataPromises = runKeys.map(async (key) => {
        const item = await AsyncStorage.getItem(key);
        return { ...JSON.parse(item), id: key };
      });
      const runData = await Promise.all(runDataPromises);
      runData.sort((a, b) => new Date(b.date) - new Date(a.date));
      setRuns(runData);
    } catch (e) {
      console.error("기록 로딩 실패", e);
    }
  };

  const handleRecordPress = (record) => {
    if (isSelectionMode) {
      router.replace({
        pathname: '/run',
        params: {
          mode: 'ghost',
          ghostPath: JSON.stringify(record.path),
        }
      });
    } else {
      // ⭐️ [수정] v0의 흐름을 따라 상세 페이지로 이동
      router.push(`/record-detail?id=${record.id}`);
    }
  };

  const handleDeletePress = (recordId) => {
    Alert.alert(
      "기록 삭제", "정말로 삭제하시겠습니까?",
      [
        { text: "취소", style: "cancel" },
        { text: "삭제", onPress: () => deleteRecord(recordId), style: "destructive" }
      ]
    );
  };

  const deleteRecord = async (recordId) => {
    try {
      await AsyncStorage.removeItem(recordId);
      setRuns(prevRuns => prevRuns.filter(run => run.id !== recordId));
    } catch (e) {
      console.error("기록 삭제 실패", e);
    }
  };

  // -----------------------------------------------------------------
  // 렌더링 아이템 (v0 다크 모드 번역)
  // -----------------------------------------------------------------
  const renderRecordItem = ({ item }) => {
    const cardStyle = [
      styles.card,
      isSelectionMode ? styles.cardSelectMode : styles.cardViewMode
    ];

    return (
      <TouchableOpacity style={cardStyle} onPress={() => handleRecordPress(item)}>
        {/* 카드 상단: 날짜, PR 뱃지, 삭제 버튼 */}
        <View style={styles.cardHeader}>
          <View style={styles.dateContainer}>
            <FontAwesome name="calendar" size={14} style={styles.mutedIcon} />
            <Text style={styles.mutedText}>{formatDate(item.date)}</Text>
            {/* {item.isPR && ( // ⭐️ (추후 구현) PR 뱃지 로직
              <View style={styles.badge}>
                <FontAwesome name="trophy" size={12} style={styles.primaryText} />
                <Text style={styles.badgeText}>PR</Text>
              </View>
            )} */}
          </View>
          {!isSelectionMode && (
            <TouchableOpacity onPress={() => handleDeletePress(item.id)} style={styles.deleteButton}>
              <FontAwesome name="trash-o" size={20} color="#ef4444" />
            </TouchableOpacity>
          )}
        </View>

        {/* 카드 하단: 통계 */}
        <View style={styles.statsContainer}>
          {/* 1. 거리 */}
          <View style={styles.statBox}>
            <Text style={styles.statValuePrimary}>{(item.distance / 1000).toFixed(2)}</Text>
            <Text style={styles.statLabel}>km</Text>
          </View>
          {/* 2. 시간 */}
          <View style={styles.statBox}>
            <View style={styles.statValueRow}>
              <FontAwesome name="clock-o" size={16} style={styles.statIcon} />
              <Text style={styles.statValue}>{formatTime(item.duration)}</Text>
            </View>
            <Text style={styles.statLabel}>time</Text>
          </View>
          {/* 3. 페이스 */}
          <View style={styles.statBox}>
            <View style={styles.statValueRow}>
              <FontAwesome name="line-chart" size={16} style={styles.statIconAccent} />
              <Text style={styles.statValueAccent}>{formatPace(item.distance, item.duration)}</Text>
            </View>
            <Text style={styles.statLabel}>pace</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // -----------------------------------------------------------------
  // 메인 렌더링 (v0 다크 모드 번역)
  // -----------------------------------------------------------------
  return (
    // ⭐️ [수정] 다크 모드 배경
    <LinearGradient
      colors={['#18181b', '#18181b']} // v0의 다크 모드 배경
      style={styles.mainContainer}
    >
      {/* v0의 Header 부분 번역 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {isSelectionMode ? "대결할 고스트를 선택하세요" : "My Records"}
        </Text>
        {isSelectionMode && (
          <Text style={styles.headerSubtitle}>Select a past run to race against</Text>
        )}
      </View>

      {/* v0의 List 부분 번역 */}
      {runs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <FontAwesome name="list-alt" size={50} color="#71717a" />
          <Text style={styles.emptyText}>저장된 달리기 기록이 없습니다.</Text>
        </View>
      ) : (
        <FlatList
          data={runs}
          keyExtractor={(item) => item.id}
          renderItem={renderRecordItem}
          contentContainerStyle={styles.listContainer}
        />
      )}
    </LinearGradient>
  );
}

// -----------------------------------------------------------------
// v0의 Tailwind CSS를 StyleSheet로 번역한 부분 (다크 모드)
// -----------------------------------------------------------------
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingBottom: 80, // 하단 탭 여백
  },
  header: {
    backgroundColor: '#27272a', // ⭐️ 다크 모드 카드 배경
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#3f3f46', // ⭐️ 다크 모드 경계선
    paddingTop: 40, // ⭐️ 상단 여백 추가
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff', // ⭐️ 흰색 텍스트
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#a1a1aa', // ⭐️ 옅은 회색
    marginTop: 4,
  },
  listContainer: {
    paddingHorizontal: 16, 
    paddingVertical: 24, 
  },
  card: {
    backgroundColor: '#27272a', // ⭐️ 다크 모드 카드 배경
    borderRadius: 12,
    padding: 16,
    marginBottom: 16, 
    borderWidth: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardViewMode: {
    borderColor: '#3f3f46', // ⭐️ 다크 모드 경계선
  },
  cardSelectMode: {
    borderColor: '#84cc16', // (유지)
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mutedIcon: {
    color: '#a1a1aa', // ⭐️ 옅은 회색
  },
  mutedText: {
    fontSize: 14,
    color: '#a1a1aa', // ⭐️ 옅은 회색
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)', 
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22c55e', 
    marginLeft: 4,
  },
  primaryText: {
    color: '#22c55e',
  },
  deleteButton: {
    padding: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around', 
    gap: 16, 
  },
  statBox: {
    flex: 1, 
    alignItems: 'center',
  },
  statValuePrimary: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#22c55e', // (유지)
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#ffffff', // ⭐️ 흰색 텍스트
  },
  statValueAccent: {
    fontSize: 20,
    fontWeight: '600',
    color: '#84cc16', // (유지)
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    color: '#ffffff', // ⭐️ 흰색
  },
  statIconAccent: {
    color: '#84cc16', // (유지)
  },
  statLabel: {
    fontSize: 12,
    color: '#a1a1aa', // ⭐️ 옅은 회색
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20, // ⭐️ 추가
  },
  emptyText: {
    marginTop: 15,
    fontSize: 18,
    color: '#a1a1aa', // ⭐️ 옅은 회색
    textAlign: 'center', // ⭐️ 추가
  },
});