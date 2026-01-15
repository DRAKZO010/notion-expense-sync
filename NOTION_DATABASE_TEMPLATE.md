# Notion Database Template (Expenses)

Create a new database in Notion named "Expenses" with the following properties:

- Name (Title)
- Amount (Number)
- Date (Date)
- Category (Select) — add options: Food, Shopping, Transport, Bills, Income, Groceries, Payments, Bank, Travel, Entertainment, Investment, Uncategorized
- Merchant (Rich Text)
- Payment Method (Select) — options: UPI, Card, Cash
- Status (Select) — options: Pending, Reviewed, Synced, Rejected
- Notes (Rich Text)

Once created, copy the Database ID (found in the URL when you open the database) and save it with the API token using POST /api/notion/save-db { userId, databaseId }.
