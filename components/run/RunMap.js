import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';
import MapView, {Polyline} from 'react-native-maps';

export function RunMap({ path }) {
  // ⭐️ 3. 맵 플레이스홀더 대신 MapView를 렌더링
  return (
    <View style={styles.mapContainer}>
      <MapView
        style={styles.map}
        showsUserLocation // ⭐️ (핵심) 내 현재 위치를 파란 점으로 표시
        followsUserLocation // ⭐️ (핵심) 내 위치를 따라 지도가 이동
        region={path.length > 0 ? { // ⭐️ 런닝 시작 시 마지막 위치 기준으로 줌
          latitude: path[path.length - 1].latitude,
          longitude: path[path.length - 1].longitude,
          latitudeDelta: 0.005, // 숫자가 작을수록 줌인
          longitudeDelta: 0.005,
        } : null}
      >
        {/* ⭐️ 4. path 데이터를 기반으로 달린 경로를 선으로 그림 */}
        <Polyline
          coordinates={path}
          strokeColor="#73e269" // ⭐️ 'RUN' 버튼 초록색
          strokeWidth={5}
        />
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: {
    flex: 1,
  },
  map: {
    // ⭐️ 5. MapView가 mapContainer를 꽉 채우도록 함
    ...StyleSheet.absoluteFillObject, 
  },
});