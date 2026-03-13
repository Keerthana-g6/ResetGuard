import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
dotenv.config();

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export async function getAIAnalysis(url, findings, score) {
  const criticalFindings = findings.filter(f => f.severity === 'critical' || f.severity === 'high');
  const passed = findings.filter(f => f.passed);

  const prompt = `You are a cybersecurity expert specializing in authentication security.

Analyze this password reset endpoint security scan:

URL: ${url}
Security Score: ${score}/100

Critical/High Issues Found:
${criticalFindings.map(f => `- [${f.severity.toUpperCase()}] ${f.title}: ${f.description}`).join('\n') || 'None'}

Passed Checks:
${passed.map(f => `- ${f.title}`).join('\n') || 'None'}

Provide a concise, expert security analysis in 4-5 lines covering:
1. Overall risk level and what an attacker could realistically do
2. The single most urgent fix to implement
3. One general best practice recommendation

Be direct, technical, and actionable. Format as plain text, no markdown.`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 300,
      messages: [{ role: 'user', content: prompt }],
    });

    return response.content[0].text;
  } catch (err) {
    console.error('Claude API error:', err.message);
    return generateFallbackAnalysis(score, criticalFindings);
  }
}

function generateFallbackAnalysis(score, criticals) {
  if (score < 40) {
    return `CRITICAL RISK: This endpoint has ${criticals.length} critical vulnerabilities that could allow account takeover within minutes. An attacker could exploit missing rate limits and weak tokens simultaneously. Immediate priority: add rate limiting and replace weak tokens with 128-bit random values. Follow OWASP Authentication Cheat Sheet for remediation steps.`;
  }
  if (score < 70) {
    return `MODERATE RISK: ${criticals.length} significant issues found. Most concerning is potential for targeted attacks if issues are combined. Remediate high-severity items within 48 hours. Ensure token expiry and rate limiting are both enforced.`;
  }
  return `LOW RISK: Security posture is good. Minor improvements noted. Continue monitoring for new attack vectors and re-audit after any authentication system changes.`;
}
