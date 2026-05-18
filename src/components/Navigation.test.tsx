import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Navigation } from './Navigation';
import { AppContext } from '@/worker';

// Mock the navigation and dropdown components since we're testing the integration
jest.mock('@/components/ui/navigation-menu', () => ({
  NavigationMenu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="navigation-menu">{children}</div>
  ),
  NavigationMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="navigation-menu-content">{children}</div>
  ),
  NavigationMenuItem: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="navigation-menu-item">{children}</div>
  ),
  NavigationMenuLink: ({ children, href, className, asChild }: { children: React.ReactNode; href?: string; className?: string; asChild?: boolean }) => {
    // Simplified mock that handles both cases without depending on React methods
    if (asChild) {
      // When asChild is true, we typically pass the href and className to the child
      // Since we're in a mock, just render the children with the additional attributes if needed
      return (
        <div data-testid="navigation-menu-link" data-href={href} data-class={className}>
          {children}
        </div>
      );
    }
    return (
      <a href={href} className={className} data-testid="navigation-menu-link">
        {children}
      </a>
    );
  },
  NavigationMenuList: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="navigation-menu-list">{children}</div>
  ),
  NavigationMenuTrigger: ({ children }: { children: React.ReactNode }) => (
    <button data-testid="navigation-menu-trigger">{children}</button>
  ),
}));

jest.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-menu">{children}</div>
  ),
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dropdown-menu-content">{children}</div>
  ),
  DropdownMenuItem: ({ children }: { children: React.ReactNode }) => (
    <button data-testid="dropdown-menu-item">{children}</button>
  ),
  DropdownMenuSeparator: () => <hr data-testid="dropdown-menu-separator" />,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => (
    <button data-testid="dropdown-menu-trigger">{children}</button>
  ),
}));

describe('Navigation', () => {
  const mockUser: AppContext['user'] = {
    username: 'testuser',
    email: 'test@example.com',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders navigation bar container', () => {
    render(<Navigation />);

    const navElement = screen.getByRole('navigation', { hidden: true });
    expect(navElement).toBeInTheDocument();
    expect(navElement).toHaveClass('border-b');
  });

  test('renders home link with icon', () => {
    render(<Navigation />);

    const homeLink = screen.getByText('Home');
    expect(homeLink).toBeInTheDocument();

    const homeIcon = homeLink.closest('a');
    expect(homeIcon).toBeInTheDocument();
  });

  test('renders products menu trigger', () => {
    render(<Navigation />);

    const productsTrigger = screen.getByTestId('navigation-menu-trigger');
    expect(productsTrigger).toBeInTheDocument();
    expect(productsTrigger).toHaveTextContent('Products');
  });

  test('renders about link', () => {
    render(<Navigation />);

    const aboutLink = screen.getByText('About');
    expect(aboutLink).toBeInTheDocument();
  });

  test('renders sign in button when no user is provided', () => {
    render(<Navigation />);

    const signInButton = screen.getByRole('link', { name: /sign in/i });
    expect(signInButton).toBeInTheDocument();
    expect(signInButton).toHaveAttribute('href', '/user/login');
  });

  test('renders user dropdown when user is provided', () => {
    render(<Navigation user={mockUser} />);

    const userDropdownTrigger = screen.getByTestId('dropdown-menu-trigger');
    expect(userDropdownTrigger).toBeInTheDocument();
    expect(userDropdownTrigger).toHaveTextContent('testuser');
  });

  test('displays username in dropdown trigger', () => {
    render(<Navigation user={mockUser} />);

    const userDropdownTrigger = screen.getByTestId('dropdown-menu-trigger');
    expect(userDropdownTrigger).toHaveTextContent('testuser');
  });

  test('does not show sign in button when user is provided', () => {
    render(<Navigation user={mockUser} />);

    const signInButton = screen.queryByRole('link', { name: /sign in/i });
    expect(signInButton).not.toBeInTheDocument();
  });

  test('does not show user dropdown when no user is provided', () => {
    render(<Navigation />);

    const userDropdownTrigger = screen.queryByTestId('dropdown-menu-trigger');
    expect(userDropdownTrigger).not.toBeInTheDocument();
  });

  test('renders settings item in user dropdown', () => {
    render(<Navigation user={mockUser} />);

    const settingsItems = screen.getAllByTestId('dropdown-menu-item');
    const settingsItem = settingsItems.find(item => item.textContent?.includes('Settings'));
    expect(settingsItem).toBeInTheDocument();
    expect(settingsItem).toHaveTextContent('Settings');
  });

  test('renders sign out item in user dropdown', () => {
    render(<Navigation user={mockUser} />);

    const signOutItems = screen.getAllByTestId('dropdown-menu-item');
    const signOutItem = signOutItems.find(item => item.textContent?.includes('Sign out'));
    expect(signOutItem).toBeInTheDocument();
    expect(signOutItem).toHaveTextContent('Sign out');
  });

  test('renders dropdown separator', () => {
    render(<Navigation user={mockUser} />);

    const separator = screen.getByTestId('dropdown-menu-separator');
    expect(separator).toBeInTheDocument();
  });

  test('has correct href attributes for navigation links', () => {
    render(<Navigation />);

    const homeLink = screen.getByText('Home').closest('a');
    expect(homeLink).toHaveAttribute('href', '/');

    const aboutLink = screen.getByText('About').closest('a');
    expect(aboutLink).toHaveAttribute('href', '/about');
  });

  test('applies correct classes to navigation bar', () => {
    render(<Navigation />);

    const navContainer = screen.getByRole('navigation', { hidden: true });
    expect(navContainer).toHaveClass('bg-background/95');
    expect(navContainer).toHaveClass('backdrop-blur');
  });
});