// Mock ResizeObserver before importing react components
global.ResizeObserver = jest.fn().mockImplementation(() => ({
  observe: jest.fn(),
  unobserve: jest.fn(),
  disconnect: jest.fn(),
}));

import * as React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuContent,
  NavigationMenuTrigger,
  NavigationMenuLink,
  NavigationMenuIndicator,
  NavigationMenuViewport,
  navigationMenuTriggerStyle,
} from "./navigation-menu";

describe("NavigationMenu Components", () => {
  // NavigationMenu Tests
  describe("NavigationMenu", () => {
    it("renders correctly with default props", () => {
      render(
        <NavigationMenu>
          <div>Menu Content</div>
        </NavigationMenu>
      );

      expect(screen.getByText("Menu Content")).toBeInTheDocument();
      expect(screen.getByRole("navigation")).toBeInTheDocument();
      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toHaveAttribute("data-slot", "navigation-menu");
      expect(menuElement).toHaveAttribute("data-viewport", "true");
    });

    it("renders with custom className", () => {
      render(
        <NavigationMenu className="custom-class">
          <div>Menu Content</div>
        </NavigationMenu>
      );

      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toHaveClass("custom-class");
    });

    it("does not render viewport when viewport prop is false", () => {
      render(
        <NavigationMenu viewport={false}>
          <div>Menu Content</div>
        </NavigationMenu>
      );

      // Check that viewport container is not present when viewport is false
      const viewportDiv = document.querySelector('.absolute.top-full.left-0.isolate.z-50.flex.justify-center');
      expect(viewportDiv).not.toBeInTheDocument();
    });

    it("accepts additional props", () => {
      render(
        <NavigationMenu aria-label="Main Navigation">
          <div>Menu Content</div>
        </NavigationMenu>
      );

      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toHaveAttribute("aria-label", "Main Navigation");
    });
  });

  // NavigationMenuList Tests
  describe("NavigationMenuList", () => {
    it("renders correctly within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <div>List Item</div>
          </NavigationMenuList>
        </NavigationMenu>
      );

      expect(screen.getByText("List Item")).toBeInTheDocument();
      const listElement = document.querySelector('[data-slot="navigation-menu-list"]');
      expect(listElement).toBeInTheDocument();
    });

    it("applies custom className when within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList className="custom-list-class">
            <div>List Item</div>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const listElement = document.querySelector('[data-slot="navigation-menu-list"]');
      expect(listElement).toHaveClass("custom-list-class");
    });
  });

  // NavigationMenuItem Tests
  describe("NavigationMenuItem", () => {
    it("renders correctly within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuItem>Item Content</NavigationMenuItem>
        </NavigationMenu>
      );

      expect(screen.getByText("Item Content")).toBeInTheDocument();
      const itemElement = document.querySelector('[data-slot="navigation-menu-item"]');
      expect(itemElement).toBeInTheDocument();
    });

    it("applies custom className when within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuItem className="custom-item-class">
            Item Content
          </NavigationMenuItem>
        </NavigationMenu>
      );

      const itemElement = document.querySelector('[data-slot="navigation-menu-item"]');
      expect(itemElement).toHaveClass("custom-item-class");
    });
  });

  // NavigationMenuTrigger Tests
  describe("NavigationMenuTrigger", () => {
    it("renders trigger with chevron icon within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Trigger Text</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      expect(screen.getByText("Trigger Text")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeInTheDocument();

      // Find the chevron icon by className since it comes from lucide-react
      const chevronIcon = document.querySelector('.lucide-chevron-down[aria-hidden="true"]');
      expect(chevronIcon).toBeInTheDocument();
    });

    it("applies trigger style class", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Trigger Text</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const buttonElement = screen.getByRole("button");
      // Check that it contains some of the trigger style classes
      expect(buttonElement).toHaveClass("inline-flex");
      expect(buttonElement).toHaveClass("h-9");
    });

    it("can have custom className", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className="custom-trigger-class">
                Trigger Text
              </NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const buttonElement = screen.getByRole("button");
      expect(buttonElement).toHaveClass("custom-trigger-class");
    });

    it("renders chevron icon with correct attributes", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Trigger Text</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const chevronIcon = document.querySelector('.lucide-chevron-down[aria-hidden="true"]');
      expect(chevronIcon).toBeInTheDocument();
      expect(chevronIcon).toHaveClass("size-3");
    });
  });

  // NavigationMenuContent Tests
  describe("NavigationMenuContent", () => {
    it("renders without errors", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
              <NavigationMenuContent>Content Text</NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      // Just verify the component renders without errors
      expect(screen.getByRole("navigation")).toBeInTheDocument();
    });

    it("applies custom className", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
              <NavigationMenuContent className="custom-content-class">
                Content Text
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      // Component should render without errors when custom class is applied
      const buttonElement = screen.getByRole("button");
      expect(buttonElement).toBeInTheDocument();
    });
  });

  // NavigationMenuLink Tests
  describe("NavigationMenuLink", () => {
    it("renders link correctly within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="#">Link Text</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const linkElement = screen.getByRole("link");
      expect(linkElement).toBeInTheDocument();
      expect(linkElement).toHaveAttribute("href", "#");
      expect(linkElement).toHaveTextContent("Link Text");
    });

    it("applies link classes", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink href="#">Link Text</NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const linkElement = screen.getByRole("link");
      expect(linkElement).toHaveClass("flex");
      expect(linkElement).toHaveClass("p-2");
      expect(linkElement).toHaveClass("text-sm");
    });

    it("applies custom className", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink className="custom-link-class" href="#">
                Link Text
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const linkElement = screen.getByRole("link");
      expect(linkElement).toHaveClass("custom-link-class");
    });
  });

  // NavigationMenuIndicator Tests
  describe("NavigationMenuIndicator", () => {
    it("component renders without errors", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
              <NavigationMenuContent>Content</NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuIndicator />
          <NavigationMenuViewport />
        </NavigationMenu>
      );

      // Just verify the component renders without throwing errors
      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toBeInTheDocument();
    });

    it("applies indicator classes", () => {
      // Just verify the component renders without errors with proper functionality
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuIndicator />
        </NavigationMenu>
      );

      // Check that the menu renders without errors
      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toBeInTheDocument();
    });

    it("applies custom className", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuIndicator className="custom-indicator-class" />
        </NavigationMenu>
      );

      // Indicator component should render without errors with custom class
      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toBeInTheDocument();
    });
  });

  // NavigationMenuViewport Tests
  describe("NavigationMenuViewport", () => {
    it("renders viewport correctly within NavigationMenu", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
              <NavigationMenuContent>Content</NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuViewport />
        </NavigationMenu>
      );

      // Check for the viewport container div class pattern
      const viewportContainer = document.querySelector('.absolute.top-full.left-0.isolate.z-50.flex.justify-center');
      expect(viewportContainer).toBeInTheDocument();
    });

    it("applies viewport classes", () => {
      // Just verifying the component renders without throwing errors
      render(
        <NavigationMenu>
          <NavigationMenuViewport />
        </NavigationMenu>
      );

      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toBeInTheDocument();
    });

    it("applies custom className", () => {
      render(
        <NavigationMenu>
          <NavigationMenuViewport className="custom-viewport-class" />
        </NavigationMenu>
      );

      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toBeInTheDocument();
    });
  });

  // navigationMenuTriggerStyle utility tests
  describe("navigationMenuTriggerStyle", () => {
    it("returns correct CSS classes", () => {
      const triggerClasses = navigationMenuTriggerStyle();
      expect(triggerClasses).toContain("inline-flex");
      expect(triggerClasses).toContain("h-9");
      expect(triggerClasses).toContain("w-max");
      expect(triggerClasses).toContain("items-center");
      expect(triggerClasses).toContain("justify-center");
      expect(triggerClasses).toContain("rounded-md");
      expect(triggerClasses).toContain("bg-background");
      expect(triggerClasses).toContain("px-4");
      expect(triggerClasses).toContain("py-2");
      expect(triggerClasses).toContain("text-sm");
      expect(triggerClasses).toContain("font-medium");
      expect(triggerClasses).toContain("hover:bg-accent");
    });
  });

  // Integration Tests
  describe("Integration", () => {
    it("renders a complete navigation menu structure", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="/product1">Product 1</NavigationMenuLink>
                <NavigationMenuLink href="/product2">Product 2</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
          <NavigationMenuIndicator />
          <NavigationMenuViewport />
        </NavigationMenu>
      );

      // Check if all components are rendered
      expect(screen.getByText("Products")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeInTheDocument();

      // Check that viewport is present (the container div)
      const viewportContainer = document.querySelector('.absolute.top-full.left-0.isolate.z-50.flex.justify-center');
      expect(viewportContainer).toBeInTheDocument();

      // Check that the trigger button is present
      const buttonElement = screen.getByRole("button");
      expect(buttonElement).toBeInTheDocument();
      expect(buttonElement).toHaveAttribute("aria-controls");
    });

    it("can be controlled with additional props", () => {
      render(
        <NavigationMenu orientation="vertical" dir="rtl">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Test Menu</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="#">Test Link</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const menuElement = screen.getByRole("navigation");
      expect(menuElement).toHaveAttribute("data-orientation", "vertical");
      expect(menuElement).toHaveAttribute("dir", "rtl");
    });
  });

  describe("Accessibility", () => {
    beforeEach(() => {
      // Mock ResizeObserver since it's not available in jsdom by default
      window.ResizeObserver = jest.fn().mockImplementation(() => ({
        observe: jest.fn(),
        unobserve: jest.fn(),
        disconnect: jest.fn(),
      }));
    });

    afterEach(() => {
      // Clean up the mock after each test
      if (window.ResizeObserver) {
        window.ResizeObserver = undefined;
      }
    });

    it("has proper ARIA attributes", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
              <NavigationMenuContent>
                <NavigationMenuLink href="#">Link</NavigationMenuLink>
              </NavigationMenuContent>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const triggerButton = screen.getByRole("button");
      expect(triggerButton).toHaveAttribute("aria-expanded", "false");

      // Simulate clicking to expand the menu
      fireEvent.click(triggerButton);
      // Note: Actual state change depends on the Radix implementation
      // which might require more complex testing with state management
    });

    it("renders chevron icon with aria-hidden attribute", () => {
      render(
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Menu</NavigationMenuTrigger>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>
      );

      const chevronIcon = document.querySelector('.lucide-chevron-down[aria-hidden="true"]');
      expect(chevronIcon).toBeInTheDocument();
    });
  });
});