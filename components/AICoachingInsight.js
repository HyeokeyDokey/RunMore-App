import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, ActivityIndicator } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

// ⭐️ (나중에 Firebase/OpenAI 연동 시 이 함수를 수정)
async function fetchAIComment(run) {
  // 지금은 v0처럼 2초간의 가짜(mock) 로딩을 시뮬레이션
  return new Promise((resolve) => {
    setTimeout(() => {
      // (v0의 샘플 텍스트 번역)
      const comment = "훌륭합니다! 이전 달리기보다 평균 페이스를 40초나 단축하셨네요. 특히 2-4km 구간의 페이스 전략이 강력했습니다. 다만 4km 구간에서 약간의 속도 저하가 감지되었습니다. 다음 런닝에서는 이 구간에서 호흡 리듬을 유지하는 데 집중해보세요. 후반 가속(네거티브 스플릿) 전략이 잘 먹히고 있습니다 - 이 기세를 이어가세요!";
      resolve(comment);
    }, 2000);
  });
}

export function AICoachingInsight({ run }) {
  const [isLoading, setIsLoading] = useState(true);
  const [insight, setInsight] = useState("");

  useEffect(() => {
    const getInsight = async () => {
      setIsLoading(true);
      const comment = await fetchAIComment(run); // AI 코멘트 받아오기
      setInsight(comment);
      setIsLoading(false);
    };
    getInsight();
  }, [run]);

  // v0의 UI를 StyleSheet로 번역
  return (
    <LinearGradient
      colors={['rgba(132, 204, 22, 0.05)', 'transparent']} // = from-chart-3/5
      style={styles.card}
    >
      <View style={styles.titleContainer}>
        <View style={styles.iconBackground}>
          <FontAwesome name="magic" size={20} color="#84cc16" />
        </View>
        <Text style={styles.title}>AI Coach's Analysis</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color="#6b7280" />
          <Text style={styles.loadingText}>Analyzing your performance...</Text>
        </View>
      ) : (
        <View style={styles.insightContainer}>
          <Text style={styles.insightText}>{insight}</Text>
          <View style={styles.noteContainer}>
            <Text style={styles.noteText}>
              <Text style={{ fontWeight: 'bold' }}>Note:</Text> This feedback is simulated. (추후 Firebase Functions와 OpenAI API로 생성됩니다.)
            </Text>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

// v0의 Tailwind CSS를 StyleSheet로 번역
const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(132, 204, 22, 0.3)', // = border-chart-3/30
    padding: 24,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  iconBackground: {
    backgroundColor: 'rgba(132, 204, 22, 0.1)', // = bg-chart-3/10
    padding: 8,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 32,
    justifyContent: 'center',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: 14,
  },
  insightContainer: {
    gap: 12,
  },
  insightText: {
    fontSize: 15,
    lineHeight: 22, // = leading-relaxed
    color: '#333',
  },
  noteContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.03)', // = bg-secondary/50
    borderColor: '#e5e7eb', // = border-border
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  noteText: {
    fontSize: 12,
    color: '#6b7280',
  },
});