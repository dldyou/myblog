import type { HealthResponse } from '@myblog/types';
import { createHealthResponse } from '@myblog/utils';

export default function HomePage() {
  const health: HealthResponse = createHealthResponse('web');

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
      <h1 className="text-5xl font-semibold tracking-tight sm:text-6xl">myblog</h1>
      <p className="mt-5 text-lg text-stone-600 dark:text-stone-400">개인 블로그 및 서버 관리 페이지</p>
      <div className="mt-10 flex items-center gap-2 text-sm text-stone-500 dark:text-stone-400">
        <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
        <span role="status">Web service: {health.status}</span>
      </div>
    </main>
  );
}
