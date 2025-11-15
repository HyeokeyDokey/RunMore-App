import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Link, useSegments } from 'expo-router';
// ⭐️ [수정] FontAwesome 대신 lucide-react-native를 가져옵니다.
import { Activity, Trophy } from 'lucide-react-native'; 
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function TabBar() {
  const { bottom } = useSafeAreaInsets();
  const segments = useSegments();
  const activeTab = segments[0] || 'index';
  
  if (activeTab === 'run' || activeTab === 'record-detail') {
    return null;
  }

  return (
    <View style={[styles.navContainer, { height: 60 + bottom }]}>
      
      {/* 1. 홈 탭 버튼 */}
      <Link href="/" asChild>
        <TouchableOpacity style={styles.tabButton}>
          {activeTab === 'index' && <View style={styles.activeIndicator} />}
          
          <View style={[styles.iconContainer, activeTab === 'index' && styles.activeIconContainer]}>
            {/* ⭐️ [수정] FontAwesome -> Activity */}
            <Activity 
              size={24}
              color={activeTab === 'index' ? styles.activeIcon.color : styles.inactiveIcon.color}
              style={activeTab === 'index' ? styles.activeIconTransform : null}
            />
          </View>
          
          <Text style={[styles.tabLabel, activeTab === 'index' ? styles.activeLabel : styles.inactiveLabel]}>
            HOME
          </Text>
        </TouchableOpacity>
      </Link>

      {/* 2. 기록 탭 버튼 */}
      <Link href="/records" asChild>
        <TouchableOpacity style={styles.tabButton}>
          {activeTab === 'records' && <View style={styles.activeIndicator} />}
          
          <View style={[styles.iconContainer, activeTab === 'records' && styles.activeIconContainer]}>
            {/* ⭐️ [수정] FontAwesome -> Trophy */}
            <Trophy 
              size={24}
              color={activeTab === 'records' ? styles.activeIcon.color : styles.inactiveIcon.color}
              style={activeTab === 'records' ? styles.activeIconTransform : null}
            />
          </View>
          
          <Text style={[styles.tabLabel, activeTab === 'records' ? styles.activeLabel : styles.inactiveLabel]}>
            RECORDS
          </Text>
        </TouchableOpacity>
      </Link>
      
    </View>
  );
}

const styles = StyleSheet.create({
  navContainer: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    // ⭐️ "검정" 색감 (v0의 bg-card/95 번역)
    backgroundColor: 'rgba(39, 39, 42, 0.95)', 
    // ⭐️ "검정" 색감 (v0의 border-border/50 번역)
    borderTopWidth: 1,
    borderTopColor: '#3f3f46', 
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 8,
    position: 'relative',
  },
  activeIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(34, 197, 94, 0.05)', // 활성 탭 배경 하이라이트
  },
  iconContainer: {
    padding: 8,
    borderRadius: 99,
    marginBottom: 2,
  },
  activeIconContainer: {
    backgroundColor: 'rgba(34, 197, 94, 0.2)', // 활성 아이콘 배경
    shadowColor: "#22c55e",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  activeIcon: {
    color: '#22c55e', // 활성 아이콘 색
  },
  activeIconTransform: {
     transform: [{ scale: 1.1 }], // v0의 scale-110
  },
  inactiveIcon: {
    color: '#a1a1aa', // 비활성 아이콘 색
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  activeLabel: {
    color: '#22c55e', // 활성 텍스트 색
  },
  inactiveLabel: {
    color: '#a1a1aa', // 비활성 텍스트 색
  },
});