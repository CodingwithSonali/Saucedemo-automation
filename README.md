# SauceDemo Test Automation Framework

End-to-end UI and API test automation framework built with **Playwright** and **TypeScript**. It automates the SauceDemo e-commerce site (login, product list, cart, checkout) and tests a REST API (JSONPlaceholder), covering both **positive** and **negative** scenarios.

## Highlights

- 86 test cases (152 executions across Chromium and Firefox), tagged `@positive`, `@negative` and `@smoke`
- Page Object Model with custom Playwright fixtures
- Data-driven tests using JSON files
- API tests for GET, POST, PUT, PATCH and DELETE, including 404 and empty-result cases
- GitHub Actions CI pipeline with HTML report, screenshots, videos and traces on failure

## Tech stack

Playwright, TypeScript, Node.js, GitHub Actions
