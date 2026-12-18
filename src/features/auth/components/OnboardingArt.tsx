import React from 'react';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import { fontFamilies } from '@theme';

/**
 * Intro slide illustrations (prototype ART[0..2]), drawn on a 320 × 320 canvas.
 * Fixed illustration colours: they read the same on light and dark pages.
 */

const BOLD = fontFamilies.bold ?? 'System';
const SEMI = fontFamilies.semibold ?? 'System';
const REG = fontFamilies.regular ?? 'System';
const INK = '#101828';
const MUTED = '#4A5565';
const TEAL = '#0E9F8F';
const ORANGE = '#DD672A';

type Props = { size: number };

const Sparkle = ({ x, y, fill }: { x: number; y: number; fill: string }) => (
  <Path d={`M${x} ${y}l3 7 7 3-7 3-3 7-3-7-7-3 7-3z`} fill={fill} />
);

/** Slide 1 — Build real products: app window, "Approved" pill, code badge, team. */
function BuildArt({ size }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 320 320">
      <Defs>
        <LinearGradient id="obB1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#4F86FF" />
          <Stop offset="1" stopColor="#1E40AF" />
        </LinearGradient>
        <LinearGradient id="obB2" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F08A4B" />
          <Stop offset="1" stopColor={ORANGE} />
        </LinearGradient>
      </Defs>
      <Circle cx={160} cy={160} r={128} fill="#EEF3FF" />
      <Circle
        cx={160}
        cy={160}
        r={128}
        fill="none"
        stroke="#D6E2FF"
        strokeDasharray="3 7"
      />
      <Circle cx={160} cy={160} r={96} fill="none" stroke="#D6E2FF" />
      <Path
        d="M54 236c40-14 72-56 120-64s72 18 98 4"
        fill="none"
        stroke="#FCD9C4"
        strokeWidth={2}
        strokeDasharray="2 6"
        strokeLinecap="round"
      />
      <G>
        <Rect x={70} y={82} width={180} height={134} rx={18} fill="#fff" />
        <Path
          d="M70 100a18 18 0 0 1 18-18h144a18 18 0 0 1 18 18v12H70z"
          fill="url(#obB1)"
        />
        <Circle cx={88} cy={97} r={4} fill="#fff" opacity={0.9} />
        <Circle cx={101} cy={97} r={4} fill="#fff" opacity={0.6} />
        <Circle cx={114} cy={97} r={4} fill="#fff" opacity={0.35} />
        <Rect x={86} y={126} width={62} height={74} rx={10} fill="#EEF3FF" />
        <Rect x={96} y={138} width={42} height={26} rx={6} fill="#C9D8FF" />
        <Rect x={96} y={172} width={30} height={8} rx={4} fill="#9DB8FF" />
        <Rect x={96} y={186} width={20} height={6} rx={3} fill="#C9D8FF" />
        <Rect x={160} y={128} width={74} height={10} rx={5} fill="#EEF0F4" />
        <Rect x={160} y={146} width={56} height={10} rx={5} fill="#FCD9C4" />
        <Rect x={160} y={164} width={68} height={10} rx={5} fill="#EEF0F4" />
        <Rect x={160} y={184} width={44} height={16} rx={8} fill="url(#obB2)" />
      </G>
      <G>
        <Rect x={188} y={44} width={104} height={40} rx={20} fill="#fff" />
        <Circle cx={210} cy={64} r={12} fill="#E3F6EC" />
        <Path
          d="m204 64 4 4 8-8"
          stroke="#16A34A"
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <SvgText x={228} y={69} fontFamily={BOLD} fontSize={12} fill={INK}>
          Approved
        </SvgText>
      </G>
      <G>
        <Circle cx={70} cy={222} r={30} fill="url(#obB2)" />
        <Path
          d="m62 214-8 8 8 8m16-16 8 8-8 8"
          stroke="#fff"
          strokeWidth={2.8}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <G>
        <Rect x={196} y={220} width={90} height={44} rx={22} fill="#fff" />
        <Circle
          cx={218}
          cy={242}
          r={11}
          fill="#6C61C9"
          stroke="#fff"
          strokeWidth={2}
        />
        <Circle
          cx={234}
          cy={242}
          r={11}
          fill="#2F6BFF"
          stroke="#fff"
          strokeWidth={2}
        />
        <Circle
          cx={250}
          cy={242}
          r={11}
          fill={TEAL}
          stroke="#fff"
          strokeWidth={2}
        />
        <SvgText x={264} y={247} fontFamily={BOLD} fontSize={12} fill={INK}>
          +1
        </SvgText>
      </G>
      <Circle cx={50} cy={112} r={6} fill={ORANGE} />
      <Circle cx={278} cy={148} r={4} fill="#2F6BFF" />
      <Sparkle x={120} y={48} fill="#F6C7AC" />
    </Svg>
  );
}

