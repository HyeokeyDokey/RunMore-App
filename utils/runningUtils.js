// 두 지점 간의 거리를 미터(m) 단위로 계산하는 함수
export function getDistance(lat1, lon1, lat2, lon2) {
  if ((lat1 === lat2) && (lon1 === lon2)) return 0;
  const radlat1 = Math.PI * lat1 / 180;
  const radlat2 = Math.PI * lat2 / 180;
  const theta = lon1 - lon2;
  const radtheta = Math.PI * theta / 180;
  let dist = Math.sin(radlat1) * Math.sin(radlat2) + Math.cos(radlat1) * Math.cos(radlat2) * Math.cos(radtheta);
  if (dist > 1) dist = 1;
  dist = Math.acos(dist);
  dist = dist * 180 / Math.PI;
  dist = dist * 60 * 1.1515 * 1.609344 * 1000;
  return dist;
}

// 고스트 경로에서 특정 거리에 도달한 시간을 찾는 함수
export const findGhostTimeAtDistance = (ghostPath, targetDistance) => {
  let accumulatedDistance = 0;
  let lastPoint = ghostPath[0];
  for (const point of ghostPath) {
    if (point.latitude && lastPoint.latitude) {
      accumulatedDistance += getDistance(lastPoint.latitude, lastPoint.longitude, point.latitude, point.longitude);
    }
    if (accumulatedDistance >= targetDistance) {
      return point.timestamp - ghostPath[0].timestamp;
    }
    lastPoint = point;
  }
  return null;
};

// 고스트 경로에서 특정 시간에 도달했을 때의 '거리'를 찾는 함수
export const findGhostDistanceAtTime = (ghostPath, targetTime) => {
  let accumulatedDistance = 0;
  let lastPoint = ghostPath[0];
  const startTime = ghostPath[0].timestamp;

  for (const point of ghostPath) {
    const elapsedTime = point.timestamp - startTime;
    if (elapsedTime > targetTime) {
      return accumulatedDistance;
    }
    if (point.latitude && lastPoint.latitude) {
      accumulatedDistance += getDistance(lastPoint.latitude, lastPoint.longitude, point.latitude, point.longitude);
    }
    lastPoint = point;
  }
  return accumulatedDistance;
};

// 시간 차이를 "X분 Y초" 형태로 변환하는 함수
export const formatTimeDifference = (seconds) => {
  if (seconds === 0) return "기록이 동일합니다";
  
  const absSeconds = Math.abs(seconds);
  const minutes = Math.floor(absSeconds / 60);
  const remainingSeconds = absSeconds % 60;
  
  let result = "";
  if (minutes > 0) {
    result += `${minutes}분 `;
  }
  if (remainingSeconds > 0) {
    result += `${remainingSeconds}초 `;
  }
  
  return result.trim();
};

// 밀리초(ms)를 'XX:XX' 형태로 변환
export const formatTime = (ms) => {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

// 1km당 평균 페이스 계산 (예: '5:09')
export const formatPace = (distance, duration) => {
  if (distance === 0 || duration === 0) return '0:00';
  const km = distance / 1000;
  const paceMs = duration / km;
  return formatTime(paceMs);
};

export const calculateSplits = (path) => {
  if (!path || path.length < 10) return [];
  
  let splits = [];
  let splitDistance = 0;
  let splitStartTime = path[0].timestamp;
  let lastPoint = path[0];
  let km = 1;

  for (const point of path) {
    if (point.latitude && lastPoint.latitude) {
      // ⭐️ 같은 파일 안의 getDistance 사용
      splitDistance += getDistance(lastPoint.latitude, lastPoint.longitude, point.latitude, point.longitude);
    }
    
    if (splitDistance >= 1000) { // 1000m (1km) 마다
      const splitTime = point.timestamp - splitStartTime;
      // ⭐️ 같은 파일 안의 formatTime 사용
      splits.push({ km: km, time: formatTime(splitTime) });
      
      km++;
      splitDistance = splitDistance - 1000; // 남은 거리
      splitStartTime = point.timestamp;
    }
    lastPoint = point;
  }
  return splits;
};