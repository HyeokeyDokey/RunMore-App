import React, { useState, useEffect, useRef, useCallback } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome } from '@expo/vector-icons';

// 1단계: '계산' 함수들 import
import {
  getDistance, // ⭐️ getDistance도 import!
  findGhostTimeAtDistance,
  findGhostDistanceAtTime,
  formatTimeDifference,
  formatTime,
  formatPace
} from '../utils/runningUtils';

// 2단계: 'UI' 컴포넌트들 import
import { RunHeader } from '../components/run/RunHeader';
import { RunStats } from '../components/run/RunStats';
import { RunMap } from '../components/run/RunMap';
import { RunFeedback } from '../components/run/RunFeedback';
import { RunControls } from '../components/run/RunControls';

// -----------------------------------------------------------------
// ⭐️ 헬퍼 함수 코드는 모두 삭제됨
// -----------------------------------------------------------------


export default function RunScreen() {
  // -----------------------------------------------------------
  // 1. '로직'과 '상태'만 남음 (이전과 동일)
  // -----------------------------------------------------------
  const router = useRouter();
  const params = useLocalSearchParams();
  const isGhostMode = params.mode === 'ghost';

  const [status, setStatus] = useState('waiting');
  const [isConfirmingEnd, setIsConfirmingEnd] = useState(false);

  const [path, setPath] = useState([]);
  const [distance, setDistance] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [ghostFeedback, setGhostFeedback] = useState('');
  
  const [nextCheckpoint, setNextCheckpoint] = useState(50);
  const CHECKPOINT_DISTANCE = 50;
  const [nextTimeCheckpoint, setNextTimeCheckpoint] = useState(60000);
  const TIME_CHECKPOINT_MS = 60000;

  const locationWatcher = useRef(null);
  const timer = useRef(null);
  const startTimeRef = useRef(0);
  const distanceRef = useRef(distance);
  const nextTimeCheckpointRef = useRef(nextTimeCheckpoint);

  useEffect(() => { distanceRef.current = distance; }, [distance]);
  useEffect(() => { nextTimeCheckpointRef.current = nextTimeCheckpoint; }, [nextTimeCheckpoint]);
  
  const resetRunState = () => {
    Speech.stop();
    setStatus('waiting');
    setIsConfirmingEnd(false);
    setPath([]);
    setDistance(0);
    distanceRef.current = 0;
    startTimeRef.current = 0;
    setElapsedTime(0);
    setGhostFeedback(isGhostMode ? '고스트와 대결을 시작하세요!' : '새로운 달리기를 시작하세요!');
    setNextCheckpoint(CHECKPOINT_DISTANCE);
    setNextTimeCheckpoint(TIME_CHECKPOINT_MS);
    nextTimeCheckpointRef.current = TIME_CHECKPOINT_MS;
    if (locationWatcher.current) locationWatcher.current.remove();
    if (timer.current) clearInterval(timer.current);
  };
  
  useFocusEffect(useCallback(() => {
    resetRunState();
    return () => resetRunState();
  }, [params.mode, params.ghostPath]));

  useEffect(() => {
    if (status === 'running') {
      if (startTimeRef.current === 0) {
        startTimeRef.current = Date.now();
      } else {
        startTimeRef.current = Date.now() - elapsedTime;
      }
      
      timer.current = setInterval(() => {
        const currentElapsedTime = Date.now() - startTimeRef.current;
        setElapsedTime(currentElapsedTime);

        if (isGhostMode && currentElapsedTime >= nextTimeCheckpointRef.current) {
          runTimeCheckpointComparison(distanceRef.current, nextTimeCheckpointRef.current);
          setNextTimeCheckpoint(prev => prev + TIME_CHECKPOINT_MS);
        }
      }, 1000);
    } else {
      clearInterval(timer.current);
    }
    return () => clearInterval(timer.current);
  }, [status, isGhostMode]);

  const startOrResumeTracking = async () => {
    if (status === 'waiting') {
      const { status: permissionStatus } = await Location.requestForegroundPermissionsAsync();
      if (permissionStatus !== 'granted') {
        Alert.alert('위치 정보 접근 권한이 필요합니다.');
        return;
      }
    }
    
    setStatus('running');
    setIsConfirmingEnd(false);

    locationWatcher.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 1000, distanceInterval: 1 },
      (location) => {
        const newPoint = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          timestamp: location.timestamp,
        };
        
        let lastPoint = null;
        setPath(prevPath => {
            lastPoint = prevPath.length > 0 ? prevPath[prevPath.length-1] : null;
            return [...prevPath, newPoint];
        });

        setDistance(prevDistance => {
            let newTotalDistance = prevDistance;
            if(lastPoint){
                const newDistance = getDistance(lastPoint.latitude, lastPoint.longitude, newPoint.latitude, newPoint.longitude);
                if (newDistance > 3) { 
                  newTotalDistance += newDistance;
                }
            }
            if (isGhostMode && newTotalDistance >= nextCheckpoint) {
              runCheckpointComparison();
              setNextCheckpoint(prev => prev + CHECKPOINT_DISTANCE);
            }
            return newTotalDistance;
        });
      }
    );
  };
  
  const runCheckpointComparison = () => {
    const ghostPath = JSON.parse(params.ghostPath);
    const runnerTime = Date.now() - startTimeRef.current;
    const ghostTime = findGhostTimeAtDistance(ghostPath, nextCheckpoint);

    if (ghostTime !== null) {
      const timeDiffSeconds = Math.round((runnerTime - ghostTime) / 1000);
      const checkpointLabel = nextCheckpoint >= 1000 ? `${nextCheckpoint/1000}km` : `${nextCheckpoint}m`;
      let message = `${checkpointLabel} 지점, 고스트보다 `;
      const formattedDiff = formatTimeDifference(timeDiffSeconds); 
      if (timeDiffSeconds > 0) message += `${formattedDiff} 뒤처지고 있습니다.`;
      else if (timeDiffSeconds < 0) message += `${formattedDiff} 앞서가고 있습니다.`;
      else message += `기록이 동일합니다.`;
      setGhostFeedback(message);
      Speech.speak(message, { language: 'ko-KR' });
    }
  };
  
  const runTimeCheckpointComparison = (currentDistance, timeCheckpoint) => {
    const ghostPath = JSON.parse(params.ghostPath);
    const ghostDistance = findGhostDistanceAtTime(ghostPath, timeCheckpoint);
    const runnerDistance = currentDistance; 

    if (ghostDistance !== null) {
      const distDiff = Math.round(runnerDistance - ghostDistance);
      const timeLabel = timeCheckpoint / 60000; 
      let message = `${timeLabel}분 경과, 고스트보다 `;
      if (distDiff > 0) message += `${distDiff}미터 앞서고 있습니다.`;
      else if (distDiff < 0) message += `${Math.abs(distDiff)}미터 뒤처지고 있습니다.`;
      else message += `거리가 동일합니다.`;
      Speech.speak(message, { language: 'ko-KR' });
    }
  };

  const handlePauseResume = () => {
    if (status === 'running') {
      setStatus('paused');
      if (locationWatcher.current) locationWatcher.current.remove();
    } else if (status === 'paused') {
      startOrResumeTracking();
    }
  };

  const handleEndRun = () => {
    setStatus('paused');
    if (locationWatcher.current) locationWatcher.current.remove();
    setIsConfirmingEnd(true);
  };

  const handleConfirmSave = async () => {
    Speech.stop();
    setStatus('finished');
    const savedRunId = await saveRun(); 
    if (savedRunId) {
      router.replace(`/record-detail?id=${savedRunId}`);
    } else {
      router.replace('/');
    }
  };

  const handleBackButtonPress = () => {
    // 1. 먼저 '뒤로 갈 수 있는지' 확인
    if (!router.canGoBack()) {
      // 2. 뒤로 갈 수 없다면 (개발 중 리로드된 경우),
      //    '홈' 화면으로 강제 이동시킵니다.
      router.replace('/');
      return; 
    }
    // 1. 달리는 중('running')일 때
    if (status === 'running') {
      Alert.alert(
        "러닝 종료",
        "기록을 저장하지 않고 러닝을 종료하시겠습니까?",
        [
          { text: "취소", style: "cancel" },
          { text: "종료", style: "destructive", onPress: () => router.back() }
        ]
      );
    } 
    // 2. 일시정지('paused') 상태일 때
    else if (status === 'paused') {
      Alert.alert(
        "러닝 종료",
        "이 기록을 저장하시겠습니까?",
        [
          { text: "저장 안함", style: "destructive", onPress: () => router.back() },
          { text: "저장", style: "default", onPress: handleConfirmSave },
          { text: "취소", style: "cancel" }
        ]
      );
    } 
    // 3. 대기 중('waiting')이거나 종료('finished')된 상태일 때
    else {
      router.back(); // 그냥 뒤로가기
    }
  };
  
  const saveRun = async () => {
    if (path.length < 2 || distance < 1) {
      Alert.alert("기록 저장 실패", "달린 거리가 너무 짧습니다.");
      return null;
    }
    const runData = {
      distance,
      duration: elapsedTime,
      path,
      date: new Date().toISOString(),
    };
    const runId = `run_${Date.now()}`;
    await AsyncStorage.setItem(runId, JSON.stringify(runData));
    return runId;
  };
  
  // -----------------------------------------------------------
  // 2. 'UI'는 부품 조립으로 끝 (이전의 긴 return문 대체)
  // -----------------------------------------------------------
  return (
    <View style={styles.mainContainer}>
      <RunHeader 
        onBackPress={handleBackButtonPress} 
        isGhostMode={isGhostMode} 
      />
      
      <RunStats 
        distance={distance} 
        elapsedTime={formatTime(elapsedTime)}
        pace={formatPace(distance, elapsedTime)}
      />
      
      <RunMap path={path} />
      
      {isGhostMode && <RunFeedback feedbackText={ghostFeedback} />}
      
      <RunControls
        status={status}
        isConfirmingEnd={isConfirmingEnd}
        onStart={startOrResumeTracking}
        onPauseResume={handlePauseResume}
        onEndRun={handleEndRun}
        onConfirmSave={handleConfirmSave}
      />
    </View>
  );
}

// -----------------------------------------------------------
// 3. 'StyleSheet'도 이 파일엔 'mainContainer'만 남음
// -----------------------------------------------------------
const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#18181b',
  },
});