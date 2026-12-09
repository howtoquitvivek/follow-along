import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.followalong.skincare',
  appName: 'Follow Along',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#F7F8F7',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#F7F8F7',
    },
  },
};

export default config;
