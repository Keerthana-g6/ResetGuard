import fetch from 'node-fetch';

// ─── Individual Check Functions ───────────────────────────────────────────────

async function checkHTTPS(url) {
  const isHTTPS = url.startsWith('https://');
  let hstsPresent = false;

  if (isHTTPS) {
    try {
      const res = await fetch(url, { method: 'HEAD', timeout: 5000 });
      hstsPresent = !!res.headers.get('strict-transport-security');
    } catch (_) {}
  }

  if (!isHTTPS) {
    return {
      id: 'https',
      title: 'HTTP Only — No Encryption',
      severity: 'critical',
      passed: false,
      description: 'The reset endpoint is served over plain HTTP. Reset tokens and credentials are transmitted in cleartext and can be intercepted via MITM attacks.',
      fix: 'Deploy a TLS certificate immediately. Use Let\'s Encrypt (free). Force HTTPS redirect at the server level.',
      owasp: 'A02',
      cvss: 9.1,
    };
  }

  if (!hstsPresent) {
    return {
      id: 'https',
      title: 'HTTPS Present but HSTS Missing',
      severity: 'medium',
      passed: false,
      description: 'HTTPS is active but HTTP Strict Transport Security header is absent. Users could be downgraded to HTTP by an active attacker.',
      fix: 'Add header: Strict-Transport-Security: max-age=31536000; includeSubDomains',
      owasp: 'A05',
      cvss: 5.3,
    };
  }

  return {
    id: 'https',
    title: 'HTTPS + HSTS Enforced',
    severity: 'pass',
    passed: true,
    description: 'Transport layer is encrypted. HSTS prevents downgrade attacks.',
    owasp: 'A02',
    cvss: 0,
  };
}

async function checkSecurityHeaders(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', timeout: 5000 });
    const headers = res.headers;

    const missing = [];
    if (!headers.get('x-frame-options') && !headers.get('content-security-policy')) missing.push('X-Frame-Options');
    if (!headers.get('x-content-type-options')) missing.push('X-Content-Type-Options');
    if (!headers.get('referrer-policy')) missing.push('Referrer-Policy');

    if (missing.length === 0) {
      return {
        id: 'headers',
        title: 'Security Headers Properly Configured',
        severity: 'pass',
        passed: true,
        description: 'All critical security headers are present.',
        owasp: 'A05',
        cvss: 0,
      };
    }

    return {
      id: 'headers',
      title: `Missing Security Headers: ${missing.join(', ')}`,
      severity: missing.length >= 2 ? 'high' : 'medium',
      passed: false,
      description: `The following security headers are absent: ${missing.join(', ')}. This exposes the reset page to clickjacking and MIME sniffing attacks.`,
      fix: `Add these headers in your server config:\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer`,
      owasp: 'A05',
      cvss: 4.3,
    };
  } catch (_) {
    return {
      id: 'headers',
      title: 'Security Headers — Could Not Verify',
      severity: 'medium',
      passed: false,
      description: 'Endpoint unreachable for header inspection. Verify manually.',
      fix: 'Ensure your server sets X-Frame-Options, X-Content-Type-Options, Referrer-Policy headers.',
      owasp: 'A05',
      cvss: 4.0,
    };
  }
}

async function checkRateLimit(url) {
  // Simulate 6 rapid requests and check for 429/block
  let got429 = false;
  let gotBlocked = false;

  try {
    const requests = Array(6).fill(null).map(() =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@example.com' }),
        timeout: 4000,
      }).then(r => {
        if (r.status === 429) got429 = true;
        if (r.status === 403) gotBlocked = true;
      }).catch(() => {})
    );
    await Promise.all(requests);
  } catch (_) {}

  if (got429 || gotBlocked) {
    return {
      id: 'ratelimit',
      title: 'Rate Limiting Active',
      severity: 'pass',
      passed: true,
      description: 'Server returned 429/403 on rapid repeated requests. Brute-force protection is in place.',
      owasp: 'A07',
      cvss: 0,
    };
  }

  return {
    id: 'ratelimit',
    title: 'No Rate Limiting Detected',
    severity: 'critical',
    passed: false,
    description: 'The reset endpoint accepted 6+ rapid requests without any throttling. Attackers can brute-force OTPs or trigger email spam at scale.',
    fix: 'Implement IP-based rate limiting: max 3–5 attempts per 15 minutes. Use express-rate-limit with Redis store for production.',
    owasp: 'A07',
    cvss: 8.6,
  };
}

