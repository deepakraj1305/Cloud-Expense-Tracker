# Cloud Expense Tracker

A modern React + TypeScript cloud expense management dashboard for recording, filtering, visualizing, and analyzing personal or project expenses.

## Features

- Dashboard with income, expenses, balance, and savings rate
- Expense and income transaction management
- Search and filter transactions
- Category-based expense analysis
- Spending trend visualization
- Responsive React interface
- Supabase database integration
- Clean Vite + TypeScript architecture

## Tech Stack

- React 18
- TypeScript
- Vite
- Tailwind CSS
- Lucide React
- Supabase
- Recharts / chart components

## Project Structure

```text
Cloud-Expense-Tracker/
├── src/
│   ├── components/
│   ├── lib/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   └── migrations/
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Run Locally

### 1. Install dependencies

```bash
npm install
```

### 2. Configure Supabase

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Never commit `.env` or Supabase secrets to GitHub.

### 3. Start development server

```bash
npm run dev
```

Open the local URL shown by Vite, normally:

```text
http://localhost:5173
```

### 4. Production build

```bash
npm run build
```

## Deployment

This project can be deployed as a Vite frontend on Vercel, Netlify, or similar platforms.

For Vercel, the repository root is the project root and the default Vite settings are:

- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`
- Install Command: `npm install`

Add the required `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables in the deployment platform.

## Database

The Supabase migration in `supabase/migrations/` creates the application expense table. Run the migration in your Supabase project before using the application.

## License

This project is intended for educational and portfolio use.
