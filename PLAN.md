# Apple Game Cheat - 개발 플랜

## 게임 분석 결과
- URL: https://www.gamesaien.com/game/fruit_box_a/
- 렌더링: Adobe Animate / CreateJS 기반 **canvas** (`id="canvas"`)
- 구조: `#animation_container` > `#canvas` + `#dom_overlay_container`
- 숫자 1~9가 적힌 사과들이 격자 형태로 배치됨
- 드래그로 직사각형 영역 선택 → 합이 10이면 사과 제거

---

## 아키텍처: Chrome Extension (Manifest V3)

### 왜 크롬 확장인가
- DOM/Canvas에 직접 접근 가능 (content script)
- `canvas.toDataURL()`로 화면 캡처 가능
- 오버레이를 게임 위에 렌더링 가능
- 별도 서버 불필요, 모든 로직이 클라이언트에서 실행

### 파일 구조
```
apple-game-cheat/
├── manifest.json          # Chrome Extension Manifest V3
├── content.js             # Content script (메인 진입점)
├── overlay.js             # 오버레이 렌더링
├── solver.js              # 합=10 영역 탐색 알고리즘
├── ocr.js                 # 캔버스 → 숫자 배열 변환
├── styles.css             # 오버레이 스타일
└── icons/                 # 확장 아이콘
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 구현 단계

### Phase 1: 프로젝트 세팅 + Canvas 캡처
1. `manifest.json` 작성 (Manifest V3, content_scripts로 게임 URL 매칭)
2. Content script에서 `#canvas` 요소 찾기
3. `canvas.toDataURL()`로 이미지 데이터 추출
4. MutationObserver 또는 requestAnimationFrame으로 변화 감지

### Phase 2: 이미지 → 숫자 배열 변환 (OCR)
1. 캡처된 이미지에서 격자 영역 파악 (게임 보드 경계 탐지)
2. 격자를 개별 셀로 분할 (행×열)
3. 각 셀 이미지에서 숫자 인식:
   - **방법 A (권장): 픽셀 패턴 매칭**
     - 1~9 각 숫자의 레퍼런스 이미지를 미리 추출해 저장
     - 각 셀과 레퍼런스를 픽셀 단위로 비교 (NCC or SSIM)
     - 가장 유사도 높은 숫자 선택
   - **방법 B: 색상 히스토그램 기반**
     - 숫자별 고유 색상/형태 특성 활용
4. 빈 셀(사과 제거됨) 감지 → 0 또는 null 처리
5. 결과: `number[][]` (예: 17×10 2D 배열)

### Phase 3: 합=10 영역 탐색 알고리즘
1. 모든 가능한 직사각형 부분 영역 열거
   - 좌상단 (r1, c1) ~ 우하단 (r2, c2)
   - 2D prefix sum으로 O(1) 영역 합 계산
2. 합이 정확히 10인 영역 필터링
3. 영역 내 빈 셀(0)이 포함된 경우 제외
4. 결과를 **효율 순으로 정렬** (더 많은 사과를 제거하는 영역 우선)
5. 상위 3개 추천 영역 반환

### Phase 4: 오버레이 렌더링
1. `#dom_overlay_container` 위에 오버레이 div 생성
2. 추천 영역 3개를 반투명 하이라이트로 표시
   - 1순위: 초록색, 2순위: 노란색, 3순위: 파란색
   - 각 영역에 포함된 사과 개수 표시
3. **`pointer-events: none`** → 마우스 이벤트 통과 (게임 플레이 방해 금지)
4. 캔버스 크기/위치 변경 시 오버레이 좌표 자동 재계산

### Phase 5: 변화 감지 + 자동 업데이트
1. 주기적으로 canvas 캡처 (500ms 간격 또는 마우스 이벤트 후)
2. 이전 프레임과 비교하여 변화 감지 (간단한 픽셀 diff)
3. 변화 감지 시 → Phase 2~4 파이프라인 재실행
4. 디바운싱 적용 (연속 변화 시 마지막 변화 후 300ms 대기)

---

## 핵심 기술 결정사항

### 숫자 인식: 템플릿 매칭 vs OCR 라이브러리
| | 템플릿 매칭 | Tesseract.js |
|---|---|---|
| 정확도 | 높음 (고정된 폰트) | 중간 (작은 숫자 인식 어려움) |
| 속도 | 매우 빠름 | 느림 (수백ms) |
| 번들 크기 | 수KB | 수MB |
| 초기 작업 | 레퍼런스 이미지 추출 필요 | 없음 |

**결정: 템플릿 매칭** - 게임 폰트가 고정이므로 정확하고 빠름

### 격자 크기 파악
- 게임 시작 시 한 번 감지하면 됨
- canvas 크기에서 여백 제외 → 셀 크기 계산
- 실제 게임 플레이 시 정확한 격자 크기 확인 필요 (첫 실행 시 수동 조정 가능)

---

## 구현 순서 (추천)

```
Phase 1 (세팅 + 캡처)  →  가장 먼저, 기반 작업
    ↓
Phase 2 (숫자 인식)    →  핵심 기능, 가장 어려운 부분
    ↓
Phase 3 (알고리즘)     →  순수 로직, 독립적으로 테스트 가능
    ↓
Phase 4 (오버레이)     →  시각적 결과물
    ↓
Phase 5 (자동 갱신)    →  마무리, UX 개선
```

---

## 리스크 & 대응

| 리스크 | 대응 |
|--------|------|
| `toDataURL()` CORS 제한 | 같은 origin이므로 문제없을 가능성 높음. 문제 시 `chrome.debugger` API 활용 |
| CreateJS가 canvas를 자주 갱신 | 변화 감지를 마우스 이벤트 기반으로 전환 |
| 숫자 인식 정확도 | 첫 실행 시 레퍼런스 이미지 자동 추출 + 수동 보정 |
| 격자 크기가 가변적 | 첫 실행 시 자동 감지 로직 |
