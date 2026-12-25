# 개발 가이드

## 개발 환경

| 도구       | 버전    |
| ---------- | ------- |
| Node.js    | 24.22.1 |
| pnpm       | 11.25.0 |
| TypeScript | 5.9.3   |

Node.js 버전 관리자(NVM 등)로 `.node-version`의 버전을 선택한다. Windows에서 NVM for Windows를 사용하는 경우 다음 명령어로 선택할 수 있다.

```powershell
nvm use 24.22.1
```

Corepack이 설치되어 있다면 `corepack pnpm`을 사용해 `package.json`에 지정된 pnpm 버전과 현재 Node.js로 명령을 실행할 수 있다.

## 처음 실행하기

```bash
pnpm install --frozen-lockfile
pnpm dev
```

| 서비스             | 기본 주소                      |
| ------------------ | ------------------------------ |
| Web                | `http://localhost:3000`        |
| API Health Check   | `http://localhost:3001/health` |
| Agent Health Check | `http://localhost:3002/health` |

API 및 Agent Health Check는 각각 다음 JSON을 반환한다.

```json
{ "service": "api", "status": "ok" }
```

```json
{ "service": "agent", "status": "ok" }
```

## 공통 명령

| 명령                    | 역할                                            |
| ----------------------- | ----------------------------------------------- |
| `pnpm dev`              | 전체 애플리케이션 개발 실행 및 공유 패키지 빌드 |
| `pnpm build`            | 전체 워크스페이스 빌드                          |
| `pnpm typecheck`        | 전체 타입 검사                                  |
| `pnpm lint`             | 전체 코드 Lint 검사                             |
| `pnpm format`           | 코드 자동 포맷팅                                |
| `pnpm format:check`     | 코드 포맷팅 검사                                |
| `pnpm test`             | 단위 및 통합 테스트                             |
| `pnpm test:unit`        | 단위 테스트                                     |
| `pnpm test:integration` | HTTP 및 데이터 저장소 통합 테스트               |
| `pnpm test:coverage`    | 전체 생산 소스 코드의 단위 테스트 커버리지      |
| `pnpm test:e2e`         | 브라우저 E2E 테스트                             |
| `pnpm security:audit`   | High 이상 의존성 취약점 검사                    |

## 앱별 실행 및 빌드

공유 패키지와 해당 앱을 함께 빌드한 뒤 앱별 개발 모드를 실행한다. pnpm의 `...` 필터는 의존 워크스페이스 패키지를 포함한다. API와 Agent는 동일한 TypeScript 컴파일러와 `tsc-watch`로 소스 변경을 감지하고 앱을 재시작한다.

```bash
pnpm --filter @myblog/web... build
pnpm --filter @myblog/web dev
```

API와 Agent도 같은 방식으로 사용할 수 있다.

```bash
pnpm --filter @myblog/api... build
pnpm --filter @myblog/api dev
```

```bash
pnpm --filter @myblog/agent... build
pnpm --filter @myblog/agent dev
```

개별 앱의 빌드 결과를 실행하려면 해당 앱에서 `start` 명령을 실행한다.

```bash
pnpm --filter @myblog/api start
```

## 코드 품질 및 커밋 검사

EditorConfig와 공유 ESLint, Prettier, TypeScript 설정을 사용한다. Web의 ESLint 구성에는 Next.js와 React 규칙을 추가한다. 로컬 환경에서도 `pnpm lint`, `pnpm format:check`, `pnpm typecheck`를 실행할 수 있다.

`pnpm install`의 `prepare` 작업은 Husky Git Hook을 설정한다. 커밋 전에 lint-staged가 커밋할 파일을 포맷팅하고 Lint 오류를 검사하며 Commitlint가 Conventional Commits 메시지를 검증한다.

```bash
pnpm format
pnpm lint
pnpm typecheck
```

