export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { parseServiceEnvironment } = await import('@myblog/utils/env');
    parseServiceEnvironment('web');
  }
}
