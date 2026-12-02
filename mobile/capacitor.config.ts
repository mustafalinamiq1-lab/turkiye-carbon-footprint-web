import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.karbontr.pro',
  appName: 'KarbonTR PRO',
  webDir: '../backend/static',
  server: {
    url: 'https://karbontr-web.onrender.com',
    cleartext: false,
    allowNavigation: ['karbontr-web.onrender.com']
  },
  ios: {
    contentInset: 'automatic',
    backgroundColor: '#060b14',
    preferredContentMode: 'mobile'
  },
  android: {
    backgroundColor: '#060b14',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#060b14',
      showSpinner: false
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#060b14'
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_karbontr',
      iconColor: '#10b981'
    }
  }
};

export default config;
