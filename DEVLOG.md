# 개발 일지 — Fruit Box Helper

## 프로젝트 개요

- **목표**: [Fruit Box 게임](https://www.gamesaien.com/game/fruit_box_a/)에서 합=10이 되는 사각형 영역을 자동으로 찾아 오버레이로 표시하는 Chrome 확장
- **기간**: 2026-03-22 ~ 2026-03-30
- **도구**: Claude Code CLI + Playwright MCP
- **레포**: https://github.com/milo1233/fruit-box-helper

---

## Day 1 (2026-03-22): 프로젝트 세팅 + 게임 분석

### 게임 분석
- URL: `gamesaien.com/game/fruit_box_a/`
- 렌더링: Adobe Animate → CreateJS + HTML5 Canvas
- 구조: 17열 × 10행 격자, 숫자 1~9 사과, 드래그로 사각형 선택 → 합이 10이면 제거

### 초기 아키텍처 결정
- Chrome Extension (Manifest V3) 선택
- 초기 계획: 캔버스 캡처 → OCR(템플릿 매칭) → 솔버 → 오버레이
- 파일 구조: utils, capture, grid-detect, digit-recognize, solver, overlay, content

### 작업 내용
- manifest.json, 기본 파일 구조 생성
- 사과 색상 감지 기반 그리드 감지 구현 (히스토그램 + blob 카운팅)
- digit-1.png 템플릿 생성 및 test-template.html 검증 페이지 작성
- Playwright MCP 연결 설정

---

## Day 2 (2026-03-22 후반): 그리드 감지 디버깅

### 문제: "unusual dimensions" 에러
- 원인: `_isApplePixel`이 녹색 배경도 사과로 인식 → 히스토그램에 갭 없음
- 해결: 녹색 감지 제거, 빨간색만 감지 → rows=10, cols=17 정상 감지

### 문제: 오버레이 위치 불일치
- 게임 소스 분석 (WebFetch로 `fruit_box_a_006_o.js` 분석)
- 발견: 셀 간격 33px, 보드 오프셋 (85, 88), stage scale 2x
- 하드코딩된 좌표로 grid-detect 재작성

---

## Day 3 (2026-03-30): 대전환 — OCR 폐기, 게임 데이터 직접 읽기

### 문제: OCR(템플릿 매칭) 완전 실패
- NCC confidence 0.04~0.38 (임계값 0.4) → 대부분의 셀을 인식 못함
- 원인: crop 영역이 사과가 아닌 녹색 배경을 캡처
- 좌표 계산 오차가 누적되어 crop이 엉뚱한 위치

### 핵심 결정: 게임 내부 데이터 직접 읽기
- 게임 소스 역분석으로 데이터 구조 파악:
  - `exportRoot.mm` → `mg` 컨테이너 → `mg['mk' + kk]` (kk = row*17 + col + 1)
  - `.nu` = 숫자값, `.flDroped` = 제거 여부
- **digit-recognize.js 전면 재작성**: OCR → `mg['mk'+kk].nu` 직접 읽기
- 템플릿 파일(digit-*.png)은 더 이상 불필요하지만 레거시로 보존

### 문제: content script에서 게임 JS 접근 불가
- 원인: Chrome 확장의 content script는 격리된 JS 환경(isolated world)에서 실행
- 해결: manifest.json에 `"world": "MAIN"` 추가 → 페이지 JS 컨텍스트에서 실행

### 문제: 오버레이 좌표 여전히 불일치
- 솔버 결과는 정상 (sum=10 ✓), 오버레이만 엉뚱한 위치
- 수동 부모 체인 합산(`x += parent.x`)이 CreateJS의 `regX/regY` 무시
- **해결**: `localToGlobal()` API 사용으로 정확한 canvas 픽셀 좌표 산출
- **추가 해결**: 매번 계산 대신 게임 시작 시 한 번 캐싱 (`_cachedLayout`)

### 솔버 개선
1. **빈 셀 허용**: 제거된 사과 포함 영역도 탐색 (게임 규칙에 맞게)
2. **큰 숫자 우선**: maxValue 내림차순 정렬 (9 포함 영역 1순위)
3. **적은 셀 우선**: 같은 큰 숫자면 8+2 > 8+1+1 (작은 숫자 아끼기)

---

## Day 4 (2026-03-30 후반): 자동 플레이 시도 + 배포

### 자동 플레이 시도 — 실패
1. **JS 합성 MouseEvent**: CreateJS의 hit-test에서 TypeError 발생
2. **게임 데이터 직접 조작** (flDroped=true, visible=false): 게임이 제거를 인식 안 함
3. **Playwright trusted 이벤트**: 게임이 드래그 감지는 하지만 CreateJS `_testHit`에서 동일한 TypeError

### 결론
- CreateJS 기반 게임은 프로그래밍 방식의 마우스 이벤트로 자동화 불가
- Auto 버튼 기능 제거, 추천 오버레이 시스템에 집중

### GitHub 배포
- `gh` CLI 설치 → 인증 → 레포 생성 + push
- https://github.com/milo1233/fruit-box-helper

---

## 핵심 교훈

| 교훈 | 상세 |
|------|------|
| **OCR보다 데이터 직접 읽기** | 게임 소스를 역분석할 수 있으면 픽셀 분석보다 100배 정확하고 빠름 |
| **`world: "MAIN"` 필수** | Chrome 확장에서 페이지 JS 객체 접근 시 manifest에 명시 필요 |
| **CreateJS localToGlobal** | 수동 좌표 계산은 regX/regY/scale 누락 위험. API 사용이 안전 |
| **좌표 캐싱** | 게임 보드는 안 움직이므로 시작 시 한 번 계산 후 재사용 |
| **CreateJS 자동화 한계** | hit-test가 합성 이벤트 거부 → 마우스 시뮬레이션 불가 |
| **Prefix Sum** | 합=K 사각형 탐색의 정석 알고리즘, 0.3ms로 28,900개 사각형 탐색 |

---

## 최종 아키텍처

```
[게임 페이지 (CreateJS)]
        ↓ world: "MAIN"
[content.js] ← mouseup/poll 트리거
        ↓
[digit-recognize.js] → mg['mk'+kk].nu 직접 읽기 → number[][]
        ↓
[solver.js] → 2D prefix sum → 합=10 사각형 top 3
        ↓
[overlay.js] → localToGlobal 캐시 기반 → DOM 오버레이 렌더링
```
