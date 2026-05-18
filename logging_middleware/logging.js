export async function Log(stack, level, packageName, message, token) {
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
    timestamp: new Date().toISOString()
  };

  // Resolve token: explicit param -> browser global -> node env -> empty
  const resolvedToken = token || (typeof window !== 'undefined' && window.__AUTH_TOKEN__) || (typeof process !== 'undefined' && process.env && process.env.AUTH_TOKEN) || '';

  try {
    const res = await fetch('http://4.224.186.213/evaluation-service/logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(resolvedToken ? { 'Authorization': `Bearer ${resolvedToken}` } : {})
      },
      body: JSON.stringify(payload)
    });
    const text = await res.text();
    if (typeof console !== 'undefined') console.log(`Log sent: ${res.status} ${text}`);
    return { status: res.status, body: text };
  } catch (err) {
    if (typeof console !== 'undefined') console.error('Logging error:', err);
    return { error: err && err.message ? err.message : String(err) };
  }
}

export default Log;
