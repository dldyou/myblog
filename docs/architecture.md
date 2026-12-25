# 아키텍처

## 개요

myblog는 개인 블로그와 서버 관리 기능을 제공하기 위한 TypeScript 모노레포이다. pnpm Workspaces와 Turborepo를 사용하여 애플리케이션별 실행, 빌드 및 공유 패키지 관리를 지원한다.

```mermaid
flowchart LR
  Web[Web / Next.js] -->|REST API, SSE| API[API / NestJS]
  Agent[Agent / NestJS] -->|WSS| API
  API --> PG[(PostgreSQL)]
  API --> Redis[(Redis)]
  Agent --> Docker[Docker Runtime]
```

## 애플리케이션 및 패키지

| 경로              | 역할                                   |
| ----------------- | -------------------------------------- |
| `apps/web`        | 공개 블로그 및 관리자 인터페이스       |
| `apps/api`        | 인증, 콘텐츠 및 서버 관리 API          |
| `apps/agent`      | 서버 상태 수집과 승인된 운영 명령 처리 |
| `packages/types`  | 애플리케이션 간 공통 데이터 계약       |
| `packages/utils`  | 재사용 가능한 공통 유틸리티            |
| `packages/config` | 공유 TypeScript 및 개발 도구 설정      |

Web은 Next.js App Router, React, TypeScript 및 Tailwind CSS를 사용한다. API와 Agent는 NestJS와 TypeScript 기반으로 개발한다.

API는 기능별 모듈 경계를 가진 모듈러 모놀리스로 설계한다. 각 기능 모듈은 필요한 경우 Controller, Service, Repository 계층으로 책임을 분리한다. 모듈 간에는 공개된 Service 또는 인터페이스를 사용한다.

## 계획된 데이터 및 통신 구조

- Web과 API 간에는 REST API 및 OpenAPI를 사용하고, 실시간 상태와 로그에 SSE를 적용한다.
- Agent는 암호화된 WebSocket으로 API와 통신한다.
- 영구 데이터는 PostgreSQL에 저장하고 Prisma로 데이터 접근 및 마이그레이션을 관리한다.
- Redis는 캐시, 요청 제한, 실시간 상태 및 백그라운드 작업에 활용한다.
- 인증, 게시글 및 서버 관리 기능은 각 개발 마일스톤에서 구현한다.

## 환경 및 배포

로컬, 테스트, 상용 환경을 구성하며 데이터와 인증 정보, 접근 권한을 환경별로 분리한다.

배포용 Web, API, Agent는 독립적인 Docker 이미지로 구성할 예정이다. `develop`은 테스트 환경, `main`은 상용 환경의 배포 기준으로 사용한다.

## 현재 구현 범위

현재 기반 구축 단계에서는 앱의 실행 및 빌드 구조, 공유 타입과 유틸리티, API 및 Agent Health Check를 제공한다. 나머지 구성 요소는 후속 구현 단계에서 연동한다.
