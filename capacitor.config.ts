import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jyotishsutra.app',
  appName: 'JyotishSutra',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#FAF5EB',
    allowMixedContent: false,
  },
};

export default config;
