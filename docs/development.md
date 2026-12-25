# 개발 가이드

## 개발 환경

| 도구 | 버전 |
| --- | --- |
| Node.js | 24.22.1 |
| pnpm | 11.25.0 |
| TypeScript | 5.9.3 |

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

| 서비스 | 기본 주소 |
| --- | --- |
| Web | `http://localhost:3000` |
| API Health Check | `http://localhost:3001/health` |
| Agent Health Check | `http://localhost:3002/health` |

API 및 Agent Health Check는 각각 다음 JSON을 반환한다.

```json
{ "service": "api", "status": "ok" }
```

```json
{ "service": "agent", "status": "ok" }
```

## 공통 명령

| 명령 | 역할 |
| --- | --- |
| `pnpm dev` | 전체 애플리케이션 개발 실행 및 공유 패키지 빌드 |
| `pnpm build` | 전체 워크스페이스 빌드 |
| `pnpm typecheck` | 전체 타입 검사 |
| `pnpm lint` | Lint 작업 실행 (코드 품질 구성 단계에서 연동) |
| `pnpm format` | 포맷팅 작업 실행 (코드 품질 구성 단계에서 연동) |
| `pnpm test` | 테스트 작업 실행 (테스트 환경 구성 단계에서 연동) |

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

## 작업 흐름

1. GitHub 이슈에서 작업 범위를 확인한다.
2. 최신 `develop`을 기준으로 작업 브랜치를 생성한다.
3. 코드 변경과 관련 검증을 수행한다.
4. Conventional Commits로 커밋하고 `develop` 대상 PR을 생성한다.
5. PR의 필수 검증 및 리뷰 절차를 완료한다.

공통 개발 규칙은 [AGENTS.md](../AGENTS.md)를 참고한다.
