import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, Users } from 'lucide-react-native';

export default function HomeScreen() {
  const router = useRouter();

  const handleRunPress = () => {
    router.push({ pathname: '/run', params: { mode: 'normal' } });
  };

  const handleGhostPress = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const runKeys = keys.filter(key => key.startsWith('run_'));

      if (runKeys.length === 0) {
        Alert.alert(
          "알림", 
          "측정된 기록이 없습니다. 먼저 달리기를 완료해주세요!",
          [{ text: "확인" }]
        );
      } else {
        router.push({ pathname: '/records', params: { selectionMode: true } });
      }
    } catch (e) {
      console.error("기록을 불러오는 데 실패했습니다.", e);
    }
  };

  return (
    <LinearGradient
      colors={['#18181b', '#27272a']} 
      style={styles.mainContainer}
    >
      <View style={styles.contentContainer}>
        
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {/* ⭐️ [색상 수정] titlePrimary 스타일 적용 */}
            <Text style={styles.titlePrimary}>Run</Text> More
          </Text>
          <Text style={styles.subtitle}>Your AI-Powered Virtual Running Coach</Text>
        </View>

        <View style={styles.buttonAreaContainer}>
          
          <TouchableOpacity
            style={[styles.button, styles.runButton, styles.shadowPrimary]}
            onPress={handleRunPress}
          >
            <Play color={styles.runButtonText.color} size={40} style={styles.icon} />
            <Text style={styles.runButtonText}>RUN</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.ghostButton, styles.shadowAccent]}
            onPress={handleGhostPress}
          >
            <Users color={styles.ghostButtonText.color} size={40} style={styles.icon} />
            <Text style={styles.ghostButtonText}>GHOST RUN</Text>
          </TouchableOpacity>

        </View>
      </View>
    </LinearGradient>
  );
}

// -----------------------------------------------------------------
// ⭐️ [색상 수정] v0의 Tailwind CSS를 새 색상으로 번역
// -----------------------------------------------------------------
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1, 
    paddingBottom: 80, 
  },
  contentContainer: {
    flex: 1,
    alignItems: 'center', 
    justifyContent: 'center', 
    padding: 24, 
  },
  titleContainer: {
    marginBottom: 48, 
    alignItems: 'center', 
    gap: 8, 
  },
  title: {
    fontSize: 60, 
    fontWeight: 'bold',
    letterSpacing: -1, 
    color: '#ffffff', 
  },
  titlePrimary: {
    color: '#73e269', // ⭐️ [색상 수정] 요청하신 초록 계열
  },
  subtitle: {
    fontSize: 18, 
    color: '#a1a1aa', 
  },
  buttonAreaContainer: {
    width: '100%',
    maxWidth: 512, 
    gap: 16, 
  },
  button: {
    height: 128, 
    width: '100%',
    flexDirection: 'row', 
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12, 
    borderWidth: 2, 
    elevation: 8, 
  },
  runButton: {
    backgroundColor: '#73e269', // ⭐️ [색상 수정] 요청하신 초록 계열
    borderColor: '#73e269',
  },
  shadowPrimary: { 
    shadowColor: "#73e269", // ⭐️ [색상 수정] 
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
  },
  ghostButton: {
    backgroundColor: 'transparent', 
    borderColor: '#5e9fff', // ⭐️ [색상 수정] 요청하신 GHOST 색상
  },
  shadowAccent: { 
    shadowColor: "#5e9fff", // ⭐️ [색상 수정]
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 8,
  },
  icon: {
    marginRight: 12, 
  },
  runButtonText: {
    fontSize: 24, 
    fontWeight: 'bold',
    color: 'black', // ⭐️ [색상 수정] 밝은 초록 배경이므로 검은색 텍스트로
  },
  ghostButtonText: {
    fontSize: 24, 
    fontWeight: 'bold',
    color: '#5e9fff', // ⭐️ [색상 수정] 요청하신 GHOST 색상
  },
});