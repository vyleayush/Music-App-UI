'use client';

import { ShieldCheck, Sliders, Trash2, UserCheck } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { RangeSlider } from '@/components/liquid-glass/controls/RangeSlider';
import { Switch } from '@/components/liquid-glass/controls/Switch';
import { GlassTabs } from '@/components/liquid-glass/glass-tabs';
import { EQ_BANDS_META, EQ_PRESETS } from '@/lib/providers/catalog';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { usePlayerStore } from '@/store/player-store';
import type { AnimationIntensity, AudioQualityPreset, ThemeMode } from '@/types/music';

export default function SettingsPage() {
  const preferences = usePlayerStore((s) => s.preferences);
  const updatePreferences = usePlayerStore((s) => s.updatePreferences);
  const setTheme = usePlayerStore((s) => s.setTheme);
  const setAudioQuality = usePlayerStore((s) => s.setAudioQuality);
  const setAnimationIntensity = usePlayerStore((s) => s.setAnimationIntensity);
  const setEqPreset = usePlayerStore((s) => s.setEqPreset);
  const setEqBandGain = usePlayerStore((s) => s.setEqBandGain);
  const clearSearchHistory = usePlayerStore((s) => s.clearSearchHistory);

  const supabaseEnabled = isSupabaseConfigured();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authStatus, setAuthStatus] = useState('');

  const osPrefersDark = useSyncExternalStore(
    (onStoreChange) => {
      const m = window.matchMedia('(prefers-color-scheme: dark)');
      m.addEventListener('change', onStoreChange);
      return () => m.removeEventListener('change', onStoreChange);
    },
    () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    () => true,
  );
  const resolvedControlTheme: 'dark' | 'light' =
    preferences.theme === 'dark' || (preferences.theme === 'system' && osPrefersDark)
      ? 'dark'
      : 'light';

  useEffect(() => {
    if (!supabaseEnabled) return;
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    void sb.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
    });
  }, [supabaseEnabled]);

  const handleAuth = async (mode: 'signin' | 'signup') => {
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    setAuthStatus('Working…');
    const res =
      mode === 'signin'
        ? await sb.auth.signInWithPassword({ email: authEmail, password: authPassword })
        : await sb.auth.signUp({ email: authEmail, password: authPassword });
    if (res.error) {
      setAuthStatus(res.error.message);
    } else {
      setUserEmail(res.data.user?.email ?? null);
      setAuthStatus(mode === 'signin' ? 'Signed in.' : 'Account created. Check inbox if confirmation is enabled.');
    }
  };

  const handleSignOut = async () => {
    const sb = createSupabaseBrowserClient();
    if (!sb) return;
    await sb.auth.signOut();
    setUserEmail(null);
    setAuthStatus('Signed out.');
  };

  return (
    <div className="max-w-3xl space-y-8">
      <h1 className="text-2xl font-semibold tracking-[-0.025em] text-[var(--ms-text)]">
        Settings
      </h1>

      {/* Account & Cloud Sync */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <UserCheck className="size-4 text-[var(--ms-accent-text)]" />
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Account & Storage</h2>
        </div>

        {!supabaseEnabled ? (
          <div className="rounded-xl bg-[var(--ms-elevated)] p-4 text-xs leading-relaxed text-[var(--ms-text-secondary)]">
            Running in <strong className="text-[var(--ms-text)]">Local Library Mode</strong> (IndexedDB persistence). Cloud authentication and Supabase database sync activate automatically when <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> are set.
          </div>
        ) : userEmail ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--ms-elevated)] p-4">
            <div className="text-xs">
              <div className="font-semibold text-[var(--ms-text)]">{userEmail}</div>
              <div className="text-[var(--ms-text-secondary)]">Authenticated via Supabase</div>
            </div>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="pressable rounded-full border border-[var(--ms-border)] bg-[var(--ms-surface)] px-4 py-1.5 text-xs font-medium"
            >
              Sign out
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="Email"
                className="h-10 rounded-xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3 text-sm text-[var(--ms-text)]"
              />
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="Password"
                className="h-10 rounded-xl border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3 text-sm text-[var(--ms-text)]"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleAuth('signin')}
                className="pressable rounded-full bg-[var(--ms-accent)] px-4 py-2 text-xs font-semibold text-[#09090B]"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => void handleAuth('signup')}
                className="pressable rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-4 py-2 text-xs font-medium text-[var(--ms-text)]"
              >
                Create account
              </button>
              {authStatus && <span className="text-xs text-[var(--ms-text-secondary)]">{authStatus}</span>}
            </div>
          </div>
        )}
      </section>

      {/* Appearance */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-4">
        <h2 className="text-base font-semibold text-[var(--ms-text)]">Appearance</h2>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--ms-text)]">Theme</div>
            <div className="text-xs text-[var(--ms-text-secondary)]">
              Controls obsidian dark, ceramic light, or OS preference.
            </div>
          </div>
          <GlassTabs<ThemeMode>
            aria-label="Theme mode"
            size="sm"
            value={preferences.theme}
            onValueChange={setTheme}
            options={[
              { value: 'dark', label: 'Dark' },
              { value: 'light', label: 'Light' },
              { value: 'system', label: 'System' },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--ms-border)]">
          <div>
            <div className="text-sm font-medium text-[var(--ms-text)]">Motion & Accessibility</div>
            <div className="text-xs text-[var(--ms-text-secondary)]">
              Adjust spring and ambient motion intensity.
            </div>
          </div>
          <GlassTabs<AnimationIntensity>
            aria-label="Animation intensity"
            size="sm"
            value={preferences.animationIntensity}
            onValueChange={setAnimationIntensity}
            options={[
              { value: 'full', label: 'Full' },
              { value: 'subtle', label: 'Subtle' },
              { value: 'reduced', label: 'Reduced' },
            ]}
          />
        </div>
      </section>

      {/* Playback */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-5">
        <h2 className="text-base font-semibold text-[var(--ms-text)]">Playback</h2>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-medium text-[var(--ms-text)]">Streaming & Local Quality</div>
            <div className="text-xs text-[var(--ms-text-secondary)]">
              Local imported audio always decodes at native file resolution.
            </div>
          </div>
          <GlassTabs<AudioQualityPreset>
            aria-label="Audio quality preset"
            size="sm"
            value={preferences.audioQuality}
            onValueChange={setAudioQuality}
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'high', label: 'High' },
              { value: 'lossless-local', label: 'Native' },
            ]}
          />
        </div>

        <div className="pt-2 border-t border-[var(--ms-border)] space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-[var(--ms-text)]">Crossfade</span>
            <span className="text-xs tabular-nums text-[var(--ms-text-secondary)]">
              {preferences.crossfadeSeconds === 0 ? 'Off' : `${preferences.crossfadeSeconds}s`}
            </span>
          </div>
          <RangeSlider
            label=""
            showValue={false}
            theme={resolvedControlTheme}
            color="#1ED760"
            size="sm"
            min={0}
            max={8}
            step={1}
            value={preferences.crossfadeSeconds}
            onChange={(val) => updatePreferences({ crossfadeSeconds: val })}
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--ms-border)]">
          <div>
            <div className="text-sm font-medium text-[var(--ms-text)]">Autoplay</div>
            <div className="text-xs text-[var(--ms-text-secondary)]">
              Continue playing queued tracks automatically when a song finishes.
            </div>
          </div>
          <Switch
            label=""
            theme={resolvedControlTheme}
            color="#1ED760"
            size="sm"
            checked={preferences.autoplay}
            onChange={(checked) => updatePreferences({ autoplay: checked })}
          />
        </div>

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-[var(--ms-border)]">
          <div>
            <div className="text-sm font-medium text-[var(--ms-text)]">Allow explicit content</div>
            <div className="text-xs text-[var(--ms-text-secondary)]">
              Include tracks marked explicit in search and playlists.
            </div>
          </div>
          <Switch
            label=""
            theme={resolvedControlTheme}
            color="#1ED760"
            size="sm"
            checked={preferences.allowExplicit}
            onChange={(checked) => updatePreferences({ allowExplicit: checked })}
          />
        </div>
      </section>

      {/* Live Web Audio 6-Band Equalizer */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="size-4 text-[var(--ms-accent-text)]" />
            <h2 className="text-base font-semibold text-[var(--ms-text)]">Web Audio Equalizer</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.keys(EQ_PRESETS).map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setEqPreset(preset)}
                className={`pressable rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  preferences.eqPreset === preset
                    ? 'bg-[var(--ms-accent)] text-[#09090B]'
                    : 'bg-[var(--ms-elevated)] text-[var(--ms-text-secondary)] hover:text-[var(--ms-text)]'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-6 gap-4 pt-2">
          {EQ_BANDS_META.map((band, idx) => {
            const val = preferences.eqGains[idx] ?? 0;
            return (
              <div key={band.frequency} className="rounded-xl bg-[var(--ms-elevated)] p-3 flex flex-col items-center gap-2">
                <span className="text-[11px] font-medium text-[var(--ms-text-secondary)]">
                  {band.label}
                </span>
                <input
                  type="range"
                  aria-label={`${band.label} equalizer gain`}
                  min={-12}
                  max={12}
                  step={1}
                  value={val}
                  onChange={(e) => setEqBandGain(idx, Number(e.target.value))}
                  className="w-full accent-[var(--ms-accent)]"
                />
                <span className="text-xs tabular-nums font-medium text-[var(--ms-text)]">
                  {val > 0 ? `+${val}` : val} dB
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Privacy & Data */}
      <section className="rounded-2xl border border-[var(--ms-border)] bg-[var(--ms-surface)] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-4 text-[var(--ms-accent-text)]" />
          <h2 className="text-base font-semibold text-[var(--ms-text)]">Privacy & Local Data</h2>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--ms-text-secondary)]">
            Clear locally stored search suggestions without affecting imported audio or playlists.
          </p>
          <button
            type="button"
            onClick={clearSearchHistory}
            className="pressable inline-flex items-center gap-1.5 rounded-full border border-[var(--ms-border)] bg-[var(--ms-elevated)] px-3.5 py-2 text-xs font-medium text-[var(--ms-text)]"
          >
            <Trash2 className="size-3.5" />
            Clear search history
          </button>
        </div>
      </section>
    </div>
  );
}
