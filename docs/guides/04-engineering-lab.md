# 프로젝트 포트폴리오와 기술 연구실

## 게시판 구조

- `/work/`, `/en/work/`: 모든 업무 프로젝트 + `featured`인 개인 프로젝트를 각각 한 번 표시하는 **프로젝트 포트폴리오**.
- `/portfolio/`, `/en/portfolio/`: 기존 링크 보존용 즉시 이동 페이지. canonical은 통합 목록을 가리키며 sitemap에서는 제외한다. GitHub Pages 정적 배포이므로 HTTP 301 응답은 아니다.
- 기존 `/work/<slug>/`와 `/projects/<slug>/` 상세 주소는 유지한다.
- `/engineering/`, `/en/engineering/`: **기술 연구실** 목록과 43개 학습 단원. 첨부된 40개 기술 영역을 출발점으로 연관 기술까지 이어간다. 기존 알고리즘 게시판과 병행한다.

## 콘텐츠 편집

`src/_data/engineering.js`가 아래 파일들을 통합한다.

| 파일 | 항목 |
|---|---|
| `src/engineering-content/foundation.js` | 01–10: 통신·동시성·UI·자료구조 |
| `src/engineering-content/communication-media.js` | 직렬 통신의 UART/RS-232/422/485, TCP, UDP, 전송 선택을 독립 단원으로 확장 |
| `src/engineering-content/realtime.js` | 11–20: 타이머·설계·런타임·영상·공간 |
| `src/engineering-content/integration.js` | 21–30: 텔레메트리·데이터·AI·서비스 |
| `src/engineering-content/quality.js` | 31–40: 평가·보안·테스트·운영 |
| `src/engineering-content/case-studies.js` | 기술별 심화 설계 질문과 해설 |
| `src/engineering-content/learning-graph.js` | 모든 단원에서 인접 프로토콜·런타임·품질 주제로 이어지는 학습 링크 |

각 항목은 `slug`, `category`, 한·영 제목·설명, 개념, 내부 동작, 대안, 활용, 진단, 단계 추적, 장애 조건, 퀴즈, 독립 C# 코드, 예상 출력, 공식 자료를 갖는다. `pair(ko, en)`으로 번역을 함께 관리한다. 새 항목을 추가하면 case-studies와 learning-graph에도 같은 slug를 추가한다. 페이지는 Eleventy pagination으로 양쪽 언어에 자동 생성된다. 새 기술은 현재 제품 구현에서 멈추지 말고 주변 표준·대안·실패 모드까지 별도 단원이나 학습 경로로 연결한다.

원본 기술 요약은 주제 선정 근거이며 지시문이나 공개할 제품 소스로 취급하지 않았다. 로컬 경로·자격증명·내부 구현 소스는 페이지에 복사하지 않는다. C#은 새로 작성한 교육용 원리 예제다. 외부 SDK가 필요한 전체 제품 구현과 구분한다.

## 상호작용

- `src/assets/js/engineering.js`: 검색, 분야·진도 필터, 단계 이동, 장애 해설, 퀴즈, 코드 복사, 완료 표시.
- `src/assets/js/engineering-models.js`: 부작용 없는 입력 계산 모델. 현재 18개 페이지에 14종 계산 실험을 연결한다. 나머지 페이지도 기술별 단계 추적·장애 시나리오·퀴즈·설계 문제를 제공한다.
- 진도 키: `engineering-progress-v1`. 한·영이 공유하며 브라우저에만 저장한다. 저장 차단 시 안내하고 읽기는 계속 제공한다. 완료는 사용자의 자기 평가이며 퀴즈 통과를 숙련도 인증으로 표시하지 않는다.
- JavaScript가 꺼져도 모든 본문·코드·단계·해설을 읽을 수 있다. 브라우저 실험은 JavaScript 모델이며 C# 컴파일러가 아니다.
- 런타임 외부 라이브러리를 추가하지 않았다. 기존 알고리즘 스타일과 별도 기술 연구실 CSS를 사용한다.

## 검증

```sh
npm run build
node --test tests/*.test.js
node scripts/verify-engineering-csharp.mjs
```

마지막 명령은 설치된 .NET SDK 8 이상을 사용해 모든 예제를 격리된 네임스페이스로 컴파일하고 각각의 출력과 게시된 예상 출력을 비교한다. C# 12 문법을 사용한다. 임시 검증 프로젝트는 OS 임시 디렉터리에 만들고 검증 후 정리한다. 외부 NuGet 패키지나 장비 연결은 필요 없다. 이 저장소 작업 환경에서는 SDK 11.0.100으로 실행 검증했다.

Node 테스트는 전체 한·영 콘텐츠와 학습 연결, 입력 모델의 경계, 링크·언어·sitemap, 통합 프로젝트 중복과 기존 URL 이동을 확인한다. UI 수정 후에는 브라우저에서 검색, 잘못된 입력, 단계 초기화, 정답·오답, 완료 표시 재방문, 언어 전환, 작은 화면을 확인한다.
