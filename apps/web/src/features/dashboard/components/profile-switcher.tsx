'use client';

import * as React from 'react';
import { Check, Search, Users, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { SampleProfile } from '@/features/dashboard/data/sample-digest';

const MAX_INLINE_PROFILES = 4;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export interface ProfileSwitcherProps {
  profiles: SampleProfile[];
  policyCounts: Record<string, number>;
  totalPolicyCount: number;
  selectedProfileId: string;
  onSelect: (profileId: string) => void;
}

/**
 * One-tap avatar pill switcher for the Ask bar.
 * Caps inline pills at 4 (always keeping the active profile visible) and
 * reveals a searchable bottom-sheet / dialog picker when there are more.
 */
export function ProfileSwitcher({
  profiles,
  policyCounts,
  totalPolicyCount,
  selectedProfileId,
  onSelect,
}: ProfileSwitcherProps) {
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    if (!pickerOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setPickerOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pickerOpen]);

  const hasOverflow = profiles.length > MAX_INLINE_PROFILES;

  // Always keep the currently selected profile visible inline even if it is
  // beyond the first MAX_INLINE_PROFILES entries.
  const visibleProfiles = React.useMemo(() => {
    if (!hasOverflow) return profiles;
    const initial = profiles.slice(0, MAX_INLINE_PROFILES);
    if (
      selectedProfileId !== 'all' &&
      !initial.some((profile) => profile.id === selectedProfileId)
    ) {
      const active = profiles.find(
        (profile) => profile.id === selectedProfileId,
      );
      if (active) {
        return [...initial.slice(0, MAX_INLINE_PROFILES - 1), active];
      }
    }
    return initial;
  }, [hasOverflow, profiles, selectedProfileId]);

  const hiddenCount = profiles.length - visibleProfiles.length;

  const filteredProfiles = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return profiles;
    return profiles.filter(
      (profile) =>
        profile.name.toLowerCase().includes(q) ||
        profile.relation.toLowerCase().includes(q),
    );
  }, [profiles, searchQuery]);

  const openPicker = () => {
    setSearchQuery('');
    setPickerOpen(true);
  };

  const handleChooseFromPicker = (id: string) => {
    onSelect(id);
    setPickerOpen(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span
          id="asking-about-label"
          className="text-sm font-semibold text-text-muted"
        >
          Asking About
        </span>
        {hasOverflow && (
          <button
            type="button"
            onClick={openPicker}
            className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            View all ({profiles.length})
          </button>
        )}
      </div>

      {/* Horizontal snap rail on mobile; single-line compact wrap on desktop */}
      <div
        role="group"
        aria-labelledby="asking-about-label"
        className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        <button
          type="button"
          aria-pressed={selectedProfileId === 'all'}
          onClick={() => onSelect('all')}
          className={cn(
            'inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
            selectedProfileId === 'all'
              ? 'border-2 border-primary bg-primary-subtle text-text'
              : 'border-border-strong bg-surface-raised text-text hover:border-primary hover:bg-primary-subtle',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
              selectedProfileId === 'all'
                ? 'bg-primary text-on-primary'
                : 'border border-border-strong bg-surface text-text',
            )}
          >
            <Users className="h-3.5 w-3.5" />
          </span>
          <span className="whitespace-nowrap">
            All{' '}
            <span className="font-normal tabular-nums text-text-muted">
              ({totalPolicyCount})
            </span>
          </span>
        </button>

        {visibleProfiles.map((profile) => {
          const isSelected = selectedProfileId === profile.id;
          const count = policyCounts[profile.id] ?? 0;
          return (
            <button
              key={profile.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(profile.id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-2 rounded-full border py-1 pl-1.5 pr-3 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
                isSelected
                  ? 'border-2 border-primary bg-primary-subtle text-text'
                  : 'border-border-strong bg-surface-raised text-text hover:border-primary hover:bg-primary-subtle',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'border border-border-strong bg-surface text-text',
                )}
              >
                {getInitials(profile.name)}
              </span>
              <span className="max-w-[140px] truncate whitespace-nowrap text-text">
                {profile.name}
              </span>
              <span className="font-normal tabular-nums text-text-muted">
                ({count})
              </span>
            </button>
          );
        })}

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={openPicker}
            className="inline-flex min-h-11 shrink-0 snap-start cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-border-strong bg-surface-raised px-3.5 text-sm font-semibold text-text transition-colors hover:border-primary hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <Search className="h-3.5 w-3.5 shrink-0 text-text-muted" aria-hidden="true" />
            <span className="whitespace-nowrap">+{hiddenCount} more</span>
          </button>
        )}
      </div>

      {/* Searchable Profile Picker Modal (bottom sheet on mobile) */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-2 sm:items-center sm:p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) setPickerOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-picker-title"
            className="flex max-h-[82dvh] w-full max-w-[440px] flex-col overflow-hidden rounded-lg border border-border bg-surface-raised text-text shadow-xl"
          >
            <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
              <h2
                id="profile-picker-title"
                className="text-lg font-semibold text-text"
              >
                Choose Profile ({profiles.length})
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close dialog"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-text transition-colors hover:bg-primary-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-border p-3">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search by name or relationship"
                  aria-label="Search profiles"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-2">
              <button
                type="button"
                onClick={() => handleChooseFromPicker('all')}
                className={cn(
                  'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                  selectedProfileId === 'all'
                    ? 'bg-primary-subtle'
                    : 'hover:bg-primary-subtle/60',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    selectedProfileId === 'all'
                      ? 'bg-primary text-on-primary'
                      : 'border border-border-strong bg-surface text-text',
                  )}
                >
                  <Users className="h-4 w-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-text">
                    All Profiles
                  </span>
                  <span className="block text-xs tabular-nums text-text-muted">
                    {totalPolicyCount}{' '}
                    {totalPolicyCount === 1 ? 'policy' : 'policies'}
                  </span>
                </span>
                {selectedProfileId === 'all' && (
                  <Check
                    className="h-4 w-4 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                )}
              </button>

              {filteredProfiles.map((profile) => {
                const isSelected = selectedProfileId === profile.id;
                const count = policyCounts[profile.id] ?? 0;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => handleChooseFromPicker(profile.id)}
                    className={cn(
                      'flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors',
                      isSelected
                        ? 'bg-primary-subtle'
                        : 'hover:bg-primary-subtle/60',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                        isSelected
                          ? 'bg-primary text-on-primary'
                          : 'border border-border-strong bg-surface text-text',
                      )}
                    >
                      {getInitials(profile.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-text">
                        {profile.name}
                      </span>
                      <span className="block text-xs tabular-nums text-text-muted">
                        {profile.relation} · {count}{' '}
                        {count === 1 ? 'policy' : 'policies'}
                      </span>
                    </span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}

              {filteredProfiles.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-text-muted">
                  No profiles match &ldquo;{searchQuery}&rdquo;.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
