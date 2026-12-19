import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UserAvatar } from '@/components/ui/user-avatar';

describe('UserAvatar', () => {
  it('renders circular initials when no avatarUrl is provided', () => {
    render(<UserAvatar name="John Doe" alt="John Doe avatar" />);
    expect(screen.getByTestId('avatar-initials')).toHaveTextContent('JD');
  });

  it('renders profile photo when avatarUrl is valid', () => {
    render(
      <UserAvatar
        name="John Doe"
        avatarUrl="https://example.com/photo.jpg"
        alt="John Doe avatar"
      />,
    );
    const img = screen.getByRole('img', { name: 'John Doe avatar' });
    expect(img).toHaveAttribute('src', 'https://example.com/photo.jpg');
  });

  it('falls back to initials when the image fails to load', () => {
    render(
      <UserAvatar
        name="John Doe"
        avatarUrl="https://example.com/broken.jpg"
        alt="John Doe avatar"
      />,
    );
    const img = screen.getByRole('img', { name: 'John Doe avatar' });
    fireEvent.error(img);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByTestId('avatar-initials')).toHaveTextContent('JD');
  });

  it('renders fallback icon when both avatarUrl and name are empty', () => {
    const { container } = render(<UserAvatar name="" />);
    expect(screen.queryByTestId('avatar-initials')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
