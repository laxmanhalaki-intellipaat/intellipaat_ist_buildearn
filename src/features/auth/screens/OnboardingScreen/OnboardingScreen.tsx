import React, { useRef, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import {
  FlatList,
  View,
  useWindowDimensions,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { onboardingFinished } from '@features/preferences';
import { useAppDispatch } from '@store/hooks';
import { makeStyles } from '@theme';
import { Button, FadeIn, PagingDots, Text, Touchable } from '@ui';
import { ONBOARDING_ART } from '../../components/OnboardingArt';

type Slide = { key: string; title: string; text: string };

export const SLIDES: Slide[] = [
  {
    key: 'build',
    title: 'Build real products',
    text: 'Join IST project teams and build apps, AI tools and designs with a mentor from the product team.',
  },
  {
    key: 'run',
    title: 'Learn business by doing it',
    text: 'Run simulations, research real problems and practise sales. No experience needed.',
  },
  {
    key: 'earn',
    title: 'Earn recognition',
    text: 'Get mentor feedback, verified achievements on your Student Passport and approved rewards.',
  },
];

/** Mirrors RootStackParamList['WelcomeTour'] (features don't import from app/). */
type OnboardingRoute = RouteProp<
  { WelcomeTour: { replay?: boolean } | undefined },
  'WelcomeTour'
>;

/**
 * Welcome tour (prototype `onb`): three slides, then Sign in. Skip ends it at
 * any point. Replayed from Me, it ends by going back there.
 */
export function OnboardingScreen() {
  const styles = useStyles();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const list = useRef<FlatList<Slide>>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;
  const replay = useRoute<OnboardingRoute>().params?.replay;
  const artSize = Math.min(width - 64, height * 0.4, 320);

  const finish = () => {
    if (replay) return navigation.goBack();
    dispatch(onboardingFinished());
    navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] });
  };

  const next = () => {
    if (last) return finish();
    const to = index + 1;
    list.current?.scrollToIndex({ index: to, animated: true });
    setIndex(to);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top', 'bottom']}
      testID="onboarding.screen"
    >
      <View style={styles.top}>
        {last ? null : (
          <Touchable
            onPress={finish}
            accessibilityRole="button"
            style={styles.skip}
            testID="onboarding.skip"
          >
            <Text variant="button" color="textSecondary">
              Skip
            </Text>
          </Touchable>
        )}
      </View>

      <FlatList
        ref={list}
        data={SLIDES}
        keyExtractor={s => s.key}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, i) => ({
          length: width,
          offset: width * i,
          index: i,
        })}
        renderItem={({ item, index: i }) => {
          const Art = ONBOARDING_ART[i];
          return (
            <View
              style={[styles.slide, { width }]}
              testID={`onboarding.slide.${i}`}
            >
              <FadeIn style={styles.art}>
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <Art size={artSize} />
                </View>
              </FadeIn>
              <Text variant="display" align="center" accessibilityRole="header">
                {item.title}
              </Text>
              <Text
                variant="bodyLargeRelaxed"
                color="textSecondary"
                align="center"
                style={styles.text}
              >
                {item.text}
              </Text>
            </View>
          );
        }}
      />

      <View style={styles.bottom}>
        <PagingDots
          count={SLIDES.length}
          index={index}
          testID="onboarding.dots"
        />
        <Button
          label={last ? (replay ? 'Done' : 'Get started') : 'Next'}
          onPress={next}
          style={styles.button}
          testID="onboarding.next"
        />
      </View>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(t => ({
  safe: { flex: 1, backgroundColor: t.colors.background },
  top: {
    height: 48,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: t.layout.screenPaddingX,
  },
  skip: { justifyContent: 'center', paddingHorizontal: t.space.sm },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: t.space.xl,
    gap: t.space.md,
  },
  art: { marginBottom: t.space.lg },
  text: { maxWidth: 340 },
  bottom: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    gap: t.space.xl,
    paddingHorizontal: t.layout.screenPaddingX,
    paddingBottom: t.space.lg,
  },
  button: { height: 50, borderRadius: t.radii.md },
}));