Markdown의 줄 끝 공백은 줄바꿈 표기에 사용될 수 있어 EditorConfig에서 허용한다. Lockfile과 빌드 출력물은 각 생성 도구가 관리한다.

## 테스트 실행

```bash
pnpm test:unit
pnpm test:coverage
```

단위 테스트는 구현 파일과 같은 디렉터리의 `*.spec.ts` 또는 `*.spec.tsx`에 배치한다. 통합 테스트는 앱별 `test/integration`, 공통 테스트 데이터와 헬퍼는 `test/fixtures`, `test/helpers`에 둔다.

통합 테스트는 실행 중인 로컬 Docker가 필요하다. Testcontainers가 PostgreSQL과 Redis의 테스트 전용 컨테이너를 생성하고 초기화하며, 테스트 종료 시 정리한다. 테스트에는 고정된 이미지 Digest와 시드 데이터를 사용한다. Supertest는 NestJS 앱을 테스트 프로세스에서 초기화하여 HTTP 계약을 검증한다.

```bash
pnpm test:integration
```

브라우저 E2E 테스트는 최초 한 번 Chromium을 설치한 뒤 실행한다. Playwright가 Web 앱의 빌드 및 실행 환경을 사용하고 테스트 후 서버를 종료한다.

```bash
pnpm --filter @myblog/web exec playwright install chromium
pnpm test:e2e
```

개별 앱의 테스트는 공유 패키지를 빌드한 뒤 pnpm 필터로 실행할 수 있다.

```bash
pnpm test:prepare
pnpm --filter @myblog/api test
pnpm --filter @myblog/agent test
pnpm --filter @myblog/web test
```

전체 커버리지 필수 기준은 Line·Statement·Function 80%, Branch 75%이다. 인증, 권한, 서버 제어 등 핵심 모듈은 추후 충분한 테스트가 구축될 때까지 90%를 품질 목표로 관리한다. `pnpm test:coverage`는 HTML 및 JSON 요약 보고서를 `coverage/`에 생성하고 기준 미달 시 실패한다.

### 외부 서비스 통합 검증

- 일반 테스트는 외부 API에 대해 등록된 Fixture와 Mock을 사용한다. 등록되지 않은 외부 요청은 실패하도록 한다.
- 데이터베이스와 Redis는 테스트 간 상태를 초기화하고 시드 데이터를 사용한다.
- 실제 OCI, MYBOX, Discord, GitHub 연동은 환경별 테스트 전용 계정과 저장소를 사용하는 별도 통합 환경에서 검증한다. 해당 환경의 필요 최소 권한, 무료 한도 및 정리 절차를 확인한 뒤 실행한다.
- 외부 연동 테스트와 테스트 서버 E2E 연결은 해당 기능 및 배포 단계에서 활성화한다.

## 보안 검사

`pnpm security:audit`로 High 이상 의존성 취약점을 검사한다. 모든 권고사항을 확인하려면 `pnpm audit`를 실행한다.

CodeQL 설정은 `.github/codeql/codeql-config.yml`, Dependabot 설정은 `.github/dependabot.yml`, Gitleaks 기본 탐지 규칙은 `.gitleaks.toml`에서 관리한다. GitHub Actions의 CodeQL 및 Gitleaks 필수 검사 연동은 CI 자동화 단계에서 적용한다.

로컬에서 Gitleaks가 설치되어 있으면 다음 명령으로 커밋에 포함될 변경 사항을 검사할 수 있다.

```bash
gitleaks git --staged --redact --config .gitleaks.toml .
```

## 작업 흐름

1. GitHub 이슈에서 작업 범위를 확인한다.
2. 최신 `develop`을 기준으로 작업 브랜치를 생성한다.
3. 코드 변경과 관련 검증을 수행한다.
4. Conventional Commits로 커밋하고 `develop` 대상 PR을 생성한다.
5. PR의 필수 검증 및 리뷰 절차를 완료한다.

공통 개발 규칙은 [AGENTS.md](../AGENTS.md)를 참고한다.
