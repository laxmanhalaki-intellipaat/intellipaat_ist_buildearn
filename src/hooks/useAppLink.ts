import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { AppLink } from '@services/api/earn';

/** Opens the screen an API link points to (notifications, "Coming up" rows). */
export function useAppLink() {
  const navigation = useNavigation();
  return useCallback(
    (link: AppLink) => {
      switch (link.screen) {
        case 'project':
          return navigation.navigate('Project', {
            projectId: link.projectId,
            section: link.section,
          });
        case 'simulation':
          return navigation.navigate('Simulation', { id: link.simulationId });
        case 'opportunity':
          return navigation.navigate('Opportunity', { id: link.opportunityId });
        case 'reviews':
          return navigation.navigate('Reviews');
        case 'rewards':
          return navigation.navigate('Rewards');
        case 'passport':
          return navigation.navigate('Passport');
        case 'applications':
          return navigation.navigate('Applications');
        case 'build':
          return navigation.navigate('Main', {
            screen: 'BuildTab',
            params: { tab: 'mine' },
          });
        case 'run':
          return navigation.navigate('Main', {
            screen: 'RunTab',
            params: { tab: link.tab ?? 'mine' },
          });
      }
    },
    [navigation],
  );
}
