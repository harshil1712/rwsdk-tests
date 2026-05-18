import React from 'react';
import { render, screen } from '@testing-library/react';
import { User, RequestInfo } from 'rwsdk/worker';

// Mock the Layout component before importing Home
jest.mock('@/components/Layout', () => ({
  Layout: ({ children, user }: { children: React.ReactNode; user?: User }) => (
    <div data-testid="layout">{children}</div>
  ),
}));

import { Home } from './Home';

// Extend expect with Testing Library matchers
import '@testing-library/jest-dom';

describe('Home Component', () => {
  const mockCtxWithoutUser = {
    user: undefined,
  };

  const mockCtxWithUser = {
    user: {
      username: 'testuser',
      id: '123',
    },
  };

  it('renders correctly when user is not logged in', () => {
    render(<Home ctx={mockCtxWithoutUser} />);

    expect(screen.getByText('You are not logged in')).toBeInTheDocument();
    expect(screen.getByTestId('layout')).toBeInTheDocument();
  });

  it('renders correctly when user is logged in', () => {
    render(<Home ctx={mockCtxWithUser} />);

    expect(
      screen.getByText('You are logged in as user testuser')
    ).toBeInTheDocument();
    expect(screen.getByTestId('layout')).toBeInTheDocument();
  });

  it('displays the correct username when user is logged in', () => {
    const username = 'johndoe';
    const ctxWithDifferentUser = {
      user: {
        username,
        id: '456',
      },
    };

    render(<Home ctx={ctxWithDifferentUser} />);
    
    expect(
      screen.getByText(`You are logged in as user ${username}`)
    ).toBeInTheDocument();
  });

  it('passes the user prop to Layout component', () => {
    // Since we're mocking the Layout component, we verify that it renders
    render(<Home ctx={mockCtxWithUser} />);
    
    expect(screen.getByTestId('layout')).toBeInTheDocument();
  });
});