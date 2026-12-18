import React, { useRef } from 'react';
import { CircleAlert, Info } from 'lucide-react-native';
import { Controller } from 'react-hook-form';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type TextInputInstance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DEMO_LOGIN } from '@config/constants';
import { featureFlags } from '@config/featureFlags';
import { makeStyles, useTheme } from '@theme';
import {
  AppLogo,
  Button,
  Card,
  PasswordField,
  Text,
  TextField,
  Touchable,
} from '@ui';
import { useLogin } from '../../hooks/useLogin';

/** Sign in with the IST email and password (one card, centred). */
export function SignInScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { form, submit, submitting } = useLogin();
  const { errors } = form.formState;
  const passwordRef = useRef<TextInputInstance>(null);

  const useDemo = () => {
    form.setValue('email', DEMO_LOGIN.email);
    form.setValue('password', DEMO_LOGIN.password);
    form.clearErrors();
  };

  return (
    <SafeAreaView
      style={styles.safe}
      edges={['top', 'bottom']}
      testID="signin.screen"
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card style={styles.card}>
            <AppLogo style={styles.logo} />
            <View style={styles.heading}>
              <Text variant="display" accessibilityRole="header">
                Sign in to Build &amp; Earn
              </Text>
              <Text variant="bodyLarge" color="textSecondary">
                Use your IST student email and password.
              </Text>
            </View>

            <Controller
              control={form.control}
              name="email"
              render={({ field }) => (
                <TextField
                  label="IST email"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="name@ist.edu.in"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="email"
                  textContentType="username"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  editable={!submitting}
                  error={errors.email?.message}
                  testID="signin.email"
                />
              )}
            />
            <Controller
              control={form.control}
              name="password"
              render={({ field }) => (
                <PasswordField
                  ref={passwordRef}
                  label="Password"
                  eyeColor="textPrimary"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="Your password"
                  autoComplete="current-password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={() => submit()}
                  editable={!submitting}
                  error={errors.password?.message}
                  testID="signin.password"
                />
              )}
            />

            {errors.root?.message ? (
              <View
                style={styles.rootError}
                accessibilityRole="alert"
                testID="signin.error"
              >
                <CircleAlert size={18} color={colors.danger} />
                <Text
                  variant="bodyLarge"
                  color="dangerText"
                  style={styles.flex}
                >
                  {errors.root.message}
                </Text>
              </View>
            ) : null}

            <Button
              label="Sign in"
              onPress={submit}
              loading={submitting}
              style={styles.submit}
              testID="signin.submit"
            />

            {featureFlags.mockApi ? (
              <Touchable
                onPress={useDemo}
                style={styles.demo}
                accessibilityLabel="Fill in the demo account"
                testID="signin.demo"
              >
                <Info size={18} color={colors.secondary} />
                <View style={styles.flex}>
                  <Text variant="label" color="secondary">
                    Demo mode · tap to use the sample student
                  </Text>
                  <Text variant="caption" color="textSecondary">
                    {DEMO_LOGIN.email} · {DEMO_LOGIN.password}
                  </Text>
                </View>
              </Touchable>
            ) : null}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles(t => ({
  safe: { flex: 1, backgroundColor: t.colors.background },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: t.layout.screenPaddingX,
    paddingVertical: t.space.lg,
  },
  card: { gap: t.space.lg, width: '100%', maxWidth: 400, alignSelf: 'center' },
  logo: { width: 160, height: 42, marginBottom: 2 },
  heading: { gap: t.space.sm },
  submit: { height: 48, borderRadius: t.radii.md },
  rootError: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space.sm,
    padding: t.space.md,
    borderRadius: t.radii.md,
    backgroundColor: t.colors.dangerSoft,
  },
  demo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    padding: t.space.md,
    borderRadius: t.radii.md,
    backgroundColor: t.colors.secondarySoft,
    borderWidth: 1,
    borderColor: t.colors.secondaryBorder,
  },
}));
