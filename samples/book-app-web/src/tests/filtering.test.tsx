import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App, { filterBooks, type BookFiltersState } from "../App";
import { books } from "../data/books";

const defaultFilters: BookFiltersState = {
  searchTerm: "",
  selectedGenre: "all",
  readingStatus: "all"
};

describe("filterBooks", () => {
  it("matches title and author searches without depending on letter case", () => {
    const results = filterBooks(books, {
      ...defaultFilters,
      searchTerm: "hobbit"
    });

    expect(results.map((book) => book.title)).toEqual(["The Hobbit"]);
  });

  it("filters by genre and reading status together", () => {
    const results = filterBooks(books, {
      ...defaultFilters,
      selectedGenre: "Fantasy",
      readingStatus: "unread"
    });

    expect(results.map((book) => book.title)).toEqual(["The Night Circus"]);
  });
});

describe("search result count", () => {
  afterEach(cleanup);

  it("uses singular for one result and plural for multiple or no results", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("heading", { name: "12 books shown" })).toBeTruthy();

    const search = screen.getByRole("searchbox", { name: "Search" });
    await user.type(search, "hobbit");
    expect(screen.getByRole("heading", { name: "1 book shown" })).toBeTruthy();

    await user.clear(search);
    expect(screen.getByRole("heading", { name: "12 books shown" })).toBeTruthy();

    await user.type(search, "no matching title");
    expect(screen.getByRole("heading", { name: "0 books shown" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain(
      "Try a different search term, genre, or reading status."
    );
  });
});
