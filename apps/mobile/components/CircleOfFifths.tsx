import { View, Text } from 'react-native';
import Svg, { Circle, G, Path, Text as SvgText } from 'react-native-svg';

// Clockwise circle of fifths order starting from top (C)
const MAJOR_NOTES = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
const MINOR_NOTES = ['Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m', 'Ebm', 'Bbm', 'Fm', 'Cm', 'Gm', 'Dm'];

// Normalize root for comparison (e.g. "A#" → "Bb", "C#" → "Db")
const ENHARMONIC: Record<string, string> = {
  'A#': 'Bb', 'D#': 'Eb', 'G#': 'Ab', 'C#': 'Db',
};

function normalizeRoot(root: string): string {
  return ENHARMONIC[root] ?? root;
}

interface Props {
  root: string;
  size?: number;
}

export default function CircleOfFifths({ root, size = 260 }: Props) {
  const center = size / 2;
  const normalized = normalizeRoot(root);

  const outerR = center - 8;
  const innerR = outerR * 0.62;
  const labelOuterR = outerR - 22;
  const labelInnerR = innerR - 18;

  const segments = MAJOR_NOTES.map((note, i) => {
    const angleDeg = (i * 30) - 90; // start at top
    const startAngle = ((angleDeg - 15) * Math.PI) / 180;
    const endAngle = ((angleDeg + 15) * Math.PI) / 180;

    const isActive = note === normalized;
    const minorNote = MINOR_NOTES[i];

    // Outer arc path (major)
    const x1 = center + outerR * Math.cos(startAngle);
    const y1 = center + outerR * Math.sin(startAngle);
    const x2 = center + outerR * Math.cos(endAngle);
    const y2 = center + outerR * Math.sin(endAngle);
    const ix1 = center + innerR * Math.cos(startAngle);
    const iy1 = center + innerR * Math.sin(startAngle);
    const ix2 = center + innerR * Math.cos(endAngle);
    const iy2 = center + innerR * Math.sin(endAngle);

    const outerPath = `M ${ix1} ${iy1} L ${x1} ${y1} A ${outerR} ${outerR} 0 0 1 ${x2} ${y2} L ${ix2} ${iy2} A ${innerR} ${innerR} 0 0 0 ${ix1} ${iy1} Z`;

    // Inner arc path (relative minor) — from innerR to innerR*0.58
    const minorOuterR = innerR - 2;
    const minorInnerR = innerR * 0.58;
    const mx1 = center + minorOuterR * Math.cos(startAngle);
    const my1 = center + minorOuterR * Math.sin(startAngle);
    const mx2 = center + minorOuterR * Math.cos(endAngle);
    const my2 = center + minorOuterR * Math.sin(endAngle);
    const mix1 = center + minorInnerR * Math.cos(startAngle);
    const miy1 = center + minorInnerR * Math.sin(startAngle);
    const mix2 = center + minorInnerR * Math.cos(endAngle);
    const miy2 = center + minorInnerR * Math.sin(endAngle);

    const innerPath = `M ${mix1} ${miy1} L ${mx1} ${my1} A ${minorOuterR} ${minorOuterR} 0 0 1 ${mx2} ${my2} L ${mix2} ${miy2} A ${minorInnerR} ${minorInnerR} 0 0 0 ${mix1} ${miy1} Z`;

    // Label positions
    const labelAngle = (angleDeg * Math.PI) / 180;
    const lx = center + labelOuterR * Math.cos(labelAngle);
    const ly = center + labelOuterR * Math.sin(labelAngle);
    const mlx = center + labelInnerR * Math.cos(labelAngle);
    const mly = center + labelInnerR * Math.sin(labelAngle);

    return { note, minorNote, isActive, outerPath, innerPath, lx, ly, mlx, mly };
  });

  return (
    <View style={{ alignItems: 'center', marginTop: 16 }}>
      <Text style={{ color: '#9a9a9e', fontSize: 11, fontWeight: '600', letterSpacing: 1, marginBottom: 8, textTransform: 'uppercase' }}>
        Circle of Fifths
      </Text>
      <Svg width={size} height={size}>
        {/* Background disc */}
        <Circle cx={center} cy={center} r={outerR} fill="#1a1a1c" />

        {segments.map(({ note, minorNote, isActive, outerPath, innerPath, lx, ly, mlx, mly }) => (
          <G key={note}>
            {/* Major segment */}
            <Path
              d={outerPath}
              fill={isActive ? 'rgba(201,169,110,0.20)' : 'rgba(255,255,255,0.03)'}
              stroke={isActive ? '#c9a96e' : 'rgba(255,255,255,0.07)'}
              strokeWidth={isActive ? 1.5 : 0.5}
            />
            {/* Minor segment */}
            <Path
              d={innerPath}
              fill="rgba(255,255,255,0.02)"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={0.5}
            />
            {/* Major label */}
            <SvgText
              x={lx}
              y={ly}
              textAnchor="middle"
              alignmentBaseline="middle"
              fontSize={13}
              fontWeight={isActive ? '700' : '500'}
              fill={isActive ? '#c9a96e' : '#e0e0e0'}
            >
              {note}
            </SvgText>
            {/* Minor label */}
            <SvgText
              x={mlx}
              y={mly}
              textAnchor="middle"
              alignmentBaseline="middle"
              fontSize={9}
              fill={isActive ? 'rgba(201,169,110,0.7)' : 'rgba(255,255,255,0.35)'}
            >
              {minorNote}
            </SvgText>
          </G>
        ))}

        {/* Center dot */}
        <Circle cx={center} cy={center} r={innerR * 0.56} fill="#111113" />
        <SvgText
          x={center}
          y={center - 6}
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize={16}
          fontWeight="700"
          fill="#c9a96e"
        >
          {root}
        </SvgText>
        <SvgText
          x={center}
          y={center + 12}
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize={9}
          fill="rgba(255,255,255,0.3)"
        >
          root
        </SvgText>
      </Svg>
    </View>
  );
}
