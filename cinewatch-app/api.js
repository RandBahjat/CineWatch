// API handling for CineWatch - SUPABASE EDITION
const SUPABASE_URL = 'https://oscsoignmxakmssxzgsj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Bl5PcXWRXpaZUWxqZweAbA_vkdMvZpd';
const CW_OWNER_EMAIL_HASH = 'fd3390df0cdbb84d251ad018d7ac943f258b98dab165fae48690ea3dd99e6b13';

function cwSha256Hex(str) {
  let bytes;
  if (typeof TextEncoder !== 'undefined') {
    bytes = Array.from(new TextEncoder().encode(str));
  } else {
    const utf8 = unescape(encodeURIComponent(str));
    bytes = new Array(utf8.length);
    for (let i = 0; i < utf8.length; i++) bytes[i] = utf8.charCodeAt(i);
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while ((bytes.length % 64) !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 0xff, (hi >>> 16) & 0xff, (hi >>> 8) & 0xff, hi & 0xff);
  bytes.push((lo >>> 24) & 0xff, (lo >>> 16) & 0xff, (lo >>> 8) & 0xff, lo & 0xff);

  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const r = (v, n) => (v >>> n) | (v << (32 - n));
  const w = new Array(64);

  for (let i = 0; i < bytes.length; i += 64) {
    for (let t = 0; t < 16; t++) {
      const j = i + t * 4;
      w[t] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
    }
    for (let t = 16; t < 64; t++) {
      const s0 = r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let t = 0; t < 64; t++) {
      const S1 = r(e, 6) ^ r(e, 11) ^ r(e, 25);
      const ch = (e & f) ^ ((~e) & g);
      const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
      const S0 = r(a, 2) ^ r(a, 13) ^ r(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0;
    h4 = (h4 + e) | 0; h5 = (h5 + f) | 0; h6 = (h6 + g) | 0; h7 = (h7 + h) | 0;
  }
  return [h0, h1, h2, h3, h4, h5, h6, h7].map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}

function cwIsOwnerEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  return cwSha256Hex(normalized) === CW_OWNER_EMAIL_HASH;
}

// Initialize Supabase Client
let supabaseClient = null;
function getSupabaseClient() {
  if (supabaseClient) return supabaseClient;
  try {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          detectSessionInUrl: true,
          persistSession: true,
          autoRefreshToken: true,
          experimental: {
            passkey: true
          }
        }
      });
    }
  } catch (e) {
    console.warn('Could not initialize Supabase client:', e);
  }
  return supabaseClient;
}
getSupabaseClient();

async function ensureOAuthProfile(client, authUser) {
  const { data: existingProfile, error: profErr } = await client
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .maybeSingle();

  if (existingProfile) {
    const meta = authUser.user_metadata || {};
    const oauthPhoto = meta.avatar_url || meta.picture || '';
    if ((!existingProfile.avatar || existingProfile.avatar === '🎬') && oauthPhoto) {
      try {
        await client.from('profiles').update({ avatar: oauthPhoto }).eq('id', authUser.id);
        existingProfile.avatar = oauthPhoto;
      } catch (e) {}
    }
    return existingProfile;
  }

  // First-time OAuth sign-in: auto-create profile row
  const meta = authUser.user_metadata || {};
  const emailPrefix = authUser.email ? authUser.email.split('@')[0] : 'user';
  const displayName = (meta.full_name || meta.name || meta.user_name || meta.preferred_username || emailPrefix || 'CineWatch User').trim();
  const rawBase = (meta.user_name || meta.preferred_username || displayName || emailPrefix)
    .replace(/[^a-zA-Z0-9_]/g, '')
    .toLowerCase();
  const baseUsername = (rawBase && rawBase.length >= 2) ? rawBase.slice(0, 24) : ('user' + authUser.id.slice(0, 6));
  const oauthAvatar = meta.avatar_url || meta.picture || '🎬';

  const insertPayload = {
    id: authUser.id,
    name: displayName,
    username: baseUsername,
    avatar: oauthAvatar,
    favorites: [],
    continue_watching: {}
  };

  let { data: created, error: createErr } = await client
    .from('profiles')
    .upsert(insertPayload, { onConflict: 'id' })
    .select('*')
    .maybeSingle();

  if (createErr || !created) {
    const uniqueUsername = `${baseUsername.slice(0, 18)}_${authUser.id.slice(0, 5)}`;
    const retry = await client
      .from('profiles')
      .upsert({ ...insertPayload, username: uniqueUsername }, { onConflict: 'id' })
      .select('*')
      .maybeSingle();
    created = retry.data;
  }

  if (created) return created;

  return {
    id: authUser.id,
    name: displayName,
    username: baseUsername,
    avatar: oauthAvatar,
    created_at: authUser.created_at || new Date().toISOString(),
    favorites: [],
    continue_watching: {},
    is_vip: false,
    vip_tier: 'Free'
  };
}

