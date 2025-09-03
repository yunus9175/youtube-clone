declare global {
  interface Window {
    google?: any;
  }
}

const GIS_SRC = 'https://accounts.google.com/gsi/client';

export const loadGoogleIdentityScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.google && window.google.accounts && window.google.accounts.id) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = GIS_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google Identity Services'));
    document.head.appendChild(script);
  });
};

export const promptGoogleCredential = (clientId: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      reject(new Error('Google Identity Services not initialized'));
      return;
    }

    let settled = false;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: any) => {
        if (settled) return;
        settled = true;
        const credential = response?.credential;
        if (credential) resolve(credential);
        else reject(new Error('No Google credential received'));
      },
      auto_select: false,
      cancel_on_tap_outside: true,
    });

    // Trigger One Tap prompt
    window.google.accounts.id.prompt((notification: any) => {
      if (settled) return;
      const notDisplayed = notification?.isNotDisplayed();
      const skipped = notification?.isSkippedMoment();
      if (notDisplayed || skipped) {
        reject(new Error('Google sign-in was closed or not displayed'));
      }
    });
  });
};

// Fallback: render the Google button into a container and wait for user click
export const interactiveGoogleCredential = (clientId: string, containerId: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.accounts || !window.google.accounts.id) {
      reject(new Error('Google Identity Services not initialized'));
      return;
    }

    let settled = false;
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: (response: any) => {
        if (settled) return;
        settled = true;
        const credential = response?.credential;
        if (credential) resolve(credential);
        else reject(new Error('No Google credential received'));
      },
    });

    const el = document.getElementById(containerId);
    if (!el) {
      reject(new Error('Google button container not found'));
      return;
    }
    // Render a standard button the user can click
    window.google.accounts.id.renderButton(el, {
      theme: 'outline',
      size: 'large',
      width: 320,
      text: 'continue_with',
      shape: 'pill',
    });
  });
};

// Request an OAuth 2.0 access token for YouTube scopes using GIS Token Client
export interface YouTubeTokenResult {
  accessToken: string;
  expiresIn?: number;
  scope?: string;
}

export const requestYouTubeAccessToken = async (clientId: string, scopes: string[]): Promise<YouTubeTokenResult> => {
  await loadGoogleIdentityScript();
  return new Promise((resolve, reject) => {
    if (!window.google || !window.google.accounts || !window.google.accounts.oauth2) {
      reject(new Error('Google OAuth2 is not available'));
      return;
    }

    const tokenClient = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: scopes.join(' '),
      callback: (response: any) => {
        if (response?.access_token) {
          resolve({ accessToken: response.access_token, expiresIn: response.expires_in, scope: response.scope });
        } else {
          reject(new Error(response?.error_description || 'Failed to obtain YouTube access token'));
        }
      },
      error_callback: (err: any) => reject(new Error(err?.error || 'YouTube token request failed')),
    });

    tokenClient.requestAccessToken();
  });
};

export const storeYouTubeAccessToken = (token: string, expiresIn?: number) => {
  const now = Date.now();
  const expiresAt = expiresIn ? now + expiresIn * 1000 : now + 50 * 60 * 1000; // default ~50m
  localStorage.setItem('yt_access_token', token);
  localStorage.setItem('yt_access_token_expires_at', String(expiresAt));
};

export const getValidYouTubeAccessToken = (): string | null => {
  const token = localStorage.getItem('yt_access_token');
  const expRaw = localStorage.getItem('yt_access_token_expires_at');
  if (!token || !expRaw) return null;
  const expiresAt = Number(expRaw);
  if (Number.isNaN(expiresAt) || Date.now() >= expiresAt) {
    localStorage.removeItem('yt_access_token');
    localStorage.removeItem('yt_access_token_expires_at');
    return null;
  }
  return token;
};


