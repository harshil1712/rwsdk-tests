import { cn } from './utils';

describe('cn', () => {
  it('should merge class names correctly', () => {
    const result = cn('bg-red-500', 'text-white');
    expect(result).toBe('bg-red-500 text-white');
  });

  it('should handle conditional classes', () => {
    const isActive = true;
    const result = cn('base-class', {
      'active-class': isActive,
      'inactive-class': !isActive,
    });
    expect(result).toBe('base-class active-class');
  });

  it('should merge conflicting tailwind classes and keep the last one', () => {
    const result = cn('text-red-500', 'text-blue-500');
    expect(result).toBe('text-blue-500'); // Tailwind merge should keep the last one
  });

  it('should handle mixed inputs of strings, objects, and arrays', () => {
    const result = cn(
      'class1',
      ['class2', 'class3'],
      { class4: true, class5: false },
      null,
      undefined,
      0
    );
    expect(result).toBe('class1 class2 class3 class4');
  });

  it('should handle empty inputs', () => {
    const result = cn();
    expect(result).toBe('');
  });

  it('should handle falsy values properly', () => {
    const result = cn(null, undefined, false, '', 'real-class');
    expect(result).toBe('real-class');
  });

  it('should handle object with multiple truthy properties', () => {
    const result = cn({
      'class-a': true,
      'class-b': true,
      'class-c': false,
    });
    expect(result).toBe('class-a class-b');
  });

  it('should handle array of class names', () => {
    const result = cn(['first-class', 'second-class', 'third-class']);
    expect(result).toBe('first-class second-class third-class');
  });

  it('should work with template literals', () => {
    const variant = 'primary';
    const size = 'large';
    const result = cn(`btn-${variant}`, `btn-${size}`);
    expect(result).toBe('btn-primary btn-large');
  });

  it('should merge complex tailwind classes properly', () => {
    const result = cn(
      'p-4 m-2 rounded-lg bg-blue-500 hover:bg-blue-600',
      'p-2 m-4 rounded-xl bg-red-500'
    );
    // Check that the result contains the expected classes (order might vary)
    expect(result).toContain('p-2'); // The later padding should win
    expect(result).toContain('m-4'); // The later margin should win
    expect(result).toContain('rounded-xl'); // The later border radius should win
    expect(result).toContain('bg-red-500'); // The later background should win
    expect(result).toContain('hover:bg-blue-600'); // This non-conflicting class should remain
    expect(result).not.toContain('p-4'); // The earlier padding should be overridden
    expect(result).not.toContain('m-2'); // The earlier margin should be overridden
    expect(result).not.toContain('rounded-lg'); // The earlier border radius should be overridden
    expect(result).not.toContain('bg-blue-500'); // The earlier background should be overridden
  });
});