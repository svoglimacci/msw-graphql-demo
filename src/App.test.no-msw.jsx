import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import App from "./App.jsx";

// Example 1: Mocking fetch globally
describe("App Component - Without MSW (Global fetch mock)", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("fetches character successfully with mocked fetch", async () => {
    // Mock the global fetch function
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: {
              allPeople: {
                people: [{ name: "Luke Skywalker" }, { name: "Princess Leia" }],
              },
            },
          }),
      })
    );

    render(<App />);

    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Wait for character to be displayed
    await waitFor(() => {
      const character = screen.queryByText(/luke skywalker|princess leia/i);
      expect(character).toBeInTheDocument();
    });

    // Verify fetch was called with correct parameters
    expect(global.fetch).toHaveBeenCalledWith(
      "https://swapi-graphql.netlify.app/.netlify/functions/graphql",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: expect.stringContaining("GetAllPeople"),
      }
    );
  });

  it("handles API errors with mocked fetch rejection", async () => {
    // Mock fetch to reject
    global.fetch = vi.fn(() => Promise.reject(new Error("Network error")));

    render(<App />);

    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Wait for error to be displayed
    await waitFor(() => {
      expect(screen.getByText("Error: Network error")).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("handles API error response with mocked fetch", async () => {
    // Mock fetch to return error response
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            data: null,
            errors: [{ message: "GraphQL validation error" }],
          }),
      })
    );

    render(<App />);

    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Wait for error to be displayed
    await waitFor(() => {
      expect(
        screen.getByText("Error: GraphQL validation error")
      ).toBeInTheDocument();
    });
  });
});

// Example 2: Using vi.spyOn to mock fetch
describe("App Component - Without MSW (vi.spyOn approach)", () => {
  let fetchSpy;

  beforeEach(() => {
    fetchSpy = vi.spyOn(global, "fetch");
  });

  afterEach(() => {
    fetchSpy.mockRestore();
  });

  it("mocks successful API response using vi.spyOn", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          allPeople: {
            people: [{ name: "Obi-Wan Kenobi" }, { name: "Yoda" }],
          },
        },
      }),
    });

    render(<App />);

    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    await waitFor(() => {
      const character = screen.queryByText(/obi-wan kenobi|yoda/i);
      expect(character).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledOnce();
  });

  it("can verify exact fetch call parameters", async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          allPeople: {
            people: [{ name: "Han Solo" }],
          },
        },
      }),
    });

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /click me!/i }));

    await waitFor(() => {
      expect(screen.getByText("Han Solo")).toBeInTheDocument();
    });

    // Detailed verification of the fetch call
    expect(fetchSpy).toHaveBeenCalledWith(
      "https://swapi-graphql.netlify.app/.netlify/functions/graphql",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
        body: expect.stringContaining("query GetAllPeople"),
      })
    );
  });
});

// Example 3: Testing with actual API calls (integration testing)
describe("App Component - Without MSW (Real API calls)", () => {
  // Note: These tests will make actual HTTP requests
  // Only use this approach for integration tests or when you want to test against real APIs

  it.skip("makes real API call (skipped by default)", async () => {
    // This test is skipped by default to avoid making real API calls during regular test runs
    // Remove .skip to enable real API testing

    render(<App />);

    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Wait longer for real API response
    await waitFor(
      () => {
        // Check if any character name appears (since we don't know which one will be returned)
        const characterElements = screen.queryAllByText(/^[A-Za-z\s-]+$/);
        const hasCharacterName = characterElements.some(
          (el) =>
            el.textContent &&
            el.textContent.length > 3 &&
            el.textContent !== "Character Fetcher"
        );
        expect(hasCharacterName).toBe(true);
      },
      { timeout: 10000 }
    ); // 10 second timeout for real API
  });
});

// Example 4: Mocking with custom fetch implementation
describe("App Component - Without MSW (Custom fetch mock)", () => {
  const createMockFetch = (response) => {
    return vi.fn().mockImplementation(() => {
      if (response instanceof Error) {
        return Promise.reject(response);
      }
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(response),
      });
    });
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("uses custom mock fetch factory for success", async () => {
    const mockResponse = {
      data: {
        allPeople: {
          people: [{ name: "Chewbacca" }, { name: "R2-D2" }],
        },
      },
    };

    global.fetch = createMockFetch(mockResponse);

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /click me!/i }));

    await waitFor(() => {
      const character = screen.queryByText(/chewbacca|r2-d2/i);
      expect(character).toBeInTheDocument();
    });
  });

  it("uses custom mock fetch factory for error", async () => {
    global.fetch = createMockFetch(new Error("Connection timeout"));

    render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /click me!/i }));

    await waitFor(() => {
      expect(screen.getByText("Error: Connection timeout")).toBeInTheDocument();
    });
  });
});
