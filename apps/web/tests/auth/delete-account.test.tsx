import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockReplace = vi.fn();
const mockDeleteAllUserData = vi.fn();
const mockDeleteCurrentAccount = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
}));

vi.mock('@/features/profile/services/profile-service', () => ({
  deleteAllUserData: (...args: unknown[]) => mockDeleteAllUserData(...args),
}));

vi.mock('@/features/auth/services/auth-service', () => ({
  deleteCurrentAccount: (...args: unknown[]) => mockDeleteCurrentAccount(...args),
}));

import { DeleteAccountCard } from '@/features/auth/components/delete-account-card';

const mockUser = {
  uid: 'uid-delete-1',
  getIdToken: vi.fn().mockResolvedValue('fresh-token'),
} as unknown as User;

describe('DeleteAccountCard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockDeleteAllUserData.mockResolvedValue(undefined);
    mockDeleteCurrentAccount.mockResolvedValue(undefined);
    localStorage.setItem('aia.theme', 'dark');
  });

  it('keeps Continue to delete disabled until DELETE is typed', () => {
    render(<DeleteAccountCard user={mockUser} onRequireReauth={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    const confirmBtn = screen.getByRole('button', { name: 'Continue to delete' });
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'delete' },
    });
    expect(confirmBtn).toBeDisabled();

    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'DELETE' },
    });
    expect(confirmBtn).toBeEnabled();
  });

  it('triggers re-authentication, deletes Supabase data then Firebase account, and redirects to /', async () => {
    const onRequireReauth = vi.fn(
      (_description: string, action: () => Promise<void>) => {
        void action();
      },
    );

    render(
      <DeleteAccountCard user={mockUser} onRequireReauth={onRequireReauth} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'DELETE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to delete' }));

    await waitFor(() => {
      expect(onRequireReauth).toHaveBeenCalledTimes(1);
      expect(mockDeleteAllUserData).toHaveBeenCalledWith(
        'uid-delete-1',
        'fresh-token',
      );
      expect(mockDeleteCurrentAccount).toHaveBeenCalledWith(mockUser);
      expect(mockReplace).toHaveBeenCalledWith('/');
    });

    expect(localStorage.getItem('aia.theme')).toBeNull();
  });

  it('aborts Firebase account deletion when Supabase deletion fails', async () => {
    mockDeleteAllUserData.mockRejectedValueOnce(new Error('DB failure'));

    const onRequireReauth = vi.fn(
      (_description: string, action: () => Promise<void>) => {
        void action();
      },
    );

    render(
      <DeleteAccountCard user={mockUser} onRequireReauth={onRequireReauth} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Delete account' }));
    fireEvent.change(screen.getByLabelText('Confirmation'), {
      target: { value: 'DELETE' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to delete' }));

    expect(await screen.findByText('DB failure')).toBeInTheDocument();
    expect(mockDeleteCurrentAccount).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
