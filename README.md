# Trading Journal

A personal trading journal web application with intelligent PDF parsing, smart deduplication, and comprehensive analytics dashboard.

## Features

- 🎯 **Drag & Drop PDF Upload** - Simply drop your Tradovate Performance Report and let the app handle the rest
- 🔄 **Smart Deduplication** - Upload the same or overlapping reports without creating duplicates
- 📊 **Live Metrics** - Track Net P&L, Win Rate, Profit Factor, and Total Trades
- 📈 **Equity Curve** - Visualize your trading performance over time
- 📅 **Calendar View** - See profitable (green) and losing (red) days at a glance
- 📱 **Cross-Platform** - Fully responsive design for PC and mobile access
- 💰 **$0 Cost** - Runs entirely on free-tier infrastructure

## Tech Stack

- **Frontend**: Next.js 14 (React, TypeScript)
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel
- **PDF Parsing**: pdf-parse
- **Charts**: Recharts
- **Styling**: Vanilla CSS with glassmorphic design

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Wait for the project to be provisioned
4. Go to **Settings** > **API** and copy:
   - Project URL
   - Anon/Public Key

### 2. Set Up the Database

1. In your Supabase project, go to **SQL Editor**
2. Open the file `database/schema.sql` from this project
3. Copy and paste the SQL into the editor
4. Click **RUN** to create the tables

### 3. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Edit `.env.local` and add your Supabase credentials:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel (Free)

### Option 1: Deploy via Vercel Dashboard

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and sign up with GitHub
3. Click **New Project**
4. Import your `trading-journal` repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click **Deploy**

### Option 2: Deploy via Vercel CLI

```bash
npm install -g vercel
vercel login
vercel
```

Follow the prompts and add your environment variables when asked.

## Usage

1. **Download your Tradovate Performance Report** as a PDF
2. **Open the app** on your PC or phone
3. **Drag and drop** the PDF into the upload zone (or click to browse)
4. **Watch the magic happen** - trades are automatically parsed and added to your dashboard
5. **Upload anytime** - even if you upload the same report multiple times, duplicates are automatically detected and skipped

## PDF Format Notes

The app includes two parsing strategies:

1. **Pattern-based parser** - Looks for common trading report patterns
2. **Tabular parser** - Extracts data from table-like structures

If your PDF format is not recognized, you may need to adjust the parsing logic in `lib/parse-pdf.ts`. The current implementation is designed for Tradovate reports but can be adapted to other brokers.

## Customization

### Adjusting PDF Parsing

Edit `lib/parse-pdf.ts` to match your specific PDF format. The file includes detailed comments explaining the parsing logic.

### Changing Colors

Edit `app/globals.css` and modify the CSS variables under `:root`:

```css
:root {
  --accent-primary: #00d4ff;  /* Change primary color */
  --accent-secondary: #9333ea; /* Change secondary color */
  /* ... more variables */
}
```

### Adding Authentication

To restrict access to only you:

1. Enable Supabase Auth in your project
2. Update RLS policies in `database/schema.sql`
3. Add sign-in UI using Supabase Auth components

## Troubleshooting

### PDF not parsing correctly

- Check the console for error messages
- Verify the PDF is a valid Tradovate Performance Report
- You may need to adjust regex patterns in `lib/parse-pdf.ts`

### Database connection errors

- Verify your `.env.local` has correct Supabase credentials
- Check that the Supabase project is running
- Ensure RLS policies are set correctly

### Deployment issues

- Make sure environment variables are set in Vercel
- Check build logs for errors
- Verify Node.js version compatibility (use Node 18+)

## Free Tier Limits

- **Supabase**: 500MB storage, 2GB bandwidth/month
- **Vercel**: 100GB bandwidth/month, unlimited builds

These limits should be more than enough for personal use!

## License

MIT - Feel free to use and modify for your own trading journal.

## Contributing

This is a personal project, but suggestions and improvements are welcome via issues and pull requests.

---

**Happy Trading! 📈**