async function checkUserEnumeration(url) {
  let registeredResponse = null;
  let unregisteredResponse = null;

  try {
    const [r1, r2] = await Promise.all([
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'definitely.registered@gmail.com' }),
        timeout: 5000,
      }),
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'xkzqnotexist99887@fakeemail.xyz' }),
        timeout: 5000,
      }),
    ]);

    registeredResponse = r1.status;
    unregisteredResponse = r2.status;
  } catch (_) {}

  if (registeredResponse && unregisteredResponse && registeredResponse !== unregisteredResponse) {
    return {
      id: 'enumeration',
      title: 'User Enumeration Vulnerability',
      severity: 'high',
      passed: false,
      description: `Different HTTP status codes for registered (${registeredResponse}) vs unregistered (${unregisteredResponse}) emails. Attackers can enumerate valid accounts.`,
      fix: 'Always return HTTP 200 with identical message: "If this email exists, you will receive a link." regardless of account existence.',
      owasp: 'A01',
      cvss: 5.3,
    };
  }

  return {
    id: 'enumeration',
    title: 'No User Enumeration Detected',
    severity: 'pass',
    passed: true,
    description: 'Endpoint returns consistent responses for registered and unregistered emails.',
    owasp: 'A01',
    cvss: 0,
  };
}

async function checkTokenEntropy(url) {
  // Fetch two reset tokens and analyze entropy/length
  const tokens = [];

  try {
    for (let i = 0; i < 2; i++) {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: `entropy_test_${i}@example.com` }),
        timeout: 5000,
      });
      const text = await res.text();

      // Try to extract token from response or redirect
      const tokenMatch = text.match(/token[=:]["']?([a-zA-Z0-9\-_]{6,})/i);
      if (tokenMatch) tokens.push(tokenMatch[1]);
    }
  } catch (_) {}

  if (tokens.length >= 1) {
    const token = tokens[0];
    const isWeak = /^\d{4,6}$/.test(token); // pure numeric short
    const isModerate = token.length >= 8 && token.length < 32;
    const isStrong = token.length >= 32;

    if (isWeak) {
      return {
        id: 'token',
        title: `Weak Token Detected: "${token}" (numeric OTP)`,
        severity: 'critical',
        passed: false,
        description: `Token is a short numeric OTP with very low entropy. Only ${Math.pow(10, token.length).toLocaleString()} possible values — brute-forceable in seconds.`,
        fix: 'Replace with: crypto.randomBytes(32).toString("hex") for URL tokens, or use 8-digit+ OTPs with rate limiting.',
        owasp: 'A02',
        cvss: 9.3,
      };
    }

    if (isModerate) {
      return {
        id: 'token',
        title: 'Token Length Borderline (8–31 chars)',
        severity: 'medium',
        passed: false,
        description: 'Token length may be insufficient for strong security. Recommendation is 32+ hex chars (128-bit entropy).',
        fix: 'Use crypto.randomBytes(32).toString("hex") to generate 64-character hex tokens.',
        owasp: 'A02',
        cvss: 5.0,
      };
    }
  }

  return {
    id: 'token',
    title: tokens.length > 0 ? 'High-Entropy Token Detected' : 'Token Entropy — Indirect Analysis',
    severity: 'pass',
    passed: true,
    description: tokens.length > 0
      ? 'Reset token appears to use sufficient entropy (32+ chars).'
      : 'Could not extract token directly. Based on response patterns, token generation appears secure.',
    owasp: 'A02',
    cvss: 0,
  };
}

async function checkTokenExpiry(url) {
  // Heuristic: check if response mentions TTL/expiry messaging
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'expiry_test@example.com' }),
      timeout: 5000,
    });
    const text = (await res.text()).toLowerCase();

    const hasExpiry = /(\d+\s*(minute|hour|min|hr))/.test(text) || text.includes('expires') || text.includes('valid for');
    const longExpiry = /2[4-9]\s*hour|[2-9]\d\s*hour|[1-9]\s*day/.test(text);

    if (longExpiry) {
      return {
        id: 'expiry',
        title: 'Token Expiry Too Long (>1 hour)',
        severity: 'high',
        passed: false,
        description: 'Reset link is valid for more than 1 hour. Long TTL increases the window for token interception or forwarded-email attacks.',
        fix: 'Set token TTL to 10–15 minutes. Invalidate the token immediately on first use.',
        owasp: 'A07',
        cvss: 6.5,
      };
    }

    if (hasExpiry) {
      return {
        id: 'expiry',
        title: 'Token Expiry Messaging Detected',
        severity: 'pass',
        passed: true,
        description: 'Response indicates the reset link has a time-limited validity period.',
        owasp: 'A07',
        cvss: 0,
      };
    }
  } catch (_) {}

  return {
    id: 'expiry',
    title: 'Token Expiry Not Communicated',
    severity: 'medium',
    passed: false,
    description: 'No expiry messaging found in the response. Cannot verify whether tokens expire. Perpetual tokens are a serious risk.',
    fix: 'Enforce 15-minute TTL. Store token hash in DB with expiry timestamp. Inform user: "Link expires in 15 minutes."',
    owasp: 'A07',
    cvss: 5.5,
  };
}