const BARS = [34, 46, 30, 58, 72, 88];

/** Slide 2 — Learn business by doing: sales chart, "Lead won", tracker. */
function RunArt({ size }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 320 320">
      <Defs>
        <LinearGradient id="obR1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#22C1AE" />
          <Stop offset="1" stopColor={TEAL} />
        </LinearGradient>
        <LinearGradient id="obR2" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F08A4B" />
          <Stop offset="1" stopColor={ORANGE} />
        </LinearGradient>
      </Defs>
      <Rect
        x={34}
        y={40}
        width={252}
        height={252}
        rx={72}
        fill="#E7F7F4"
        transform="rotate(-8 160 166)"
      />
      <G>
        <Rect x={64} y={76} width={192} height={180} rx={22} fill="#fff" />
        <SvgText x={84} y={106} fontFamily={SEMI} fontSize={14} fill={INK}>
          FreshMart sales
        </SvgText>
        <SvgText x={84} y={124} fontFamily={REG} fontSize={10} fill={MUTED}>
          Simulation · Week 3
        </SvgText>
        <Rect x={196} y={92} width={44} height={20} rx={10} fill="#E3F6EC" />
        <SvgText x={205} y={106} fontFamily={BOLD} fontSize={11} fill="#16A34A">
          +18%
        </SvgText>
        {BARS.map((h, k) => (
          <Rect
            key={k}
            x={86 + k * 26}
            y={236 - h}
            width={16}
            height={h}
            rx={5}
            fill={k < 5 ? '#BFEBE4' : 'url(#obR1)'}
          />
        ))}
        <Path
          d="M94 196l26-14 26 10 26-26 26-12 26-18"
          fill="none"
          stroke={ORANGE}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle
          cx={224}
          cy={136}
          r={5}
          fill="#fff"
          stroke={ORANGE}
          strokeWidth={2.6}
        />
      </G>
      <G>
        <Rect
          x={190}
          y={36}
          width={104}
          height={44}
          rx={22}
          fill="url(#obR2)"
        />
        <Path
          transform="translate(204 46) scale(.95)"
          d="m11 17 2 2a1 1 0 1 0 3-3m-2-2 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4M3 4l-1 10 6.5 6.5a1 1 0 1 0 3-3"
          stroke="#fff"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <SvgText x={232} y={63} fontFamily={BOLD} fontSize={13} fill="#fff">
          Lead won
        </SvgText>
      </G>
      <G>
        <Rect x={22} y={222} width={108} height={58} rx={16} fill="#fff" />
        <SvgText x={36} y={243} fontFamily={REG} fontSize={10} fill={MUTED}>
          Sales Tracker
        </SvgText>
        {[0, 1, 2, 3, 4].map(k => (
          <G key={k}>
            <Circle
              cx={42 + k * 18}
              cy={262}
              r={6}
              fill={k < 3 ? TEAL : '#E5E7EB'}
            />
            {k < 4 ? (
              <Rect
                x={48 + k * 18}
                y={261}
                width={6}
                height={2}
                fill={k < 2 ? TEAL : '#E5E7EB'}
              />
            ) : null}
          </G>
        ))}
      </G>
      <Circle cx={290} cy={196} r={6} fill={TEAL} />
      <Circle cx={40} cy={98} r={5} fill={ORANGE} />
      <Sparkle x={276} y={120} fill="#A7E3DB" />
    </Svg>
  );
}

