# 프로젝트 개발 및 리뷰 지침

## 작업 흐름

- GitHub 이슈를 기준으로 작업하며 하나의 브랜치와 PR에는 하나의 명확한 목적을 유지한다.
- 일반 작업은 최신 `develop`에서 `feature/<issue>-<name>`, `fix/<issue>-<name>`, `refactor/<issue>-<name>`, `chore/<issue>-<name>`, `docs/<issue>-<name>` 브랜치를 생성한다.
- 상용 긴급 수정은 `main`에서 `hotfix/<issue>-<name>` 브랜치를 생성한다.
- 일반 개발 PR은 `develop`을 대상으로 한다. 상용 릴리스는 `develop`에서 `main`을 대상으로 한다.
- 커밋 메시지와 PR 제목은 Conventional Commits 형식을 사용한다.
- PR에 `Refs #<issue>` 형식으로 관련 이슈, 변경 사항 및 검증 결과를 기록한다.
- 기본 브랜치 보호 규칙을 준수하고 변경 사항은 PR을 통해 병합한다.
- 자동 병합은 승인된 자동화 정책과 최신 CI 및 리뷰 결과를 충족할 때만 실행한다. 상용 릴리스와 그 밖의 수동 병합은 관리자의 결정을 따른다.

## 아키텍처

- `apps/web`은 Next.js App Router 기반 UI를 담당한다.
- `apps/api`는 NestJS의 모듈러 모놀리스와 3-Layered 구조를 기반으로 기능을 구현한다.
- `apps/agent`는 NestJS 기반의 서버 상태 수집 및 운영 명령 처리 애플리케이션이다.
- 공통 타입과 유틸리티는 각각 `packages/types`, `packages/utils`에 둔다. 공통 설정은 `packages/config`에서 관리한다.
- 다른 모듈의 Repository에 직접 접근하지 않고 공개된 Service 또는 인터페이스를 사용한다. 순환 의존성을 방지한다.
- 배포 환경별 데이터, 인증 정보 및 접근 권한을 분리한다.

## 코드 품질

- TypeScript의 Strict Mode를 사용한다.
- UTF-8, LF 줄바꿈, 공백 2칸 들여쓰기, 파일 끝 개행 및 120자 기준 줄 길이를 적용한다. 파일 형식이나 도구의 공식 규칙에 따른 예외를 허용한다.
- 의미가 명확한 영문 이름과 프레임워크의 관례를 사용한다.
- 패키지 및 런타임 버전을 고정하고 Lockfile을 관리한다.
- 변경 범위의 테스트와 가능한 공통 검사 명령을 실행한 결과를 기록한다.
- 도구의 공통 설정을 재사용하고 테스트는 실제 동작과 회귀 위험을 검증한다.
- 커밋 전 Husky, lint-staged, Commitlint의 변경 파일 검사와 메시지 검증을 준수한다.
- `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm test:integration`, `pnpm test:coverage`, `pnpm test:e2e` 중 변경에 필요한 검사를 실행한다.
- 단위 테스트는 구현 파일과 같은 디렉터리, 통합 테스트는 앱별 `test/integration`, E2E 테스트는 `apps/web/test/e2e`에 배치한다.
- 전체 커버리지 필수 기준은 Line, Statement, Function 80%와 Branch 75%이다. 핵심 모듈은 90%를 품질 목표로 관리한다.
- 실제 외부 서비스 접근은 별도 통합 환경에서 검증하고 일반 테스트에서는 독립적인 시드 데이터와 Fixture, Mock을 사용한다.

## Code Review Rules

- 동작의 회귀, 입력 검증, 환경 격리, 인증·권한, 상태 일관성, 오류 처리, 보안 및 유지보수성을 우선 검토한다.
- API와 Agent 사이의 요청 대상 및 권한을 명확하게 검증하고 운영 명령의 범위를 제한한다.
- 민감한 정보가 코드, 로그, 이미지, 공개 문서 또는 PR에 포함되지 않도록 확인한다.
- 저장소의 CI와 코드 컨벤션을 따르고 발견된 문제는 관련 코드와 재현 가능한 결과를 근거로 설명한다.
- 데이터의 생성, 수정 및 삭제에 영향을 주는 작업의 오류 처리와 복구 가능성을 검토한다.

## 문서 및 설정

- [아키텍처 문서](docs/architecture.md)와 [개발 가이드](docs/development.md)를 참고하고 필요한 경우 변경과 함께 갱신한다.
- 실제 인증 정보는 공개 저장소에 기록하지 않는다. 공개 예시 설정에는 안전한 예시 값만 사용한다.