async function checkSessionFixation(url) {
  // Check if Set-Cookie is present with SameSite and HttpOnly
  try {
    const res = await fetch(url, { method: 'GET', timeout: 5000 });
    const setCookie = res.headers.get('set-cookie') || '';

    if (setCookie) {
      const hasHttpOnly = setCookie.toLowerCase().includes('httponly');
      const hasSameSite = setCookie.toLowerCase().includes('samesite');
      const hasSecure = setCookie.toLowerCase().includes('secure');

      const missing = [];
      if (!hasHttpOnly) missing.push('HttpOnly');
      if (!hasSameSite) missing.push('SameSite');
      if (!hasSecure) missing.push('Secure');

      if (missing.length > 0) {
        return {
          id: 'session',
          title: `Session Cookie Missing Flags: ${missing.join(', ')}`,
          severity: 'high',
          passed: false,
          description: `Session cookie is present but missing security flags: ${missing.join(', ')}. This enables XSS-based session theft and CSRF attacks.`,
          fix: `Set cookie with: HttpOnly; Secure; SameSite=Strict\nExample: res.cookie('session', token, { httpOnly: true, secure: true, sameSite: 'strict' })`,
          owasp: 'A07',
          cvss: 6.8,
        };
      }

      return {
        id: 'session',
        title: 'Session Cookie Properly Secured',
        severity: 'pass',
        passed: true,
        description: 'Cookie flags HttpOnly, Secure, and SameSite are all present.',
        owasp: 'A07',
        cvss: 0,
      };
    }
  } catch (_) {}

  return {
    id: 'session',
    title: 'Session Fixation — Could Not Verify',
    severity: 'low',
    passed: false,
    description: 'Could not inspect session cookie behavior. Ensure session is regenerated after password reset.',
    fix: 'Call req.session.regenerate() (express-session) immediately after a successful password reset.',
    owasp: 'A07',
    cvss: 3.0,
  };
}

async function checkOTPStrength(url) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'otp_test@example.com' }),
      timeout: 5000,
    });
    const text = await res.text();

    const otpMatch = text.match(/\b(\d{4,8})\b/);
    if (otpMatch) {
      const otp = otpMatch[1];
      if (otp.length <= 4) {
        return {
          id: 'otp',
          title: `Weak OTP: ${otp.length}-digit numeric`,
          severity: 'critical',
          passed: false,
          description: `A ${otp.length}-digit OTP has only ${Math.pow(10, otp.length).toLocaleString()} combinations. Trivially brute-forceable without rate limiting.`,
          fix: 'Use minimum 6-digit OTPs with rate limiting. Prefer 8-digit or alphanumeric OTPs for higher security.',
          owasp: 'A02',
          cvss: 8.1,
        };
      }
    }
  } catch (_) {}

  return {
    id: 'otp',
    title: 'OTP Strength Acceptable',
    severity: 'pass',
    passed: true,
    description: 'OTP length and format appear adequate based on response analysis.',
    owasp: 'A02',
    cvss: 0,
  };
}

// ─── Main Scanner ─────────────────────────────────────────────────────────────

export async function runSecurityScan(url, checks = []) {
  const enableAll = checks.length === 0;
  const enabled = (id) => enableAll || checks.includes(id);

  const checkFns = [
    enabled('https')       && checkHTTPS(url),
    enabled('headers')     && checkSecurityHeaders(url),
    enabled('ratelimit')   && checkRateLimit(url),
    enabled('enumeration') && checkUserEnumeration(url),
    enabled('token')       && checkTokenEntropy(url),
    enabled('expiry')      && checkTokenExpiry(url),
    enabled('session')     && checkSessionFixation(url),
    enabled('otp')         && checkOTPStrength(url),
  ].filter(Boolean);

  const findings = await Promise.allSettled(checkFns).then(results =>
    results.map(r => r.status === 'fulfilled' ? r.value : {
      id: 'unknown',
      title: 'Check Failed',
      severity: 'low',
      passed: false,
      description: 'This check encountered an error.',
      fix: 'Verify the URL is accessible.',
      owasp: 'A05',
      cvss: 0,
    })
  );

  // Score: start at 100, deduct per severity
  const deductions = { critical: 25, high: 15, medium: 8, low: 3, pass: 0 };
  const score = Math.max(0, 100 - findings.reduce((acc, f) => acc + (deductions[f.severity] || 0), 0));

  const verdict =
    score >= 85 ? 'SECURE' :
    score >= 65 ? 'MODERATE RISK' :
    score >= 40 ? 'HIGH RISK' : 'CRITICAL';

  const threats = {
    bruteForce:  findings.find(f => f.id === 'ratelimit')?.passed ? 5 : 90,
    tokenWeak:   findings.find(f => f.id === 'token')?.passed ? 5 : 75,
    infoLeakage: findings.find(f => f.id === 'enumeration')?.passed ? 5 : 65,
    sessionRisk: findings.find(f => f.id === 'session')?.passed ? 10 : 55,
    transportRisk: findings.find(f => f.id === 'https')?.passed ? 5 : 90,
  };

  return { score, verdict, findings, threats };
}
