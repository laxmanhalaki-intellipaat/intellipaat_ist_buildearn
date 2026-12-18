import React, { useState } from 'react';
import {
  ArrowDown,
  Award,
  Blocks,
  BriefcaseBusiness,
  ChartColumn,
  CircleQuestionMark,
  Clock,
  Compass,
  ListChecks,
  Play,
  ShieldCheck,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useGetFaqQuery, type Track } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  Chip,
  IconTile,
  SectionHeader,
  Skeleton,
  Text,
  Touchable,
} from '@ui';

type Step = [icon: LucideIcon, title: string, text: string, time: string];

const STEPS: Record<Track, Step[]> = {
  BUILD: [
    [
      Compass,
      'Find a project',
      'Pick an open project that interests you.',
      '5 minutes',
    ],
    [
      Users,
      'Apply alone or with friends',
      'Choose solo or team. No coding test.',
      'About 3 minutes',
    ],
    [
      ListChecks,
      'Build it step by step',
      'Do tasks, submit milestones, get mentor feedback.',
      '6 to 12 weeks',
    ],
    [
      Award,
      'Get recognised',
      'Demo your work and earn a certificate and badge.',
      'Demo Day',
    ],
  ],
  RUN: [
    [
      Compass,
      'Pick a programme',
      'Choose a simulation, project or challenge.',
      '5 minutes',
    ],
    [
      Play,
      'Start or apply',
      'Simulations start now. Programmes need a short form.',
      '1 to 3 minutes',
    ],
    [
      ChartColumn,
      'Do the weekly tasks',
      'Work with real-style data and get mentor feedback.',
      '2 to 6 weeks',
    ],
    [
      ShieldCheck,
      'Get recognised',
      'Earn verified skills, a certificate and rewards.',
      'Final week',
    ],
  ],
};

type Props = { track: Track; onExplore: () => void };

/** "How BUILD / RUN works" in 4 steps (prototype mHow). */
export function HowItWorks({ track, onExplore }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const build = track === 'BUILD';
  const accent = build ? colors.build : colors.run;
  const tone = build ? 'build' : 'run';
  const steps = STEPS[track];
  return (
    <Card style={styles.card} testID={`how.${track}`}>
      <View style={styles.head}>
        <IconTile icon={build ? Blocks : BriefcaseBusiness} tone={tone} />
        <View style={styles.flex}>
          <Text variant="cardTitle">How {track} works</Text>
          <Text variant="caption" color="textSecondary">
            {build
              ? 'Create real products in a team, guided by a mentor.'
              : 'Learn how businesses work by doing the work.'}
          </Text>
        </View>
      </View>
      <View style={styles.steps}>
        {steps.map(([Icon, title, text, time], k) => (
          <View key={title}>
            <View style={styles.step}>
              <View>
                <IconTile icon={Icon} tone={tone} />
                <View style={[styles.num, { backgroundColor: accent }]}>
                  <Text variant="badge" color="onPrimary">
                    {k + 1}
                  </Text>
                </View>
              </View>
              <View style={styles.flex}>
                <Text variant="bodyStrong">{title}</Text>
                <Text variant="caption" color="textSecondary">
                  {text}
                </Text>
                <Chip label={time} icon={Clock} style={styles.time} />
              </View>
            </View>
            {k < steps.length - 1 ? (
              <View style={[styles.arrow, { borderColor: accent }]}>
                <ArrowDown size={14} color={accent} />
              </View>
            ) : null}
          </View>
        ))}
      </View>
      <Button
        label={build ? 'See open projects' : 'Explore RUN'}
        variant="primaryOutline"
        onPress={onExplore}
        style={styles.cta}
        testID={`how.${track}.explore`}
      />
    </Card>
  );
}

/** Questions for one track + the general ones; the first is open (prototype faqM). */
export function FaqSection({ track }: { track: Track }) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { data, isLoading } = useGetFaqQuery(track);
  const [open, setOpen] = useState(0);
  const accent = track === 'BUILD' ? colors.build : colors.run;
  return (
    <View style={styles.faq}>
      <SectionHeader title={`${track} FAQ`} />
      {isLoading ? <Skeleton height={60} radius={16} /> : null}
      {(data ?? []).map((q, k) => {
        const expanded = open === k;
        return (
          <Touchable
            key={q.question}
            onPress={() => setOpen(expanded ? -1 : k)}
            style={styles.q}
            accessibilityState={{ expanded }}
            testID={`faq.${k}`}
          >
            <View style={styles.qRow}>
              <CircleQuestionMark size={16} color={accent} />
              <Text variant="bodyStrong" style={styles.flex}>
                {q.question}
              </Text>
            </View>
            {expanded ? (
              <Text
                variant="bodyRelaxed"
                color="textSecondary"
                style={styles.answer}
              >
                {q.answer}
              </Text>
            ) : null}
          </Touchable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles(t => ({
  card: { padding: 18, paddingHorizontal: 18 },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  flex: { flex: 1 },
  steps: {
    marginTop: t.space.lg,
    paddingTop: t.space.lg,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  step: {
    flexDirection: 'row',
    gap: t.space.md,
    padding: t.space.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.background,
    alignItems: 'flex-start',
  },
  num: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: t.colors.surface,
  },
  time: { marginTop: t.space.sm },
  arrow: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    backgroundColor: t.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 6,
  },
  cta: { marginTop: t.space.lg },
  faq: { gap: t.space.md },
  q: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radii.lg,
    paddingVertical: 14,
    paddingHorizontal: t.space.lg,
    ...t.shadows.card,
  },
  qRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  answer: { marginTop: t.space.sm, marginLeft: 26 },
}));
