// API handling for CineWatch - SUPABASE EDITION
const SUPABASE_URL = 'https://oscsoignmxakmssxzgsj.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Bl5PcXWRXpaZUWxqZweAbA_vkdMvZpd';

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

      // Permanent Site Owner 1-Year Ultimate Pass for Rand Bahjat
      const uName = (profile.name || profile.username || '').toLowerCase();
      const uEmail = (user.email || '').toLowerCase();
      if (uEmail === 'randbahjat88@gmail.com' || uEmail.includes('rand') || uName.includes('rand') || uName === 'admin') {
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
        plan: "Ultimate (1 Year)",
        planDuration: "1 Year",
        billingCycle: "yearly",
        vipExpiresAt: "2027-10-21"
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
