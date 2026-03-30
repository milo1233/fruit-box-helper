# Fruit Box Helper

[フルーツボックス (Fruit Box)](https://www.gamesaien.com/game/fruit_box_a/) 게임의 합=10 영역을 자동으로 찾아 오버레이로 표시해주는 Chrome 확장 프로그램입니다.

![screenshot](https://www.gamesaien.com/game/fruit_box_a/guide/img/fruit_box_game.png)

## 기능

- 합이 10이 되는 사각형 영역을 실시간으로 탐색
- 상위 3개 추천 영역을 색상별 오버레이로 표시 (초록, 노랑, 파랑)
- 큰 숫자(9, 8, 7) 포함 영역 우선 추천 (조합 옵션이 적은 숫자 먼저 제거)
- 같은 큰 숫자에 대해 적은 셀 조합 우선 (8+2 > 8+1+1)
- 빈 셀을 포함한 영역도 탐색
- 사과 제거 후 자동 갱신

## 설치 방법

1. 이 레포를 다운로드: `Code` > `Download ZIP` 후 압축 해제
2. Chrome에서 `chrome://extensions` 접속
3. 우측 상단 **개발자 모드** 켜기
4. **압축해제된 확장 프로그램을 로드합니다** 클릭
5. 압축 해제한 폴더 선택

## 사용법

1. [Fruit Box 게임](https://www.gamesaien.com/game/fruit_box_a/) 접속
2. Play 클릭하면 자동으로 추천 영역 표시
3. 오버레이가 가리키는 영역을 드래그하여 사과 제거
4. 제거 후 자동으로 다음 추천 갱신

## 기술 스택

- Chrome Extension (Manifest V3)
- 게임 데이터 직접 읽기 (CreateJS 내부 객체 접근)
- 2D Prefix Sum 알고리즘으로 합=10 사각형 탐색
- 오버레이 좌표: CreateJS `localToGlobal` API 활용

## 트러블슈팅

오버레이가 깨지면 콘솔(F12)에서:
```
FBH.reset()
```
