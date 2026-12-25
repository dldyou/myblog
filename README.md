# myblog

개인 블로그와 서버 관리 페이지를 개발하는 TypeScript 모노레포입니다.

## 애플리케이션

| 앱    | 기술                         | 로컬 주소                    |
| ----- | ---------------------------- | ---------------------------- |
| Web   | Next.js, React, Tailwind CSS | http://localhost:3000        |
| API   | NestJS                       | http://localhost:3001/health |
| Agent | NestJS                       | http://localhost:3002/health |

## 시작하기

Node.js 24.22.1과 pnpm 11.25.0을 사용합니다. Node.js 버전은 `.node-version`, pnpm 버전은 루트 `package.json`에 명시되어 있습니다.

```bash
pnpm install --frozen-lockfile
pnpm infra:up
pnpm db:migrate
pnpm db:seed
pnpm dev
```

전체 빌드와 타입 확인은 다음 명령어로 실행합니다.

```bash
pnpm build
pnpm typecheck
```

코드 품질 및 테스트 검사는 다음 명령어를 사용합니다. 통합 테스트에는 Docker가 필요하고 브라우저 E2E에는 Playwright Chromium 설치가 필요합니다.

```bash
pnpm lint
pnpm format:check
pnpm test:unit
pnpm test:integration
pnpm test:coverage
pnpm test:e2e
```

## 개발 문서

- [아키텍처](docs/architecture.md)
- [개발 가이드](docs/development.md)
- [개발 및 리뷰 지침](AGENTS.md)
