import type { CapacitorConfig } from '@capacitor/cli';

// iOS (ve ileride Android) paketi. Oyun dist/ klasöründen uygulamanın içine kopyalanır:
// npm run build && npx cap sync ios
const config: CapacitorConfig = {
  appId: 'co.salvastudio.tersyercekimi',
  appName: 'Ters Yerçekimi',
  webDir: 'dist',
  backgroundColor: '#022135',
  ios: {
    contentInset: 'never',
    scrollEnabled: false,
    backgroundColor: '#022135',
  },
};

export default config;
