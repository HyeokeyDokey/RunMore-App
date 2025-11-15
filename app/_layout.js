import { Tabs, useRouter } from 'expo-router'; // ⭐️ 1. useRouter 추가
import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { useEffect } from 'react';
import { TabBar } from '../components/BottomNav';

// 로딩 화면이 자동으로 사라지는 것을 막습니다.
SplashScreen.preventAutoHideAsync();

export default function TabLayout() {
  const router = useRouter(); // ⭐️ 2. router 기능 활성화
  
  // ... (useFonts, useEffect 등 폰트 로딩 코드는 이전과 동일)
  const [fontsLoaded, fontError] = useFonts({
    'FontAwesome': require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/FontAwesome.ttf'),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  // 폰트 로딩이 끝나면 실제 앱 레이아웃을 렌더링합니다.
  return (
    <Tabs
      // ⭐️ 2. Expo의 기본 탭 바 대신, 우리가 만든 TabBar 컴포넌트를 사용!
      tabBar={() => <TabBar />} 
      
      // ⭐️ 3. (선택) 헤더 스타일은 v0의 다크모드와 맞추기
      screenOptions={{
        headerStyle: { backgroundColor: '#27272a' },
        headerTitleStyle: { color: 'white' },
        headerTintColor: 'white', // ⭐️ 뒤로가기 버튼 색상
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home', // (탭 바를 직접 만들어서 이 제목은 안 보임)
          headerShown: false, // ⭐️ 홈 화면은 헤더 숨기기 (v0 디자인)
        }}
      />
      <Tabs.Screen
        name="records"
        options={{
          title: 'My Records', // (탭 바를 직접 만들어서 이 제목은 안 보임)
          headerShown: false, // ⭐️ 기록 목록도 헤더 숨기기 (v0 디자인)
        }}
      />
      <Tabs.Screen
        name="run"
        options={{
          href: null,
          headerShown: false, // ⭐️ 런 스크린은 원래 헤더가 없음
        }}
      />
      <Tabs.Screen
        name="record-detail" 
        options={{
          href: null,
          headerShown: false, // ⭐️ 상세 페이지도 자체 헤더를 사용
        }}
      />
    </Tabs>
  );
}