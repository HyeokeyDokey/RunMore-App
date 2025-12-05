# 🏃‍♂️ Run More (가상 런닝 코치 앱)

> **"어제의 나를 이기는 가장 확실한 방법, 고스트 런"**

**<Run More>**는 사용자의 과거 런닝 기록을 **'고스트(Ghost)'**로 시각화하여 실시간으로 경쟁할 수 있게 돕는 **게이미피케이션 기반 런닝 코칭 플랫폼**입니다. 혼자 달리는 '솔로 러너'들에게 강력한 동기부여와 체계적인 페이스 조절 훈련을 제공합니다.

---

## 🎯 핵심 기능 (Key Features)

### 1. 👻 고스트 런 (Ghost Run System)
- 사용자의 과거 최고 기록을 '고스트'로 소환하여 실시간 경쟁.
- 지도 위에 **나의 경로(실선)**와 **고스트의 경로(점선)**를 동시에 시각화하여 직관적인 위치 파악 가능.
- `useRef`를 활용한 비동기 데이터 동기화를 통해 오차 없는 실시간 경쟁 구현.

### 2. 🎧 듀얼 오디오 피드백 (Dual Audio Feedback)
- **거리 기반 코칭:** 1km마다 구간별 페이스 격차(초)를 음성으로 안내.
- **시간 기반 코칭:** 1분마다 이동 거리 격차(미터)를 음성으로 안내.
- 화면을 보지 않고(Eyes-free) 청각 정보만으로 안전하게 런닝 가능.

### 3. 🗺️ 고정밀 경로 추적 (Live Tracking)
- **노이즈 필터링:** `expo-location`의 최고 정확도 모드(`BestForNavigation`)와 자체 개발한 **'1.5m 이동 필터링 알고리즘'**을 적용하여 GPS 드리프트(오차)를 최소화.
- **실시간 시각화:** `react-native-maps`를 통해 런닝 경로를 실시간 렌더링.

### 4. 🤖 AI 스마트 코칭 (AI Coaching Insight)
- 런닝 종료 후, 수집된 데이터를 **OpenAI API(GPT)**와 연동하여 분석.
- 전문 트레이너 페르소나를 가진 AI가 "초반 오버페이스 주의", "후반 스퍼트 훌륭함" 등 **개인화된 피드백** 제공.

---

## 🏗️ 시스템 아키텍처 (System Architecture)

![System Architecture Diagram](https://via.placeholder.com/800x400?text=Architecture+Diagram+Here)
*(※ 위 이미지 자리에 아까 만든 아키텍처 다이어그램 이미지를 넣으세요!)*

- **On-Device Centric Architecture:**
    - 모든 핵심 경쟁 로직(듀얼 체크포인트 엔진)은 기기 내에서 처리되어 **네트워크 지연(Latency) 없는 즉각적인 피드백** 제공.
    - 런닝 데이터는 `JSON 직렬화`를 거쳐 로컬 스토리지에 영구 보관.
- **Hybrid AI Integration:**
    - 앱 클라이언트에서 직접 OpenAI API를 호출하여 서버 구축 비용 없이 지능형 코칭 기능 구현.

---

## 🛠️ 기술 스택 (Tech Stack)

| 분류 | 기술 | 설명 |
| :--- | :--- | :--- |
| **Framework** | **React Native (Expo)** | 크로스 플랫폼 앱 개발 프레임워크 |
| **Language** | **JavaScript (ES6+)** | 핵심 로직 구현 |
| **GPS / Map** | `expo-location`, `react-native-maps` | 고정밀 위치 추적 및 지도 시각화 |
| **Audio** | `expo-speech` | TTS(Text-to-Speech) 음성 피드백 |
| **Data** | `AsyncStorage` | **서버리스 온-디바이스(On-Device) 저장소** (오프라인 지원) |
| **AI** | **OpenAI API** | GPT-3.5 Turbo 모델 연동 |

---

## 📱 설치 및 실행 방법 (Installation)

```bash
# 1. 저장소 복제
git clone [https://github.com/본인아이디/RunMore-App.git](https://github.com/본인아이디/RunMore-App.git)

# 2. 프로젝트 폴더로 이동
cd RunMore-App

# 3. 패키지 설치
npm install

# 4. 앱 실행 (터널 모드 권장)
npx expo start --tunnel