window.CW_API = {
  supabase: supabaseClient,
  isOwnerEmail: cwIsOwnerEmail,

  async signUp(name, email, password, turnstileToken) {
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Authentication service is unavailable.");

      const cleanName = String(name || "").trim();
      const cleanUsername = cleanName.replace(/\s+/g, "").toLowerCase();

      const { data: authData, error: authErr } = await client.auth.signUp({
        email,
        password,
        options: {
          data: { name: cleanName, username: cleanUsername }
        }
      });
      if (authErr) throw authErr;

      if (authData?.user && Array.isArray(authData.user.identities) && authData.user.identities.length === 0) {
        return {
          user: null,
          needsConfirmation: false,
          error: "An account with this email already exists. Please sign in or check your email to confirm."
        };
      }

      // When email confirmation is enabled, session is null and the Postgres
      // on_auth_user_created trigger already created the profiles row securely.
      if (!authData?.session) {
        return { user: null, needsConfirmation: true, error: null };
      }

      // Active session available immediately: ensure profile row exists cleanly
      if (authData.user) {
        await ensureOAuthProfile(client, authData.user);
      }

      const user = await this.getCurrentUser();
      const cloudData = { favorites: user?.favorites || [], continueWatching: user?.continueWatching || {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData } }));

      return { user, needsConfirmation: false, error: null };
    } catch (error) {
      return { user: null, needsConfirmation: false, error: error.message };
    }
  },

  async signIn(username, password, turnstileToken) {
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Authentication service is unavailable.");
      let email = username;
      if (!username.includes('@')) {
        const { data, error } = await client.from('profiles').select('id').eq('username', username.toLowerCase()).single();
        if (error || !data) throw new Error("User not found.");
        throw new Error("Please log in using your Email Address instead of your username.");
      }

      const { data: authData, error: authErr } = await client.auth.signInWithPassword({
        email,
        password
      });
      if (authErr) {
        if (authErr.message === "Invalid login credentials") {
          throw new Error("Incorrect password or account not found.");
        }
        throw authErr;
      }

      // Check if this account requires 2FA (TOTP) verification before unlocking session
      const mfaStatus = await this.getMfaStatus();
      if (mfaStatus.requiresMfa && mfaStatus.primaryFactorId) {
        return {
          user: null,
          mfaRequired: true,
          factorId: mfaStatus.primaryFactorId,
          error: null
        };
      }

      const user = await this.getCurrentUser();
      const cloudData = { favorites: user?.favorites || [], continueWatching: user?.continueWatching || {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData } }));

      return { user, mfaRequired: false, error: null };
    } catch (error) {
      return { user: null, mfaRequired: false, error: error.message };
    }
  },

  async signOutAllDevices() {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth) {
        return { error: 'Authentication service is not ready.' };
      }
      const { error } = await client.auth.signOut({ scope: 'global' });
      if (error) return { error: error.message || 'Could not sign out all devices.' };

      try {
        localStorage.removeItem('cinewatch_user');
        localStorage.removeItem('cinewatch_favorites');
        localStorage.removeItem('cinewatch_continue');
        localStorage.removeItem('cinewatch_history');
        localStorage.removeItem('cw_is_vip');
        sessionStorage.removeItem('cinewatch_user');
        sessionStorage.removeItem('cw_is_vip');
      } catch (e) {}

      window.dispatchEvent(new CustomEvent('cw:authChanged', {
        detail: { user: null, cloudData: null, event: 'SIGNED_OUT' }
      }));
      return { error: null };
    } catch (e) {
      return { error: (e && e.message) ? e.message : 'Could not sign out all devices.' };
    }
  },

  // ── Passkeys (WebAuthn: Face ID / Touch ID / Windows Hello) ──
  isPasskeySupported() {
    const client = getSupabaseClient();
    return Boolean(
      typeof window !== 'undefined' &&
      window.PublicKeyCredential &&
      navigator.credentials &&
      client &&
      client.auth &&
      typeof client.auth.signInWithPasskey === 'function'
    );
  },

  _formatPasskeyError(err, mode = 'signin') {
    const raw = (err && (err.message || err.error_description))
      ? String(err.message || err.error_description)
      : String(err || '');
    const low = raw.toLowerCase();
    const isReg = mode === 'register';

    if (low.includes('rp id') || low.includes('invalid for this domain') || low.includes('securityerror') || low.includes('origin')) {
      return isReg
        ? 'Passkeys can only be created on cinewatch.watch. Open the live site to add a passkey.'
        : 'Passkeys only work on cinewatch.watch (not on localhost or preview links). Sign in with your email and password here.';
    }
    if (low.includes('not enabled') || low.includes('disabled')) {
      return 'Passkey sign-in is currently unavailable. Please sign in with your email and password.';
    }
    if (low.includes('invalidstate') || low.includes('already registered') || low.includes('already exists')) {
      return 'This device already has a passkey saved for your CineWatch account.';
    }
    if (low.includes('not found') || low.includes('no credentials') || low.includes('unknown credential') || low.includes('invalid credential')) {
      return 'No passkey is linked to an account yet. Sign in with your email and password first, then add a passkey in Profile → Account Security.';
    }
    if (low.includes('notallowed') || low.includes('not allowed') || low.includes('timed out') || low.includes('abort') || low.includes('cancel')) {
      return isReg
        ? 'Passkey setup was cancelled or timed out. Make sure Windows Hello, Face ID, or Touch ID is turned on and try again.'
        : 'No saved passkey was found on this device (or the prompt was closed). Sign in with your email and password first, then add a passkey in Profile → Account Security.';
    }
    if (low.includes('not supported') || low.includes('secure context') || low.includes('https')) {
      return 'Passkeys require a modern browser on HTTPS (cinewatch.watch). Please sign in with your email and password.';
    }
    return isReg
      ? 'Could not save passkey on this device. Make sure screen lock / Windows Hello is enabled and try again.'
      : 'Could not sign in with a passkey. Make sure you have created one in Profile → Account Security, or sign in with your email and password.';
  },

  async signInWithPasskey() {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || typeof client.auth.signInWithPasskey !== 'function') {
        return {
          user: null,
          error: this._formatPasskeyError('not supported', 'signin')
        };
      }
      const { data, error } = await client.auth.signInWithPasskey();
      if (error) {
        return { user: null, error: this._formatPasskeyError(error, 'signin') };
      }

      const user = await this.getCurrentUser();
      const cloudData = { favorites: user?.favorites || [], continueWatching: user?.continueWatching || {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData, event: 'SIGNED_IN' } }));
      return { user, error: null };
    } catch (e) {
      return { user: null, error: this._formatPasskeyError(e, 'signin') };
    }
  },

  async registerPasskey(friendlyName) {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || typeof client.auth.registerPasskey !== 'function') {
        return { data: null, error: this._formatPasskeyError('not supported', 'register') };
      }
      const opts = friendlyName ? { friendlyName } : undefined;
      const { data, error } = await client.auth.registerPasskey(opts);
      if (error) {
        return { data: null, error: this._formatPasskeyError(error, 'register') };
      }
      return { data, error: null };
    } catch (e) {
      return { data: null, error: this._formatPasskeyError(e, 'register') };
    }
  },

  async listPasskeys() {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.passkey || typeof client.auth.passkey.list !== 'function') {
        return { passkeys: [], supported: false, error: null };
      }
      const { data, error } = await client.auth.passkey.list();
      if (error) {
        const msg = error.message || String(error);
        const disabled = msg.toLowerCase().includes('not enabled') || msg.toLowerCase().includes('disabled') || msg.toLowerCase().includes('404');
        return { passkeys: [], supported: true, disabled, error: msg };
      }
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.passkeys) ? data.passkeys : (data && Array.isArray(data.credentials) ? data.credentials : []));
      return { passkeys: list, supported: true, disabled: false, error: null };
    } catch (e) {
      return { passkeys: [], supported: false, disabled: false, error: e.message };
    }
  },

  async deletePasskey(id) {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.passkey || typeof client.auth.passkey.delete !== 'function') {
        return { error: 'Passkey management is not available.' };
      }
      const res = await client.auth.passkey.delete(typeof id === 'object' ? id : { id });
      if (res && res.error) return { error: res.error.message || String(res.error) };
      return { error: null };
    } catch (e) {
      return { error: e && e.message ? e.message : String(e) };
    }
  },

  // ── Two-Factor Authentication (TOTP Authenticator App) ──
  async getMfaStatus() {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.mfa) {
        return { currentLevel: 'aal1', nextLevel: 'aal1', requiresMfa: false, verifiedFactors: [], unverifiedFactors: [], primaryFactorId: null };
      }
      const [aalRes, factorsRes] = await Promise.all([
        client.auth.mfa.getAuthenticatorAssuranceLevel(),
        client.auth.mfa.listFactors()
      ]);
      const currentLevel = aalRes?.data?.currentLevel || 'aal1';
      const nextLevel = aalRes?.data?.nextLevel || 'aal1';
      const allTotp = factorsRes?.data?.totp || [];
      const allFactors = factorsRes?.data?.all || allTotp;
      const verifiedFactors = allTotp.filter((f) => f.status === 'verified');
      const unverifiedFactors = allFactors.filter((f) => f.factor_type === 'totp' && f.status !== 'verified');
      const requiresMfa = nextLevel === 'aal2' && currentLevel !== 'aal2' && verifiedFactors.length > 0;
      return {
        currentLevel,
        nextLevel,
        requiresMfa,
        verifiedFactors,
        unverifiedFactors,
        primaryFactorId: verifiedFactors[0]?.id || null
      };
    } catch (e) {
      return { currentLevel: 'aal1', nextLevel: 'aal1', requiresMfa: false, verifiedFactors: [], unverifiedFactors: [], primaryFactorId: null };
    }
  },

  async enrollTotp(friendlyName = 'CineWatch Authenticator') {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.mfa) {
        return { data: null, error: '2FA service is unavailable.' };
      }
      // Clean up any abandoned unverified TOTP factors so enrollment never collides
      const status = await this.getMfaStatus();
      for (const stale of status.unverifiedFactors) {
        try { await client.auth.mfa.unenroll({ factorId: stale.id }); } catch (e) {}
      }
      const { data, error } = await client.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: friendlyName || 'CineWatch Authenticator',
        issuer: 'CineWatch'
      });
      if (error) return { data: null, error: error.message || String(error) };
      return {
        data: {
          id: data.id,
          qrCode: data.totp?.qr_code || '',
          secret: data.totp?.secret || '',
          uri: data.totp?.uri || ''
        },
        error: null
      };
    } catch (e) {
      return { data: null, error: e && e.message ? e.message : String(e) };
    }
  },

  async verifyTotp(factorId, code) {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.mfa) {
        return { user: null, error: '2FA service is unavailable.' };
      }
      const cleanCode = String(code || '').replace(/\s+/g, '');
      if (!/^\d{6}$/.test(cleanCode)) {
        return { user: null, error: 'Enter the 6-digit code from your authenticator app.' };
      }
      let verifyErr = null;
      if (typeof client.auth.mfa.challengeAndVerify === 'function') {
        const res = await client.auth.mfa.challengeAndVerify({ factorId, code: cleanCode });
        verifyErr = res.error;
      } else {
        const ch = await client.auth.mfa.challenge({ factorId });
        if (ch.error) {
          verifyErr = ch.error;
        } else {
          const ver = await client.auth.mfa.verify({ factorId, challengeId: ch.data.id, code: cleanCode });
          verifyErr = ver.error;
        }
      }
      if (verifyErr) {
        return { user: null, error: verifyErr.message || 'Invalid verification code. Please try again.' };
      }
      const user = await this.getCurrentUser();
      const cloudData = { favorites: user?.favorites || [], continueWatching: user?.continueWatching || {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData, event: 'SIGNED_IN' } }));
      return { user, error: null };
    } catch (e) {
      return { user: null, error: e && e.message ? e.message : 'Verification failed.' };
    }
  },

  async unenrollMfaFactor(factorId) {
    try {
      const client = getSupabaseClient();
      if (!client || !client.auth || !client.auth.mfa) {
        return { error: '2FA service is unavailable.' };
      }
      const { error } = await client.auth.mfa.unenroll({ factorId });
      if (error) return { error: error.message || String(error) };
      return { error: null };
    } catch (e) {
      return { error: e && e.message ? e.message : String(e) };
    }
  },

  async signInWithOAuth(provider) {
    const providerLabels = { apple: 'Apple', facebook: 'Facebook', discord: 'Discord', github: 'GitHub', google: 'Google' };
    const label = providerLabels[provider] || (provider.charAt(0).toUpperCase() + provider.slice(1));
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Authentication service is unavailable.");

      // Verify provider is enabled in Supabase before redirecting browser to avoid raw 400 error screens
      try {
        const settingsRes = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
          headers: { apikey: SUPABASE_ANON_KEY }
        });
        if (settingsRes.ok) {
          const settings = await settingsRes.json();
          const ext = settings && settings.external ? settings.external : null;
          if (ext && ext[provider] === false) {
            return {
              data: null,
              error: `${label} sign-in is not enabled in Supabase yet. Enable ${label} under Authentication -> Sign In / Providers in your Supabase Dashboard.`
            };
          }
        }
      } catch (checkErr) {}

      const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const redirectTo = isHttp
        ? `${window.location.origin}${window.location.pathname || '/'}`
        : 'https://cinewatch.watch';

      const oauthOptions = { redirectTo };
      if (provider === 'facebook') {
        oauthOptions.scopes = 'email public_profile';
      } else if (provider === 'google') {
        oauthOptions.queryParams = { prompt: 'select_account' };
      }

      try { sessionStorage.setItem('cw_oauthPending', provider); } catch (e) {}

      const { data, error } = await client.auth.signInWithOAuth({
        provider: provider,
        options: oauthOptions
      });
      if (error) throw error;
      return { data, error: null };
    } catch (error) {
      try { sessionStorage.removeItem('cw_oauthPending'); } catch (e) {}
      const msg = error && error.message ? error.message : String(error || 'OAuth sign-in failed.');
      if (msg.toLowerCase().includes('provider is not enabled') || msg.toLowerCase().includes('unsupported provider')) {
        return {
          data: null,
          error: `${label} sign-in is not enabled in Supabase yet. Enable ${label} under Authentication -> Sign In / Providers in your Supabase Dashboard.`
        };
      }
      return { data: null, error: msg };
    }
  },

  async updateAvatar(dataUrl) {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: 'Not logged in' };
    return await supabaseClient.from('profiles').update({ avatar: dataUrl }).eq('id', user.id);
  },

  async updateProfile(data) {
    const { data: { user } } = await supabaseClient.auth.getUser();
    if (!user) return { error: 'Not logged in' };
    return await supabaseClient.from('profiles').update({ name: data.displayName }).eq('id', user.id);
  },

  async resetPassword(email) {
    const { error } = await supabaseClient.auth.resetPasswordForEmail(email);
    return { data: null, error: error ? error.message : null };
  },

  async confirmPasswordReset(token, newPassword) {
    throw new Error("Please click the link in your email to reset your password.");
  },

  async updateUserPassword(newPassword) {
    const { data, error } = await supabaseClient.auth.updateUser({ password: newPassword });
    return { success: !error, error: error ? error.message : null };
  },

  async signOut() {
    await supabaseClient.auth.signOut();
    window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user: null, cloudData: null } }));
  },

  async getCurrentUser() {
    try {
      const client = getSupabaseClient();
      if (!client) return null;
      const { data: { user }, error: authErr } = await client.auth.getUser();
      if (authErr || !user) return null;

      // Do not expose account session until required 2FA check passes
      const mfaStatus = await this.getMfaStatus();
      if (mfaStatus.requiresMfa) return null;

      const profile = await ensureOAuthProfile(client, user);
      if (!profile) return null;

      let isVip = profile.is_vip || profile.isVip || false;
      let vipTier = profile.vip_tier || profile.vipTier || 'Free';
      try {
        const { data: vipOrders } = await supabaseClient
          .from('vip_orders')
          .select('plan, status')
          .eq('username', profile.username)
          .eq('status', 'approved')
          .limit(1);
        if (vipOrders && vipOrders.length > 0) {
          isVip = true;
          vipTier = vipOrders[0].plan;
        }
      } catch (e) {}

      // Verified Site Owner 1-Year Ultimate Pass
      const isOwner = cwIsOwnerEmail(user.email);
      if (isOwner) {
        isVip = true;
        vipTier = 'Ultimate';
      }

      return {
        id: profile.id,
        name: profile.name,
        username: profile.username,
        email: user.email,
        avatar: profile.avatar,
        createdAt: profile.created_at,
        favorites: profile.favorites,
        continueWatching: profile.continue_watching,
        isVip: isVip,
        vipTier: vipTier,
        role: isOwner ? 'admin' : 'user',
        plan: isOwner ? "Ultimate (1 Year)" : (isVip ? vipTier : "Free"),
        planDuration: isOwner ? "1 Year" : (isVip ? "Active" : null),
        billingCycle: isOwner ? "yearly" : null,
        vipExpiresAt: isOwner ? "2027-10-21" : null
      };
    } catch (e) {
      console.error("Error in getCurrentUser:", e);
      return null;
    }
  },

  async syncData(favorites, continueWatching) {
    try {
      const { data: { user } } = await supabaseClient.auth.getUser();
      if (!user) return { error: 'Not logged in' };

      const { data: profile } = await supabaseClient.from('profiles').select('*').eq('id', user.id).single();
      if (!profile) return { success: false, error: 'Profile not found' };

      const { error } = await supabaseClient.from('profiles').update({
        favorites: favorites,
        continue_watching: continueWatching
      }).eq('id', user.id);

      return { data: null, error: error ? error.message : null };
    } catch (e) {
      return { data: null, error: e.message };
    }
  },

  async getComments(movieId) {
    try {
      const { data, error } = await supabaseClient
        .from('comments')
        .select('*')
        .eq('movie_id', String(movieId))
        .order('created_at', { ascending: false });

      if (error) throw error;
      return { data, error: null };
    } catch (e) {
      return { data: [], error: e.message };
    }
  },

  async postComment(movieId, content) {
    try {
      const user = await this.getCurrentUser();
      if (!user) return { success: false, error: 'Not logged in' };

      const { data, error } = await supabaseClient
        .from('comments')
        .insert({
          movie_id: String(movieId),
          user_id: user.id,
          username: user.username || user.name,
          avatar: user.avatar || '🎬',
          content: content
        });

      if (error) throw error;
      return { success: true, error: null };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async deleteComment(commentId) {
    try {
      const user = await this.getCurrentUser();
      if (!user) return { success: false, error: 'Not logged in' };

      const { data, error } = await supabaseClient
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id)
        .select();

      if (error) throw error;

      if (!data || data.length === 0) {
        return { success: false, error: 'Comment not found or could not be deleted (Check RLS policy).' };
      }

      return { success: true, error: null };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async getRatingsStats(movieId) {
    try {
      const { data, error } = await supabaseClient
        .from('ratings')
        .select('rating')
        .eq('movie_id', movieId);

      if (error) throw error;

      if (!data || data.length === 0) {
        return { average: 0, totalRatings: 0 };
      }

      const total = data.reduce((sum, item) => sum + Number(item.rating), 0);
      return {
        average: total / data.length,
        totalRatings: data.length
      };
    } catch (e) {
      console.warn("Failed to get ratings stats:", e);
      return { average: 0, totalRatings: 0 };
    }
  },

  async getUserRating(movieId) {
    try {
      const user = await this.getCurrentUser();
      if (!user) return null;

      const { data, error } = await supabaseClient
        .from('ratings')
        .select('rating')
        .eq('movie_id', movieId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data ? data.rating : null;
    } catch (e) {
      return null;
    }
  },

  async cancelVipSubscription() {
    try {
      const user = await this.getCurrentUser();
      if (!user) return { success: false, error: 'Not logged in' };

      const { error } = await supabaseClient
        .from('vip_orders')
        .update({ status: 'cancelled' })
        .eq('username', user.username)
        .eq('status', 'approved');

      if (error) throw error;
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async postRating(movieId, rating) {
    try {
      const user = await this.getCurrentUser();
      if (!user) return { success: false, error: 'Not logged in' };

      const { error } = await supabaseClient
        .from('ratings')
        .upsert({
          movie_id: movieId,
          user_id: user.id,
          rating: rating
        }, { onConflict: 'movie_id,user_id' });

      if (error) throw error;
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async getAllMediaViews() {
    try {
      const client = getSupabaseClient();
      if (!client) return {};
      const { data, error } = await client
        .from('media_views')
        .select('media_id, views');
      if (error || !Array.isArray(data)) return {};
      const map = {};
      for (const row of data) {
        if (row && row.media_id) {
          map[String(row.media_id)] = Number(row.views) || 0;
        }
      }
      return map;
    } catch (e) {
      return {};
    }
  },

  async getMediaViews(movieId) {
    try {
      const client = getSupabaseClient();
      if (!client || !movieId) return 0;
      const { data, error } = await client
        .from('media_views')
        .select('views')
        .eq('media_id', String(movieId))
        .maybeSingle();
      if (error || !data) return 0;
      return Number(data.views) || 0;
    } catch (e) {
      return 0;
    }
  },

  async recordMediaView(movieId) {
    try {
      const client = getSupabaseClient();
      const id = String(movieId || '').trim();
      if (!client || !id || id === '_episode_') return null;
      const { data, error } = await client.rpc('increment_media_view', {
        p_media_id: id
      });
      if (error) return null;
      return Number(data) || 1;
    } catch (e) {
      return null;
    }
  },

  async submitTitleRequest(payload = {}) {
    const client = getSupabaseClient();
    if (!client) throw new Error('Supabase client is not ready.');
    const { data: userData, error: userErr } = await client.auth.getUser();
    const authUser = userData?.user;
    if (userErr || !authUser) {
      throw new Error('Please sign in first to submit a title request.');
    }

    const cleanTitle = String(payload.title || '').trim();
    if (!cleanTitle) throw new Error('Please enter the title you want to request.');

    const allowedTypes = ['Movie', 'TV Series', 'Anime', '4K'];
    const mediaType = allowedTypes.includes(payload.mediaType) ? payload.mediaType : 'Movie';

    const row = {
      user_id: authUser.id,
      username: payload.username || authUser.user_metadata?.username || authUser.user_metadata?.name || null,
      user_email: authUser.email || payload.userEmail || null,
      title: cleanTitle.slice(0, 200),
      media_type: mediaType,
      release_year: payload.releaseYear ? String(payload.releaseYear).trim().slice(0, 20) : null,
      reference_link: payload.referenceLink ? String(payload.referenceLink).trim().slice(0, 500) : null,
      notes: payload.notes ? String(payload.notes).trim().slice(0, 1000) : null,
      vip_tier: payload.vipTier || 'Free',
      status: 'pending'
    };

    const { data, error } = await client
      .from('title_requests')
      .insert(row)
      .select('id, title, media_type, status, created_at')
      .single();

    if (error) throw new Error(error.message || 'Could not submit title request.');
    return data;
  },

  async getMyTitleRequests() {
    try {
      const client = getSupabaseClient();
      if (!client) return [];
      const { data: userData } = await client.auth.getUser();
      if (!userData?.user) return [];
      const { data, error } = await client
        .from('title_requests')
        .select('id, title, media_type, release_year, status, created_at')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false })
        .limit(8);
      if (error || !Array.isArray(data)) return [];
      return data;
    } catch (e) {
      return [];
    }
  }
};

function cleanOAuthCallbackUrl() {
  try {
    const url = new URL(window.location.href);
    let dirty = false;
    for (const key of ['code', 'state', 'error', 'error_code', 'error_description']) {
      if (url.searchParams.has(key)) {
        url.searchParams.delete(key);
        dirty = true;
      }
    }
    if (url.hash && (url.hash.includes('access_token=') || url.hash.includes('refresh_token=') || url.hash.includes('error='))) {
      url.hash = '';
      dirty = true;
    }
    if (dirty && window.history && typeof window.history.replaceState === 'function') {
      const clean = url.pathname + (url.searchParams.toString() ? `?${url.searchParams.toString()}` : '') + (url.hash || '');
      window.history.replaceState({}, document.title, clean || '/');
    }
  } catch (e) {}
}

let _lastAuthSignature = null;
let _authSyncPromise = null;

async function syncAuthStateToApp(reason = 'init') {
  if (_authSyncPromise) return _authSyncPromise;
  _authSyncPromise = (async () => {
    let user = null;
    let cloudData = null;
    try {
      const data = await window.CW_API.getCurrentUser();
      if (data) {
        user = {
          id: data.id,
          name: data.name,
          username: data.username,
          email: data.email,
          avatar: data.avatar,
          createdAt: data.createdAt,
          isVip: data.isVip,
          vipTier: data.vipTier,
          role: data.role || 'user',
          plan: data.plan,
          planDuration: data.planDuration,
          billingCycle: data.billingCycle,
          vipExpiresAt: data.vipExpiresAt
        };
        cloudData = { favorites: data.favorites, continueWatching: data.continueWatching };
      }
    } catch (e) {
      console.warn("Supabase Auth check failed", e);
    }

    const sig = user ? `${user.id}:${user.avatar || ''}:${user.name || ''}` : 'logged_out';
    if (sig !== _lastAuthSignature || reason === 'SIGNED_IN') {
      _lastAuthSignature = sig;
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData, event: reason } }));
    }
    if (user) cleanOAuthCallbackUrl();
  })().finally(() => {
    _authSyncPromise = null;
  });
  return _authSyncPromise;
}

// Initialize Auth State on load
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
    const oauthErr = searchParams.get('error_description') || hashParams.get('error_description') || searchParams.get('error') || hashParams.get('error');
    if (oauthErr) {
      try { sessionStorage.removeItem('cw_oauthPending'); } catch (e) {}
      cleanOAuthCallbackUrl();
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('cw:authError', { detail: { message: decodeURIComponent(oauthErr.replace(/\+/g, ' ')) } }));
      }, 300);
    }
  } catch (e) {}

  await syncAuthStateToApp('DOMContentLoaded');

  const client = getSupabaseClient();
  if (client && client.auth && typeof client.auth.onAuthStateChange === 'function') {
    client.auth.onAuthStateChange(async (event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        window.CW_PENDING_RECOVERY = true;
        window.dispatchEvent(new CustomEvent('cw:passwordRecovery'));
        return;
      }
      if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED') {
        await syncAuthStateToApp(event);
      } else if (event === 'SIGNED_OUT') {
        _lastAuthSignature = 'logged_out';
        window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user: null, cloudData: null, event } }));
      }
    });
  }
});
