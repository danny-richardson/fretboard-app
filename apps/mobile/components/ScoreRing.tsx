import Svg, { Circle } from 'react-native-svg';

interface Props {
  score: number;
  size?: number;
  strokeWidth?: number;
}

function colorForScore(score: number): string {
  if (score >= 80) return '#10b981';
  if (score >= 50) return '#3b82f6';
  if (score >= 20) return '#f59e0b';
  return '#6b7280';
}

export default function ScoreRing({ score, size = 48, strokeWidth = 4 }: Props) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(score / 100, 1));
  const strokeDashoffset = circumference * (1 - progress);
  const center = size / 2;
  const color = colorForScore(score);

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={center}
        cy={center}
        r={radius}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={strokeWidth}
        fill="none"
      />
      <Circle
        cx={center}
        cy={center}
        r={radius}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        strokeDasharray={`${circumference} ${circumference}`}
        strokeDashoffset={strokeDashoffset}
        strokeLinecap="round"
        rotation={-90}
        origin={`${center}, ${center}`}
      />
    </Svg>
  );
}
