import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Bookmark } from 'lucide-react-native';
import {
  apiErrorMessage,
  useToggleSaveMutation,
  type Opportunity,
} from '@services/api/earn';
import { toast } from '@ui';

/** Open an opportunity, and bookmark it (instant, with a toast). */
export function useOpportunityActions() {
  const navigation = useNavigation();
  const [toggle] = useToggleSaveMutation();

  const open = useCallback(
    (id: string) => navigation.navigate('Opportunity', { id }),
    [navigation],
  );

  const toggleSave = useCallback(
    async (o: Pick<Opportunity, 'id' | 'saved'>) => {
      try {
        const { saved } = await toggle(o.id).unwrap();
        toast.success(saved ? 'Saved for later' : 'Removed from saved', {
          icon: Bookmark,
        });
      } catch (e) {
        toast.error(apiErrorMessage(e));
      }
    },
    [toggle],
  );

  return { open, toggleSave };
}
