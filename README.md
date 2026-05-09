# AkuntansiGo Web

AkuntansiGo is a modern, responsive web application designed for personal and small business accounting. Built with React, Vite, and Tailwind CSS, and powered by a Supabase backend, it provides a comprehensive suite of tools for tracking income and expenses, visualizing financial trends, and generating professional reports.

## Features

### 1. Authentication & Security
- **Supabase Auth**: Secure user authentication (Sign In / Sign Out).
- **Row-Level Security (RLS)**: Data is protected at the database level, ensuring users can only access their own categories and transactions.

### 2. Dashboard & Data Visualization
An interactive overview page featuring dynamic charts powered by `recharts`:
- **Income vs Expenses (Bar Chart)**: A grouped bar chart comparing total income and expenses per month, allowing users to easily spot surpluses and deficits.
- **Expenses by Category (Donut Chart)**: Visualizes spending distribution for the current month. Top categories are highlighted with distinct colors, while smaller categories are grouped into an "Others" slice.
- **Balance Trend (Line Chart)**: Tracks the cumulative financial balance over time, rising with income and falling with expenses to show overall financial health.

### 3. Categories Management
- **CRUD Operations**: Create, read, update, and delete custom categories for classifying transactions.
- **Enhanced Navigation**: Features an integrated search bar to quickly find categories by name or description, and client-side pagination for organized data display.

### 4. Transactions Management
- **Comprehensive Tracking**: Record income and expense transactions with date, amount, category, and multi-line descriptions.
- **Advanced Filtering**: Filter transactions by type (income/expense), specific category, date ranges, and search by description.
- **Real-time Summaries**: The interface dynamically calculates and displays total income, total expense, and current balance based on the active filters.
- **Pagination**: Efficiently browse through large numbers of transactions.

### 5. Professional Reporting & Export
- **Excel Export**: Download transaction data as `.xlsx` files complete with auto-sized columns and embedded summary calculations (Income, Expense, Balance).
- **PDF Export with Custom Letterhead**: Generate professional PDF reports. Users can configure a custom letterhead (including a logo, company name, and address) and view a live `iframe` preview before downloading. Settings are saved to `localStorage` for future use.

### 6. Internationalization (i18n)
- **Bilingual Support**: Fully localized in English (`en-US`) and Bahasa Indonesia (`id-ID`).
- Context-aware formatting for dates and currency (e.g., proper IDR formatting).

### 7. UI/UX Enhancements
- **Accessible Design**: The UI features an increased base font size and scaled-up components (buttons, inputs, tables, dialogs) for improved readability and accessibility.
- **Modern Components**: Built using `shadcn/ui` and Tailwind CSS v4, providing a clean, consistent, and premium aesthetic.

## Tech Stack

- **Frontend Framework**: React 18 + Vite
- **Styling**: Tailwind CSS v4 + `shadcn/ui`
- **Backend & Auth**: Supabase
- **Charts**: Recharts
- **Export Libraries**: `xlsx` (SheetJS), `jspdf`, `jspdf-autotable`, `html2canvas`
- **Icons**: Lucide React
- **Notifications**: Sonner

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- A Supabase project

### Environment Setup
Create a `.env` file in the root directory and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
```

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Database Schema

The application relies on the following primary tables in Supabase:
- `categories`: Stores user-defined categories (id, user_id, name, description).
- `transactions`: Stores financial records (id, user_id, type, amount, date, description, category_id).

Make sure to apply the initial schema migrations found in `supabase/migrations/` to set up the tables and RLS policies correctly.
