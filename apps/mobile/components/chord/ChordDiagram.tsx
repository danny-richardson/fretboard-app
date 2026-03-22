import { View } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText, G } from 'react-native-svg';
import type { ChordShape, ChordFinger } from '../../lib/api';

interface Props {
  chord: ChordShape;
  size?: 'sm' | 'lg';
}

const SIZES = {
  sm: { width: 80, height: 90, stringSpacing: 12, fretSpacing: 16, nutHeight: 4, dotRadius: 5, fontSize: 9, startY: 20 },
  lg: { width: 160, height: 180, stringSpacing: 24, fretSpacing: 32, nutHeight: 6, dotRadius: 9, fontSize: 14, startY: 38 },
};

export default function ChordDiagram({ chord, size = 'sm' }: Props) {
  const s = SIZES[size];
  const numStrings = 6;
  const numFrets = 4;
  const totalWidth = (numStrings - 1) * s.stringSpacing;
  const totalHeight = numFrets * s.fretSpacing;
  const offsetX = (s.width - totalWidth) / 2;

  // Determine if open position or barre
  const isOpenPosition = !chord.barreFret || chord.barreFret === 0;
  const lowestFret = chord.fretMin ?? 0;
  const showFretNumber = !isOpenPosition && lowestFret > 1;

  return (
    <View>
      <Svg width={s.width} height={s.height}>
        {/* Nut or position indicator */}
        {isOpenPosition ? (
          <Rect
            x={offsetX}
            y={s.startY}
            width={totalWidth}
            height={s.nutHeight}
            fill="#fff"
            rx={1}
          />
        ) : null}

        {/* Fret lines */}
        {Array.from({ length: numFrets + 1 }).map((_, i) => (
          <Line
            key={`fret-${i}`}
            x1={offsetX}
            y1={s.startY + (isOpenPosition ? s.nutHeight : 0) + i * s.fretSpacing}
            x2={offsetX + totalWidth}
            y2={s.startY + (isOpenPosition ? s.nutHeight : 0) + i * s.fretSpacing}
            stroke="#444"
            strokeWidth={1}
          />
        ))}

        {/* String lines */}
        {Array.from({ length: numStrings }).map((_, i) => (
          <Line
            key={`string-${i}`}
            x1={offsetX + i * s.stringSpacing}
            y1={s.startY}
            x2={offsetX + i * s.stringSpacing}
            y2={s.startY + (isOpenPosition ? s.nutHeight : 0) + numFrets * s.fretSpacing}
            stroke="#555"
            strokeWidth={1}
          />
        ))}

        {/* Barre indicator */}
        {chord.barreFret && chord.barreString && (
          <Rect
            x={offsetX}
            y={s.startY + (chord.barreFret - lowestFret) * s.fretSpacing - s.dotRadius + s.fretSpacing / 2}
            width={(chord.barreString - 1) * s.stringSpacing}
            height={s.dotRadius * 2}
            fill="#f97316"
            rx={s.dotRadius}
          />
        )}

        {/* Finger dots */}
        {chord.fingers
          .filter((f) => f.fret > 0)
          .map((finger: ChordFinger, i) => {
            const stringIndex = numStrings - finger.string; // string 6 (low E) = left
            const fretIndex = isOpenPosition
              ? finger.fret
              : finger.fret - lowestFret + 1;
            const cx = offsetX + stringIndex * s.stringSpacing;
            const cy = s.startY + (isOpenPosition ? s.nutHeight : 0) + (fretIndex - 0.5) * s.fretSpacing;

            return (
              <G key={i}>
                <Circle cx={cx} cy={cy} r={s.dotRadius} fill="#f97316" />
                {size === 'lg' && (
                  <SvgText
                    x={cx}
                    y={cy + s.fontSize * 0.35}
                    fontSize={s.fontSize - 2}
                    fill="white"
                    textAnchor="middle"
                    fontWeight="bold"
                  >
                    {finger.finger > 0 ? finger.finger : ''}
                  </SvgText>
                )}
              </G>
            );
          })}

        {/* Open/muted string indicators */}
        {chord.fingers
          .filter((f) => f.fret === 0 || f.fret === -1)
          .map((finger: ChordFinger, i) => {
            const stringIndex = numStrings - finger.string;
            const cx = offsetX + stringIndex * s.stringSpacing;
            const cy = s.startY - s.dotRadius - 2;
            const isMuted = finger.fret === -1;

            return (
              <SvgText
                key={`open-${i}`}
                x={cx}
                y={cy}
                fontSize={s.fontSize}
                fill={isMuted ? '#888' : '#fff'}
                textAnchor="middle"
              >
                {isMuted ? '✕' : 'o'}
              </SvgText>
            );
          })}

        {/* Fret position number */}
        {showFretNumber && (
          <SvgText
            x={offsetX + totalWidth + 4}
            y={s.startY + (isOpenPosition ? s.nutHeight : 0) + s.fretSpacing * 0.6}
            fontSize={s.fontSize}
            fill="#888"
          >
            {lowestFret}fr
          </SvgText>
        )}
      </Svg>
    </View>
  );
}
