import { zodResolver } from '@hookform/resolvers/zod';
import { WifiOff } from 'lucide-react-native';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useAppDispatch } from '@store/hooks';
import { toast } from '@ui';
import { login } from '../store/auth.thunks';

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Enter your IST email')
    .email('Enter a valid email, like name@ist.edu.in'),
  password: z.string().min(1, 'Enter your password'),
});

export type LoginForm = z.infer<typeof loginSchema>;

/**
 * Sign-in form: validation + submit. On success RootNavigator swaps to the app;
 * wrong credentials show inline, connection problems a toast with Retry.
 */
export function useLogin(defaults?: Partial<LoginForm>) {
  const dispatch = useAppDispatch();
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', ...defaults },
    mode: 'onSubmit',
  });

  const submit = form.handleSubmit(async values => {
    toast.hide();
    const result = await dispatch(login(values));
    if (!login.rejected.match(result)) return;
    const message = result.payload ?? "Couldn't sign you in. Please try again.";
    if ((result.meta.reason ?? 'connection') === 'connection') {
      toast.error(message, {
        icon: WifiOff,
        placement: 'bottom',
        action: { label: 'Retry', onPress: () => submit() },
      });
    } else {
      form.setError('root', { message });
    }
  });

  return { form, submit, submitting: form.formState.isSubmitting };
}
