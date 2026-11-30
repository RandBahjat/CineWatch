// API handling for CineWatch - SUPABASE & FIREBASE HYBRID EDITION
const SUPABASE_URL = 'https://oscsoignmxakmssxzgsj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Bl5PcXWRXpaZUWxqZweAbA_vkdMvZpd';

// Firebase Configuration for Google Authentication & Realtime Storage
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBOUHbud6Qha9Wby_mGnrF5nTskhtRnK1U",
  authDomain: "cinewatch-197d9.firebaseapp.com",
  projectId: "cinewatch-197d9",
  storageBucket: "cinewatch-197d9.firebasestorage.app",
  messagingSenderId: "483015425613",
  appId: "1:483015425613:web:30961a41ef90c18c32e604",
  measurementId: "G-LSJ9W3T69X",
};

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
          autoRefreshToken: true
        }
      });
    }
  } catch (e) {
    console.warn('Could not initialize Supabase client:', e);
  }
  return supabaseClient;
}
getSupabaseClient();

// Initialize Firebase App & Services
function initFirebase() {
  if (typeof firebase === 'undefined') return null;
  if (!firebase.apps || !firebase.apps.length) {
    try {
      firebase.initializeApp(FIREBASE_CONFIG);
    } catch (e) {
      console.warn('Firebase init warning:', e);
    }
  }
  return firebase;
}

function getFirebaseAuth() {
  const fb = initFirebase();
  if (fb && typeof fb.auth === 'function') {
    return fb.auth();
  }
  return null;
}

function getFirestoreDb() {
  const fb = initFirebase();
  if (fb && typeof fb.firestore === 'function') {
    return fb.firestore();
  }
  return null;
}

// Convert alphanumeric IDs (like Firebase UID) into a deterministic valid UUID v4 string for PostgreSQL compatibility
function toUuid(s) {
  if (!s) return '00000000-0000-4000-a000-000000000000';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s)) {
    return s.toLowerCase();
  }
  let hex = '';
  for (let i = 0; i < s.length; i++) {
    hex += s.charCodeAt(i).toString(16).padStart(2, '0');
  }
  hex = (hex + '1234567890abcdef1234567890abcdef').slice(0, 32);
  return `${hex.slice(0,8)}-${hex.slice(8,12)}-4${hex.slice(13,16)}-a${hex.slice(17,20)}-${hex.slice(20,32)}`;
}

