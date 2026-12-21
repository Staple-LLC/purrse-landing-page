import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import App from "./src/App.tsx";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "prerender-home",
      apply: "build",
      transformIndexHtml(html, context) {
        if (context.path !== "/index.html") return;
        // Deliver the full page to crawlers and let React hydrate it on the client.
        const root = '<div id="root"></div>';
        if (!html.includes(root))
          throw new Error("Missing homepage prerender target");
        const content = renderToString(createElement(App));
        return html.replace(root, () => `<div id="root">${content}</div>`);
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        home: "index.html",
        budget: "monthly-budget-planner/index.html",
        spend: "daily-expense-tracker/index.html",
        save: "savings-goal-calculator/index.html",
        privacy: "privacy/index.html",
        terms: "terms/index.html",
      },
    },
  },
});
