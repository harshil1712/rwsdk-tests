import { render, screen } from '@testing-library/react';
import { Layout } from './Layout';
import '@testing-library/jest-dom';

// Mock the Navigation component since we don't want to test its implementation
jest.mock('./Navigation', () => ({
  Navigation: ({ user }: { user: any }) => <nav data-testid="navigation" data-user={user?.id || 'no-user'} />
}));

describe('Layout', () => {
  const mockUser = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    // Add other required User fields as needed based on your Prisma schema
  };

  it('renders the layout structure correctly', () => {
    const { container } = render(
      <Layout user={mockUser}>
        <div>Test Content</div>
      </Layout>
    );

    // Check if the main container div with min-h-screen and bg-background classes exists
    const layoutContainer = container.firstChild as HTMLElement;
    expect(layoutContainer).toHaveClass('min-h-screen', 'bg-background');

    // Check if the main element with container classes exists
    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('container', 'mx-auto', 'py-6');
  });

  it('renders the Navigation component with the user prop', () => {
    render(
      <Layout user={mockUser}>
        <div>Test Content</div>
      </Layout>
    );

    // Check if the Navigation component is rendered with the correct user
    const navigation = screen.getByTestId('navigation');
    expect(navigation).toBeInTheDocument();
    expect(navigation).toHaveAttribute('data-user', mockUser.id);
  });

  it('renders children content inside the main element', () => {
    const testContent = 'Test Child Content';

    render(
      <Layout user={mockUser}>
        <div>{testContent}</div>
      </Layout>
    );

    // Check if the child content is rendered inside the main element
    const mainElement = screen.getByRole('main');
    expect(mainElement).toHaveTextContent(testContent);

    // Also verify the child element itself is present
    expect(screen.getByText(testContent)).toBeInTheDocument();
  });

  it('passes the user prop correctly to Navigation', () => {
    const differentUser = {
      id: 'user-456',
      email: 'different@example.com',
      name: 'Different User',
    };

    render(
      <Layout user={differentUser}>
        <div>Test Content</div>
      </Layout>
    );

    const navigation = screen.getByTestId('navigation');
    expect(navigation).toHaveAttribute('data-user', differentUser.id);
  });

  it('renders without crashing when user has minimal properties', () => {
    // Test with a minimal user object
    const minimalUser = { id: 'minimal-user' };

    render(
      <Layout user={minimalUser as any}>
        <div>Test Content</div>
      </Layout>
    );

    expect(screen.getByTestId('navigation')).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('maintains consistent DOM structure regardless of user object differences', () => {
    const anotherUser = {
      id: 'another-user',
      email: 'another@example.com',
      name: 'Another User',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    render(
      <Layout user={anotherUser as any}>
        <p>More test content</p>
      </Layout>
    );

    // Layout structure remains the same
    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('container', 'mx-auto', 'py-6');

    expect(screen.getByText('More test content')).toBeInTheDocument();
    expect(screen.getByTestId('navigation')).toBeInTheDocument();
  });
});