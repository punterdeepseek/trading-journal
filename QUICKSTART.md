# Trading Journal - Quick Start Guide

Welcome to your Trading Journal! Follow these steps to get started.

## Prerequisites
- Node.js 18+ installed
- A Supabase account (free)
- A Vercel account for deployment (optional, free)

## Quick Start

### 1. Set Up Supabase (5 minutes)

1. Go to https://supabase.com and create an account
2. Click "New Project"
3. Fill in:
   - Name: `trading-journal` (or any name you like)
   - Database Password: (create a strong password)
   - Region: Choose closest to you
   - Click "Create new project"

4. Wait 2-3 minutes for setup to complete

5. Once ready, go to "SQL Editor" (left sidebar)
6. Copy ALL the contents from `database/schema.sql` in this folder
7. Paste into the SQL Editor
8. Click "RUN" button (bottom right)
9. You should see "Success. No rows returned"

10. Go to Settings > API (left sidebar)
11. Copy these two values:
    - **Project URL** (under "Project Configuration")
    - **anon public** key (under "Project API keys")

### 2. Configure Your App (1 minute)

1. In this folder (`c:\trading journal`), create a new file named `.env.local`
2. Add these two lines (replace with YOUR values from step 1.11):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-long-key-here
```

3. Save the file

### 3. Start the App (1 minute)

Open PowerShell in this folder and run:

```powershell
npm run dev
```

Wait 10 seconds, then open your browser to:
```
http://localhost:3000
```

You should see your Trading Journal dashboard!

### 4. Upload Your First PDF

1. Download a Performance Report PDF from Tradovate
2. Drag and drop it into the upload zone
3. Watch the magic happen! ✨

---

## Testing the App

### Test Deduplication
1. Upload the same PDF twice
2. The second upload should show "0 new trades (X duplicates skipped)"
3. Check your dashboard - no duplicate trades!

### Test on Mobile
1. Find your PC's IP address:
   ```powershell
   ipconfig
   ```
   Look for "IPv4 Address" (e.g., 192.168.1.5)

2. On your phone's browser, visit:
   ```
   http://YOUR-IP:3000
   ```
   (Replace YOUR-IP with the number from step 1)

3. Try uploading a PDF from your phone

---

## Deploy to Production (Optional)

1. Install Vercel CLI:
   ```powershell
   npm install -g vercel
   ```

2. Deploy:
   ```powershell
   vercel
   ```

3. Follow the prompts:
   - "Set up and deploy?" → Yes
   - Link to existing project? → No
   - Project name? → trading-journal
   - Which directory? → ./ (press Enter)
   - Want to override settings? → No

4. When asked for environment variables:
   - Add `NEXT_PUBLIC_SUPABASE_URL`
   - Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`

5. Wait 2 minutes... Done! You'll get a URL like:
   ```
   https://trading-journal-xxx.vercel.app
   ```

Now you can access your journal from anywhere!

---

## Troubleshooting

### "Module not found" errors
Run: `npm install`

### "Cannot find package.json"
Make sure you're in the correct folder: `c:\trading journal`

### PDF not parsing
The PDF parser is configured for Tradovate reports. If your format is different, you'll need to adjust `lib/parse-pdf.ts`. Feel free to ask for help!

### Database connection errors
- Check that `.env.local` exists
- Verify your Supabase URL and key are correct
- Make sure your Supabase project is active

### Build failures
Run: `npm run build` to see detailed errors

---

## Need Help?

Check the detailed guide in `README.md` or the walkthrough in the artifacts folder.

---

**Happy Trading! 📈💰**
