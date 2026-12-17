import { render, screen } from "@testing-library/react";
import { ChakraProvider, defaultSystem } from "@chakra-ui/react";
import { it, expect } from "vitest";
import App from "../../src/App";

it("renders the title and get-started pill", () => {
  render(
    <ChakraProvider value={defaultSystem}>
      <App />
    </ChakraProvider>,
  );
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("__APP_TITLE__");
  expect(screen.getByText("Get started")).toBeTruthy();
});
