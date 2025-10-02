import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, it } from "vitest";
import App from "./App.jsx";
import { handlers } from "./handlers.js";

// Setup MSW server
const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("App Component", () => {
  it("renders initial state and fetches character successfully", async () => {
    render(<App />);

    // Check initial render
    expect(screen.getByText("Character Fetcher")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /click me!/i })
    ).toBeInTheDocument();

    // Check that no character or error is displayed initially
    expect(
      screen.queryByText(/luke skywalker|darth vader/i)
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/error:/i)).not.toBeInTheDocument();

    // Click the button to fetch a character
    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Check loading state
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(button).toBeDisabled();

    // Wait for character to be fetched and displayed
    await waitFor(() => {
      const character = screen.queryByText(/luke skywalker|darth vader/i);
      expect(character).toBeInTheDocument();
    });

    // Check that loading state is cleared
    expect(screen.getByText("Click me!")).toBeInTheDocument();
    expect(button).not.toBeDisabled();

    // Check that wiki link is present
    const wikiLink = screen.getByRole("link", {
      name: /view on star wars wiki/i,
    });
    expect(wikiLink).toBeInTheDocument();
    expect(wikiLink).toHaveAttribute("target", "_blank");
  });

  it("handles API errors gracefully", async () => {
    // Mock the server to return an error response
    server.use(
      http.post(
        "https://swapi-graphql.netlify.app/.netlify/functions/graphql",
        () => {
          return HttpResponse.json({
            data: null,
            errors: [{ message: "Something went wrong with the API" }],
          });
        }
      )
    );

    render(<App />);

    // Click the button to trigger the API call
    const button = screen.getByRole("button", { name: /click me!/i });
    fireEvent.click(button);

    // Check loading state
    expect(screen.getByText("Loading...")).toBeInTheDocument();
    expect(button).toBeDisabled();

    // Wait for error to be displayed
    await waitFor(() => {
      expect(
        screen.getByText("Error: Something went wrong with the API")
      ).toBeInTheDocument();
    });

    // Check that loading state is cleared
    expect(screen.getByText("Click me!")).toBeInTheDocument();
    expect(button).not.toBeDisabled();

    // Ensure no character is displayed when there's an error
    expect(
      screen.queryByText(/luke skywalker|darth vader/i)
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /view on star wars wiki/i })
    ).not.toBeInTheDocument();
  });
});
