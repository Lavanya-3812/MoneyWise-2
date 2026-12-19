# MoneyWise — Pocket Money & Savings Tracker

**IAIB 2026 | Screening Round — Finance**

MoneyWise is a browser-based personal finance tracker designed for students. It helps users record pocket-money income and expenses, understand spending patterns, manage budgets, and work towards a time-bound savings goal. The application operates without registration, a backend server, or paid services.

## Problem and solution

Students often have limited visibility into where their pocket money goes and how much they need to save for future goals. MoneyWise brings transaction tracking, visual reports, savings planning, and practical insights together in one accessible interface. Its purpose is to develop financial awareness and informed everyday spending habits.

## Application screenshots

The screenshots below show the actual MoneyWise interface using fictional demonstration data.

### Dashboard

The dashboard displays current balance, total income, total expenses, spending by category, and savings progress.

![MoneyWise dashboard, spending breakdown and savings progress](screenshot-dashboard.webp)

### Savings goals and smart insights

The savings planner calculates the outstanding target amount and daily savings needed. Smart insights also highlight recent spending and budget usage.

![MoneyWise savings goal, smart insights and overall monthly limit](screenshot-goals-insights.webp)

### Financial reports and category budgets

The reports display weekly and monthly activity, alongside optional category-specific spending limits.

![MoneyWise weekly and monthly report with category budgets](screenshot-reports-budgets.webp)

### Rewards and MoneyWise Coach

Milestone badges, the no-spend tracker and an interactive rule-based coach make the application engaging while encouraging financial awareness.

![MoneyWise milestones, no-spend tracker and rule-based coach](screenshot-rewards-coach.webp)

## Core features

| Requirement | Implementation |
| --- | --- |
| F1 — Record transactions | Record date, income or expense, category, amount in rupees, and an optional note. Validation rejects missing fields, invalid amounts, and future transaction dates. |
| F2 — Saved history | Transactions, the goal and budget settings are stored in browser localStorage. Records are displayed newest first by transaction date and entry time. |
| F3 — Edit and delete | Transactions can be edited or deleted. Deletion requires confirmation and offers an Undo option. Dashboard totals, charts and insights update automatically. |
| F4 — Search and filtering | Search by note or category and filter records by category and date range. Results include their count and transaction totals. |
| F5 — Dashboard and savings goal | View total income, expenses, balance, category breakdown and savings progress. Create, edit or remove a goal with a target amount and deadline. |
| F6 — Smart alerts | Dynamic messages show the daily savings needed to reach a goal, spending-category share, activity during the past seven days, and budget-limit warnings. |

## Additional features

- **Budget management:** Overall monthly spending limit and independent category-specific limits, with warnings at 80% and 100%.
- **Notifications:** Notification centre and in-app pop-ups for important goal and budget updates.
- **Reports:** Seven-day income and expense chart, weekly summary and monthly financial report.
- **Rewards:** No-spend tracking, progress milestones and achievement badges.
- **MoneyWise Coach:** On-device, rule-based guidance using the user's recorded transactions, budgets and savings goal.
- **Data management:** CSV export, JSON backup and restore, fictional demo data, and clear-data confirmation.
- **Accessibility and interface:** Light and dark modes, responsive layout, larger touch targets and reduced-motion support.

## How MoneyWise calculates results

| Metric | Calculation |
| --- | --- |
| Current balance | Total recorded income − total recorded expenses |
| Goal progress | Available recorded balance, capped at the target amount, ÷ target amount × 100 |
| Remaining target | Target amount − available recorded balance, with a minimum of zero |
| Daily savings requirement | Remaining target ÷ calendar days remaining; displayed to the nearest paisa, rounded up |
| Category share | Category expenses ÷ total recorded expenses × 100 |
| Weekly spending | Recorded expenses from today and the six preceding calendar dates |
| Monthly spending | Recorded expenses in the current calendar month |

The goal calculation uses the non-negative available recorded balance as an estimate; it does not represent a separate account. Expired targets and targets due today have a separate status to avoid division by zero. Displayed percentages are rounded independently. A no-spend day is a day with no expense recorded, not verification of actual spending.

## Running the app

Open [index.html](index.html) in a modern web browser locally, or access the version deployed through a static website host. Select **Try demo data** to explore the functionality using fictional transactions. No installation, registration, account connection, API key or external runtime library is required.

The project is a static web application structured for deployment on GitHub Pages.

## Data privacy and storage

MoneyWise saves data in localStorage on the current browser and website origin. It does not send financial entries to an external server or AI provider. Entries are not automatically shared between devices or browsers. Users can manually transfer their data using JSON backup and restore. Clearing browser storage may remove saved records.

The application is a financial-awareness and tracking tool; it does not connect to bank accounts, process payments or provide investment recommendations.

## Validation and testing

The project includes an automated JavaScript test suite, executed with Node.js:

```bash
node test-moneywise.cjs index.html
```

**Result: 16 automated checks passed.** The tests cover input validation, income and expense totals, goal saving and daily savings calculations, category shares, persistence, editing and deletion with undo, filters, the seven-day reporting window, budget warnings, coaching topics, blocked storage, streak logic, reset and demonstration data.

A JavaScript syntax check and HTML element-ID consistency check were also performed. The automated tests exercise the application's JavaScript handlers using a simulated document and localStorage; they are not a substitute for full browser or device compatibility testing. The screenshots above were captured from the running application.

## Technology stack and AI disclosure

| Tool | Purpose |
| --- | --- |
| HTML5 | Page structure and interactive form controls |
| CSS3 | Visual design, responsive layouts, transitions and themes |
| Vanilla JavaScript | Transaction management, calculations, charts, notifications and other application logic |
| Browser localStorage and Web APIs | Local data persistence, file export/import and interface interactions |
| Node.js | JavaScript syntax validation and automated behavioural tests |
| Python and lxml | Development-file editing and static HTML consistency checks |
| GitHub | Source-code repository |
| GitHub Pages | Intended static deployment platform |
| ChatGPT (OpenAI) | AI-assisted original development, debugging, interface improvements, software testing and documentation |

**ChatGPT was the only AI tool used in the development of MoneyWise.** The MoneyWise Coach uses local rules, not a connected generative AI service. Playwright was attempted as an additional validation tool, but the independent browser launch was unavailable; automated results are reported separately from the real application screenshots.

## Project files

- `index.html` — Standalone application with embedded HTML, CSS and JavaScript.
- `test-moneywise.cjs` — Automated functional test suite.
- `README.md` — Project overview, screenshots, implementation and disclosure.
- `screenshot-*.webp` — Actual application screenshots.