const PASS_ROWS: [string, boolean, number][] = [
  ['Milestone 2', true, 56],
  ['Research', true, 44],
  ['Demo Day', false, 50],
];

/** Slide 3 — Earn recognition: Student Passport, shield, medal, reward. */
function EarnArt({ size }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 320 320">
      <Defs>
        <LinearGradient id="obE1" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7B70E0" />
          <Stop offset="1" stopColor="#4E47C9" />
        </LinearGradient>
        <LinearGradient id="obE2" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#34C77B" />
          <Stop offset="1" stopColor="#16A34A" />
        </LinearGradient>
        <LinearGradient id="obE3" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#F7B267" />
          <Stop offset="1" stopColor={ORANGE} />
        </LinearGradient>
      </Defs>
      <Circle cx={160} cy={166} r={124} fill="#FDF3EC" />
      <Circle
        cx={160}
        cy={166}
        r={124}
        fill="none"
        stroke="#F8D9C6"
        strokeDasharray="3 7"
      />
      <G transform="rotate(-6 160 170)">
        <Rect
          x={76}
          y={70}
          width={168}
          height={208}
          rx={22}
          fill="url(#obE1)"
        />
        <Circle cx={160} cy={122} r={30} fill="#fff" opacity={0.16} />
        <Circle cx={160} cy={122} r={22} fill="#fff" />
        <SvgText
          x={160}
          y={128}
          textAnchor="middle"
          fontFamily={BOLD}
          fontSize={16}
          fill="#6C61C9"
        >
          AS
        </SvgText>
        <SvgText
          x={160}
          y={174}
          textAnchor="middle"
          fontFamily={SEMI}
          fontSize={14}
          fill="#fff"
        >
          Student Passport
        </SvgText>
        {PASS_ROWS.map(([label, done, w], k) => (
          <G key={label} fill="#fff">
            <Rect
              x={98}
              y={192 + k * 22}
              width={124}
              height={16}
              rx={8}
              opacity={0.14}
            />
            <Circle
              cx={108}
              cy={200 + k * 22}
              r={4}
              opacity={done ? 1 : 0.35}
            />
            <Rect
              x={118}
              y={197 + k * 22}
              width={w}
              height={6}
              rx={3}
              opacity={done ? 0.85 : 0.35}
            />
          </G>
        ))}
      </G>
      <G>
        <Path
          d="M232 54l30 11v22c0 20-14 32-30 38-16-6-30-18-30-38V65z"
          fill="url(#obE2)"
        />
        <Path
          d="m220 88 9 9 16-17"
          stroke="#fff"
          strokeWidth={4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </G>
      <G>
        <Circle cx={70} cy={234} r={28} fill="url(#obE3)" />
        <Path
          d="M70 220l4 8.2 9 1.3-6.5 6.3 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6.3 9-1.3z"
          fill="#fff"
        />
        <Path
          d="M56 258l-6 18 10-4 6 8 4-16M84 258l6 18-10-4-6 8-4-16"
          fill="#F6C7AC"
        />
      </G>
      <G>
        <Rect x={204} y={224} width={96} height={42} rx={21} fill="#fff" />
        <Circle cx={224} cy={245} r={11} fill="#FFF5E1" />
        <Path
          transform="translate(216.5 237.5) scale(.62)"
          d="M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"
          stroke={ORANGE}
          strokeWidth={2.4}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <SvgText x={242} y={250} fontFamily={BOLD} fontSize={12} fill={INK}>
          Reward
        </SvgText>
      </G>
      <Circle cx={50} cy={118} r={5} fill="#6C61C9" />
      <Circle cx={288} cy={172} r={5} fill={ORANGE} />
      <Sparkle x={112} y={40} fill="#C9C3F3" />
    </Svg>
  );
}

export const ONBOARDING_ART = [BuildArt, RunArt, EarnArt] as const;
