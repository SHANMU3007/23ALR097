export type LogResult = { status?: number; body?: string } | { error: string };

export async function Log(
  stack: 'backend' | 'frontend' | string,
  level: 'debug' | 'info' | 'warn' | 'error' | 'fatal' | string,
  packageName: string,
  message: string,
  token?: string
): Promise<LogResult> {
  const allowedStacks = ['backend', 'frontend'];
  const allowedLevels = ['debug', 'info', 'warn', 'error', 'fatal'];
  const s = (stack || 'backend').toLowerCase();
  const l = (level || 'info').toLowerCase();
  const pkg = packageName || '';
  const msg = message || '';
  const allowedPackages = ['cache', 'controller', 'cron_job', 'db', 'domain'];
  const pkgLower = (pkg || '').toLowerCase();
  const resolvedPackage = s === 'backend' && allowedPackages.includes(pkgLower) ? pkgLower : '';
  const payload = {
    stack: allowedStacks.includes(s) ? s : 'backend',
    level: allowedLevels.includes(l) ? l : 'info',
    package: resolvedPackage,
    message: msg,
    timestamp: new Date().toISOString(),
  };

  const resolvedToken =
    token || 
    (typeof window !== 'undefined' && (window as any).__AUTH_TOKEN__) || 
    (typeof globalThis !== 'undefined' && (globalThis as any).process?.env?.AUTH_TOKEN) || 
    '';

  try {
    const res = await fetch('http://4.224.186.213/evaluation-service/logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {}),
      },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    if (typeof console !== 'undefined') console.log(`Log sent: ${res.status} ${text}`);
    return { status: res.status, body: text };
  } catch (err: any) {
    if (typeof console !== 'undefined') console.error('Logging error:', err);
    return { error: err?.message || String(err) };
  }
}

export default Log;
