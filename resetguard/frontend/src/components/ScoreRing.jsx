export default function ScoreRing({ score, verdict }) {
  const C = 213.6
  const offset = C - (score/100)*C
  const color = score>=85?"#10b981":score>=60?"#f59e0b":"#ef4444"
  const desc = score>=85?"Password reset flow follows security best practices.":
               score>=60?"Several issues found. Address high-severity items promptly.":
               score>=40?"Significant vulnerabilities detected. Immediate action required.":
               "Critical flaws found. This endpoint is actively exploitable."

  return (
    <div className="score-banner">
      <div className="score-ring">
        <svg width="80" height="80" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface3)" strokeWidth="6"/>
          <circle cx="40" cy="40" r="34" fill="none" stroke={color} strokeWidth="6"
            strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset}
            style={{transition:"stroke-dashoffset 1.5s cubic-bezier(0.4,0,0.2,1)"}}/>
        </svg>
        <div className="score-num" style={{color}}>{score}</div>
      </div>
      <div className="score-info">
        <div className="score-meta">SECURITY SCORE</div>
        <div className="score-verdict" style={{color}}>{verdict}</div>
        <div className="score-desc">{desc}</div>
      </div>
    </div>
  )
}