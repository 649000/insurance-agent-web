import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockSaveProfile = vi.fn();
const mockSetThemePreference = vi.fn();
const mockReplace = vi.fn();
const mockProfile = {
  id: '11111111-1111-4111-8111-111111111111',
  userId: 'uid-1',
  parentId: null,
  relationship: 'SELF' as const,
  fullName: 'John Doe',
  preferredName: null,
  dateOfBirth: '1990-05-14',
  gender: 'MALE' as const,
  smokingStatus: false,
  unitSystem: 'METRIC' as const,
  themePreference: 'LIGHT' as const,
  avatarUrl: null,
};
const mockUser = {
  uid: 'uid-1',
  displayName: 'John Doe',
  email: 'john.doe@example.com',
  photoURL: null,
};

vi.mock('next/navigation', () => ({
  usePathname: () => '/settings',
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/features/auth/hooks/auth-context', () => ({
  useAuth: () => ({
    user: mockUser,
    loading: false,
  }),
}));

vi.mock('@/features/profile/hooks/profile-context', () => ({
  useProfile: () => ({
    profile: mockProfile,
    loading: false,
    error: null,
    themePreference: 'LIGHT',
    isDark: false,
    refreshProfile: vi.fn(),
    saveProfile: mockSaveProfile,
    setThemePreference: mockSetThemePreference,
  }),
}));

import { ProfileSettingsView } from '@/features/profile/components/profile-settings-view';

describe('ProfileSettingsView', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSaveProfile.mockResolvedValue({});
    mockSetThemePreference.mockResolvedValue(undefined);
  });

  it('renders clear Settings sub-tabs and Singapore date preview', () => {
    render(<ProfileSettingsView />);

    expect(
      screen.getByRole('heading', { name: 'Settings' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Account Profile' }),
    ).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('link', { name: 'Sign-in & Security' }),
    ).toHaveAttribute('href', '/settings/security');
    expect(screen.getByTestId('avatar-initials')).toHaveTextContent('JD');
    expect(screen.getByText('Displayed as 14/05/1990')).toBeInTheDocument();
  });

  it('shows validation error when Full Name is cleared', async () => {
    render(<ProfileSettingsView />);

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: '   ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Full name is required',
    );
    expect(mockSaveProfile).not.toHaveBeenCalled();
  });

  it('persists updated profile fields and unit preference', async () => {
    render(<ProfileSettingsView />);

    fireEvent.change(screen.getByLabelText(/Display Name/i), {
      target: { value: 'Johnny' },
    });
    fireEvent.click(screen.getByLabelText(/Imperial/i));
    fireEvent.click(screen.getByRole('button', { name: 'Save Preferences' }));

    await waitFor(() => {
      expect(mockSaveProfile).toHaveBeenCalledWith({
        fullName: 'John Doe',
        preferredName: 'Johnny',
        dateOfBirth: '1990-05-14',
        gender: 'MALE',
        unitSystem: 'IMPERIAL',
        themePreference: 'LIGHT',
      });
    });

    expect(
      screen.getByText('Your profile and preferences have been saved.'),
    ).toBeInTheDocument();
  });

  it('persists theme preference when user picks Dark', async () => {
    render(<ProfileSettingsView />);

    fireEvent.click(screen.getByRole('radio', { name: /Dark/i }));

    await waitFor(() => {
      expect(mockSetThemePreference).toHaveBeenCalledWith('DARK');
    });
  });
});