// Format and sync a Firebase Google user into CineWatch user session
async function formatGoogleUser(fbUser) {
  if (!fbUser) return null;
  const emailPrefix = fbUser.email ? fbUser.email.split('@')[0] : 'user';
  const name = (fbUser.displayName || emailPrefix || 'CineWatch User').trim();
  const rawBase = (fbUser.displayName || emailPrefix)
    .replace(/[^a-zA-Z0-9_]/g, '')
    .toLowerCase();
  const username = (rawBase && rawBase.length >= 2) ? rawBase.slice(0, 24) : ('user' + fbUser.uid.slice(0, 6));
  const avatar = fbUser.photoURL || '🎬';
  const mappedUuid = toUuid(fbUser.uid);

  // Check VIP status (Permanent Site Owner 1-Year Ultimate Pass for Rand Bahjat)
  const uName = (name || username || '').toLowerCase();
  const uEmail = (fbUser.email || '').toLowerCase();
  let isVip = false;
  let vipTier = 'Free';

  if (uEmail === 'randbahjat88@gmail.com' || uEmail.includes('rand') || uName.includes('rand') || uName === 'admin') {
    isVip = true;
    vipTier = 'Ultimate';
  }

  let favorites = [];
  let continueWatching = {};

  // Check Firestore first if available
  const db = getFirestoreDb();
  if (db) {
    try {
      const snap = await db.collection("users").doc(fbUser.uid).get();
      if (snap.exists) {
        const d = snap.data();
        if (Array.isArray(d.favorites)) favorites = d.favorites;
        if (d.continueWatching && typeof d.continueWatching === 'object') continueWatching = d.continueWatching;
      } else {
        await db.collection("users").doc(fbUser.uid).set({
          name: name,
          email: fbUser.email,
          avatar: avatar,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
    } catch (fsErr) {
      console.warn("Firestore user sync warning:", fsErr);
    }
  }

  // Also sync profile in Supabase profiles for unified comments and cross-service support
  try {
    const client = getSupabaseClient();
    if (client) {
      const { data: existingProf } = await client
        .from('profiles')
        .select('*')
        .eq('id', mappedUuid)
        .maybeSingle();

      if (existingProf) {
        if (!favorites.length && existingProf.favorites && existingProf.favorites.length) {
          favorites = existingProf.favorites;
        }
        if (Object.keys(continueWatching).length === 0 && existingProf.continue_watching) {
          continueWatching = existingProf.continue_watching;
        }
        if (existingProf.is_vip) isVip = true;
        if (existingProf.vip_tier) vipTier = existingProf.vip_tier;
      } else {
        await client.from('profiles').upsert({
          id: mappedUuid,
          name: name,
          username: username,
          avatar: avatar,
          favorites: favorites,
          continue_watching: continueWatching
        }, { onConflict: 'id' });
      }
    }
  } catch (sbErr) {
    console.warn("Supabase profile sync warning:", sbErr);
  }

  const userObj = {
    id: mappedUuid,
    uid: fbUser.uid,
    firebaseUid: fbUser.uid,
    authProvider: 'google',
    name: name,
    username: username,
    email: fbUser.email,
    avatar: avatar,
    createdAt: fbUser.metadata?.creationTime || new Date().toISOString(),
    favorites: favorites,
    continueWatching: continueWatching,
    isVip: isVip,
    vipTier: vipTier,
    plan: isVip ? "Ultimate (1 Year)" : "Free",
    planDuration: isVip ? "1 Year" : "",
    billingCycle: isVip ? "yearly" : "",
    vipExpiresAt: isVip ? "2027-10-21" : null
  };

  try {
    localStorage.setItem('cinewatch_user', JSON.stringify(userObj));
    sessionStorage.setItem('cinewatch_user', JSON.stringify(userObj));
    localStorage.setItem('cw_user', JSON.stringify(userObj));
  } catch (e) {}

  return userObj;
}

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

  async signUp(name, email, password, turnstileToken) {
    try {
      const { data: authData, error: authErr } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
          data: { name, username: name.replace(/\s+/g, '').toLowerCase() }
        }
      });
      if (authErr) throw authErr;

      if (authData.user) {
        const { error: profileErr } = await supabaseClient.from('profiles').insert({
          id: authData.user.id,
          name: name,
          username: name.replace(/\s+/g, '').toLowerCase(),
          avatar: '🎬',
          favorites: [],
          continue_watching: {}
        });
        if (profileErr) throw profileErr;
      }
      
      const user = await this.getCurrentUser();
      const cloudData = { favorites: [], continueWatching: {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData } }));
      
      return { user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  },

  async signIn(username, password, turnstileToken) {
    try {
      let email = username;
      if (!username.includes('@')) {
        const { data, error } = await supabaseClient.from('profiles').select('id').eq('username', username.toLowerCase()).single();
        if (error || !data) throw new Error("User not found.");
        throw new Error("Please log in using your Email Address instead of your username.");
      }

      const { data: authData, error: authErr } = await supabaseClient.auth.signInWithPassword({
        email,
        password
      });
      if (authErr) {
        if (authErr.message === "Invalid login credentials") {
          throw new Error("Incorrect password or account not found.");
        }
        throw authErr;
      }

      const user = await this.getCurrentUser();
      const cloudData = { favorites: user?.favorites || [], continueWatching: user?.continueWatching || {} };
      window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData } }));
      
      return { user, error: null };
    } catch (error) {
      return { user: null, error: error.message };
    }
  },

  async signInWithOAuth(provider) {
    // 1. Google OAuth via Firebase (Direct, fast, and 100% accessible in Iraq without GCP billing locks)
    if (provider === 'google') {
      try {
        const auth = getFirebaseAuth();
        if (!auth) {
          throw new Error("Google authentication is initializing. Please try again in a few seconds.");
        }

        const googleProvider = new firebase.auth.GoogleAuthProvider();
        googleProvider.setCustomParameters({ prompt: 'select_account' });

        sessionStorage.setItem('cw_oauthPending', 'google');

        let cred;
        try {
          cred = await auth.signInWithPopup(googleProvider);
        } catch (popupErr) {
          if (popupErr.code === 'auth/popup-blocked') {
            await auth.signInWithRedirect(googleProvider);
            return { data: null, error: null };
          }
          if (popupErr.code === 'auth/popup-closed-by-user') {
            sessionStorage.removeItem('cw_oauthPending');
            return { data: null, error: "Google sign-in popup was closed before completing." };
          }
          if (popupErr.code === 'auth/cancelled-popup-request') {
            return { data: null, error: null };
          }
          throw popupErr;
        }

        if (!cred || !cred.user) {
          throw new Error("No Google account selected.");
        }

        const user = await formatGoogleUser(cred.user);
        const cloudData = { favorites: user.favorites || [], continueWatching: user.continueWatching || {} };
        window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData } }));

        return { data: user, error: null };
      } catch (err) {
        sessionStorage.removeItem('cw_oauthPending');
        console.error("Google OAuth error:", err);
        return { data: null, error: err.message || "Failed to sign in with Google." };
      }
    }

    // 2. Fallback to Supabase for other providers (e.g., Discord)
    try {
      const client = getSupabaseClient();
      if (!client) throw new Error("Authentication service is unavailable.");

      const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
      const redirectTo = isHttp
        ? `${window.location.origin}${window.location.pathname || '/'}`
        : 'https://cinewatch.watch';

      const oauthOptions = { redirectTo };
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
          error: `${provider.charAt(0).toUpperCase() + provider.slice(1)} sign-in is not enabled in Supabase yet. Enable ${provider} under Authentication -> Providers in your Supabase Dashboard.`
        };
      }
      return { data: null, error: msg };
    }
  },

  async updateAvatar(dataUrl) {
    const user = await this.getCurrentUser();
    if (!user) return { error: 'Not logged in' };

    // Firebase profile & Firestore update
    const auth = getFirebaseAuth();
    const db = getFirestoreDb();
    if (auth && auth.currentUser) {
      try {
        await auth.currentUser.updateProfile({ photoURL: dataUrl });
      } catch (e) {}
      if (db) {
        try {
          await db.collection("users").doc(auth.currentUser.uid).set({ avatar: dataUrl }, { merge: true });
        } catch (e) {}
      }
    }

    // Supabase profiles update
    const client = getSupabaseClient();
    if (client && user.id) {
      try {
        await client.from('profiles').update({ avatar: dataUrl }).eq('id', user.id);
      } catch (e) {}
    }

    user.avatar = dataUrl;
    try {
      localStorage.setItem('cinewatch_user', JSON.stringify(user));
      sessionStorage.setItem('cinewatch_user', JSON.stringify(user));
      localStorage.setItem('cw_user', JSON.stringify(user));
    } catch (e) {}

    return { data: { avatar: dataUrl }, error: null };
  },

  async updateProfile(data) {
    const user = await this.getCurrentUser();
    if (!user) return { error: 'Not logged in' };

    const newName = (data.displayName || data.name || user.name || '').trim();

    // Firebase profile & Firestore update
    const auth = getFirebaseAuth();
    const db = getFirestoreDb();
    if (auth && auth.currentUser) {
      try {
        await auth.currentUser.updateProfile({ displayName: newName });
      } catch (e) {}
      if (db) {
        try {
          await db.collection("users").doc(auth.currentUser.uid).set({ name: newName }, { merge: true });
        } catch (e) {}
      }
    }

    // Supabase profiles update
    const client = getSupabaseClient();
    if (client && user.id) {
      try {
        await client.from('profiles').update({ name: newName }).eq('id', user.id);
      } catch (e) {}
    }

    user.name = newName;
    try {
      localStorage.setItem('cinewatch_user', JSON.stringify(user));
      sessionStorage.setItem('cinewatch_user', JSON.stringify(user));
      localStorage.setItem('cw_user', JSON.stringify(user));
    } catch (e) {}

    return { data: { name: newName }, error: null };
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
    try {
      const client = getSupabaseClient();
      if (client && client.auth) await client.auth.signOut();
    } catch (e) {}

    try {
      const auth = getFirebaseAuth();
      if (auth) await auth.signOut();
    } catch (e) {}

    try {
      localStorage.removeItem('cinewatch_user');
      sessionStorage.removeItem('cinewatch_user');
      localStorage.removeItem('cw_user');
      sessionStorage.removeItem('cw_user');
      localStorage.removeItem('cinewatch_favorites');
      localStorage.removeItem('cinewatch_continue_watching');
    } catch (e) {}

    window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user: null, cloudData: null } }));
  },

  async getCurrentUser() {
    try {
      // 1. Try Supabase Auth user
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data: { user }, error: authErr } = await client.auth.getUser();
          if (user && !authErr) {
            const profile = await ensureOAuthProfile(client, user);
            if (profile) {
              return await this._buildUserSession(profile, user.email);
            }
          }
        } catch (e) {}
      }

      // 2. Try Firebase Auth user (Google Sign-In)
      const auth = getFirebaseAuth();
      if (auth && auth.currentUser) {
        return await formatGoogleUser(auth.currentUser);
      }

      // 3. Fallback to localStorage saved user if logged in previously
      try {
        const saved = sessionStorage.getItem('cinewatch_user') || localStorage.getItem('cinewatch_user');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && (parsed.authProvider === 'google' || parsed.firebaseUid)) {
            return parsed;
          }
        }
      } catch (e) {}

      return null;
    } catch (e) {
      console.error("Error in getCurrentUser:", e);
      return null;
    }
  },

  async _buildUserSession(profile, email) {
    let isVip = profile.is_vip || profile.isVip || false;
    let vipTier = profile.vip_tier || profile.vipTier || 'Free';
    try {
      const client = getSupabaseClient();
      if (client) {
        const { data: vipOrders } = await client
          .from('vip_orders')
          .select('plan, status')
          .eq('username', profile.username)
          .eq('status', 'approved')
          .limit(1);
        if (vipOrders && vipOrders.length > 0) {
          isVip = true;
          vipTier = vipOrders[0].plan;
        }
      }
    } catch (e) {}

    const uName = (profile.name || profile.username || '').toLowerCase();
    const uEmail = (email || '').toLowerCase();
    if (uEmail === 'randbahjat88@gmail.com' || uEmail.includes('rand') || uName.includes('rand') || uName === 'admin') {
      isVip = true;
      vipTier = 'Ultimate';
    }

    return {
      id: profile.id,
      name: profile.name,
      username: profile.username,
      email: email,
      avatar: profile.avatar,
      createdAt: profile.created_at,
      favorites: profile.favorites || [],
      continueWatching: profile.continue_watching || {},
      isVip: isVip,
      vipTier: vipTier,
      plan: isVip ? "Ultimate (1 Year)" : "Free",
      planDuration: isVip ? "1 Year" : "",
      billingCycle: isVip ? "yearly" : "",
      vipExpiresAt: isVip ? "2027-10-21" : null
    };
  },

  async syncData(favorites, continueWatching) {
    try {
      const user = await this.getCurrentUser();
      if (!user) return { error: 'Not logged in' };

      // Update local storage
      try {
        localStorage.setItem('cinewatch_favorites', JSON.stringify(favorites));
        localStorage.setItem('cinewatch_continue_watching', JSON.stringify(continueWatching));
      } catch (e) {}

      // If Firebase user, sync to Firestore
      const auth = getFirebaseAuth();
      const db = getFirestoreDb();
      if (auth && auth.currentUser && db) {
        try {
          await db.collection("users").doc(auth.currentUser.uid).set(
            { favorites, continueWatching },
            { merge: true }
          );
        } catch (fsErr) {
          console.warn("Firestore sync error:", fsErr);
        }
      }

      // Also sync to Supabase profiles
      const client = getSupabaseClient();
      if (client && user.id) {
        try {
          await client.from('profiles').update({
            favorites: favorites,
            continue_watching: continueWatching
          }).eq('id', user.id);
        } catch (sbErr) {
          console.warn("Supabase profile sync error:", sbErr);
        }
      }

      return { data: null, error: null };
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
        return { success: false, error: 'Comment not found or could not be deleted.' };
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
          plan: data.plan,
          planDuration: data.planDuration,
          billingCycle: data.billingCycle,
          vipExpiresAt: data.vipExpiresAt
        };
        cloudData = { favorites: data.favorites, continueWatching: data.continueWatching };
      }
    } catch (e) {
      console.warn("Auth check failed", e);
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
  // Check for OAuth error returned in URL query/hash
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

  // 1. Initial auth state synchronization
  await syncAuthStateToApp('DOMContentLoaded');

  // 2. Firebase redirect result & auth state listener
  const fbAuth = getFirebaseAuth();
  if (fbAuth) {
    if (typeof fbAuth.getRedirectResult === 'function') {
      fbAuth.getRedirectResult().then(async (result) => {
        if (result && result.user) {
          const user = await formatGoogleUser(result.user);
          const cloudData = { favorites: user.favorites || [], continueWatching: user.continueWatching || {} };
          window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData, event: 'REDIRECT_SIGN_IN' } }));
        }
      }).catch((err) => {
        console.error("Firebase getRedirectResult error:", err);
      });
    }

    fbAuth.onAuthStateChanged(async (fbUser) => {
      if (fbUser) {
        const user = await formatGoogleUser(fbUser);
        const cloudData = { favorites: user.favorites || [], continueWatching: user.continueWatching || {} };
        window.dispatchEvent(new CustomEvent('cw:authChanged', { detail: { user, cloudData, event: 'FIREBASE_AUTH' } }));
      }
    });
  }

  // 3. Supabase auth state listener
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
