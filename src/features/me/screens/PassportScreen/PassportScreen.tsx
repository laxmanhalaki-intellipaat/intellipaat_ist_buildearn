import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Award,
  Bug,
  ChartColumn,
  Check,
  Clock,
  Download,
  Handshake,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react-native';
import { Share, View } from 'react-native';
import { TrackTag } from '@features/programmes';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetPassportQuery,
  type Achievement,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  FilterChips,
  Gradient,
  HeaderBar,
  IconButton,
  IconTile,
  LoadState,
  Note,
  Screen,
  Text,
  toast,
} from '@ui';
import { SkillRows } from '../../components/SkillRows';

type Tab = 'ach' | 'cert' | 'skills' | 'pend';

const ACH_ICON: Record<Achievement['icon'], LucideIcon> = {
  research: Search,
  check: Check,
  chart: ChartColumn,
  bug: Bug,
  award: Award,
  sales: Handshake,
};

/** Me → My Passport: verified work only (prototype `passport`). */
export function PassportScreen() {
  const styles = useStyles();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation();
  const q = useGetPassportQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [tab, setTab] = useState<Tab>('ach');
  const p = q.data;
  const scored = p?.skills.filter(s => s.score != null) ?? [];

  const share = () => {
    if (!p) return;
    Share.share({
      message: `My IST Student Passport: ${p.shareUrl}`,
      url: p.shareUrl,
    }).catch(() => undefined);
  };
  const download = () =>
    toast.success('Passport PDF downloaded', { icon: Download });

  return (
    <Screen
      header={
        <HeaderBar
          title="My Passport"
          onBack={navigation.goBack}
          right={
            <IconButton
              icon={Send}
              size={36}
              accessibilityLabel="Share"
              onPress={share}
            />
          }
        />
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="passport.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[200, 40, 300]}
      >
        {p ? (
          <>
            <Gradient colors={gradients.passport} style={styles.card}>
              <View style={styles.row}>
                <Text
                  variant="overline"
                  color="onMediaSoft"
                  style={styles.flex}
                >
                  IST STUDENT PASSPORT
                </Text>
                <ShieldCheck size={18} color={colors.onMedia} />
              </View>
              <View style={[styles.row, styles.who]}>
                <View style={styles.initials}>
                  <Text variant="bodyStrong" color="secondary">
                    {p.initials}
                  </Text>
                </View>
                <View>
                  <Text variant="title" color="onMedia">
                    {p.name}
                  </Text>
                  <Text variant="caption" color="onMediaSoft">
                    {p.programme}
                  </Text>
                </View>
              </View>
              <View style={styles.counts}>
                {[
                  [p.achievements.length, 'Achievements'],
                  [p.certificates.length, 'Certificates'],
                  [scored.length, 'Skills'],
                ].map(([n, k]) => (
                  <View key={k} style={styles.count}>
                    <Text variant="title" color="onMedia" align="center">
                      {n}
                    </Text>
                    <Text variant="caption" color="onMediaSoft" align="center">
                      {k}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={[styles.row, styles.synced]}>
                <RefreshCw size={13} color={colors.onMediaSoft} />
                <Text variant="caption" color="onMediaSoft">
                  Synced {p.syncedAt}
                </Text>
              </View>
            </Gradient>

            <View style={styles.actions}>
              <Button
                label="Download PDF"
                icon={Download}
                variant="outline"
                size="sm"
                onPress={download}
                style={styles.flex}
              />
              <Button
                label="Share"
                icon={Send}
                size="sm"
                onPress={share}
                style={styles.flex}
                testID="passport.share"
              />
            </View>

            <FilterChips<Tab>
              tone="primary"
              chips={[
                { key: 'ach', label: `Achievements ${p.achievements.length}` },
                { key: 'cert', label: `Certificates ${p.certificates.length}` },
                { key: 'skills', label: `Skills ${scored.length}` },
                { key: 'pend', label: `Pending ${p.pending.length}` },
              ]}
              active={tab}
              onChange={setTab}
              testID="passport.tabs"
            />

            {tab === 'ach'
              ? p.achievements.map(a => {
                  const Icon = ACH_ICON[a.icon];
                  return (
                    <Card key={a.id} style={styles.ach} testID={`ach.${a.id}`}>
                      <View
                        style={[styles.achIcon, { backgroundColor: a.color }]}
                      >
                        <Icon size={20} color={colors.onMedia} />
                      </View>
                      <View style={styles.flex}>
                        <View style={styles.tags}>
                          <TrackTag track={a.track} />
                          <Chip label="Verified" tone="success" icon={Check} />
                        </View>
                        <Text variant="cardTitle">{a.title}</Text>
                        <Text variant="caption" color="textSecondary">
                          {a.source}
                        </Text>
                        <Text
                          variant="caption"
                          color="textSecondary"
                          style={styles.by}
                        >
                          By {a.verifiedBy} · {a.date}
                        </Text>
                      </View>
                    </Card>
                  );
                })
              : null}

            {tab === 'cert' ? (
              <Card style={styles.list}>
                {p.certificates.map((c, i) => (
                  <View
                    key={c.id}
                    style={[
                      styles.lrow,
                      i < p.certificates.length - 1 && styles.divider,
                    ]}
                  >
                    <IconTile icon={Award} tone="primary" size={36} />
                    <View style={styles.flex}>
                      <Text variant="bodyStrong">{c.title}</Text>
                      <Text variant="caption" color="textSecondary">
                        {c.subtitle}
                      </Text>
                    </View>
                    <IconButton
                      icon={Download}
                      size={36}
                      accessibilityLabel={`Download ${c.title}`}
                      onPress={() =>
                        toast.success('Certificate downloaded', {
                          icon: Download,
                        })
                      }
                    />
                  </View>
                ))}
              </Card>
            ) : null}

            {tab === 'skills' ? (
              scored.length ? (
                <SkillRows skills={scored} />
              ) : (
                <EmptyState title="No verified skills yet" />
              )
            ) : null}

            {tab === 'pend' ? (
              <>
                {p.pending.length ? (
                  <Card style={styles.list}>
                    {p.pending.map((c, i) => (
                      <View
                        key={c.id}
                        style={[
                          styles.lrow,
                          i < p.pending.length - 1 && styles.divider,
                        ]}
                      >
                        <IconTile icon={Clock} tone="secondary" size={36} />
                        <View style={styles.flex}>
                          <Text variant="bodyStrong">{c.title}</Text>
                          <Text variant="caption" color="textSecondary">
                            {c.subtitle}
                          </Text>
                        </View>
                        <Chip label="Pending" tone="secondary" />
                      </View>
                    ))}
                  </Card>
                ) : (
                  <EmptyState title="Nothing waiting for review" />
                )}
                <Text variant="caption" color="textSecondary">
                  These are added once your mentor verifies them.
                </Text>
              </>
            ) : null}

            <Note>
              Only work your mentor has verified appears here. It syncs to your
              IST Student Passport.
            </Note>
          </>
        ) : null}
      </LoadState>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  flex: { flex: 1 },
  card: { borderRadius: 20, padding: 20, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  who: { marginTop: t.space.lg, gap: t.space.md },
  initials: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: t.colors.onMediaSolid,
    alignItems: 'center',
    justifyContent: 'center',
  },
  counts: { flexDirection: 'row', gap: t.space.sm, marginTop: t.space.lg },
  count: {
    flex: 1,
    backgroundColor: t.colors.onMediaMuted,
    borderRadius: t.radii.md,
    padding: t.space.sm,
  },
  synced: { marginTop: t.space.md },
  actions: { flexDirection: 'row', gap: t.space.sm },
  ach: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space.md },
  achIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tags: { flexDirection: 'row', gap: 6, marginBottom: 4 },
  by: { marginTop: 6 },
  list: { paddingVertical: t.space.xs },
  lrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
}));
