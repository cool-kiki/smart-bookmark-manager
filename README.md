# Smart Bookmark Manager

A production-ready bookmark manager built with Next.js 14, Supabase, and Google OAuth.

## Features

- 🔐 Google OAuth authentication
- 📚 Personal bookmark management
- ⚡ Real-time updates across tabs
- 🎨 Clean, minimal UI
- 🔒 Row Level Security (RLS)
- 📱 Responsive design

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Supabase (Auth + Database + Realtime)
- Tailwind CSS
- Vercel (Deployment)

## 🛠️ Challenges & Solutions

During development, several technical hurdles were encountered and resolved:

### 1. Git Authentication & Remote Management
- **Problem**: Encountered `403 Permission Denied` and `Repository not found` errors when pushing code to GitHub.
- **Solution**: 
  - Identified a mismatch between the local Git credentials (`Krithi01`) and the repository owner (`cool-kiki`). 
  - Resolved by clearing the **Windows Credential Manager** entries and re-authenticating.
  - Handled the `[rejected] (fetch first)` error on new repositories by using a force push to initialize the remote state with local code.

### 2. Real-time Multi-tab Synchronization
- **Problem**: Updating a bookmark in one tab didn't reflect in others without a manual refresh.
- **Solution**: Leveraged **Supabase Realtime** subscriptions. Implemented a `useEffect` hook in the client dashboard to listen for `INSERT`, `UPDATE`, and `DELETE` events on the `bookmarks` table, ensuring the UI stays in sync instantly.

### 3. Secure Data Access (RLS)
- **Problem**: Ensuring users can only see and manage their own bookmarks without complex backend logic.
- **Solution**: Implemented **Supabase Row Level Security (RLS)** policies. This offloads the authorization logic to the database level, ensuring that even if a user tries to access another's ID, the database rejects the request based on the `auth.uid()`.

### 4. Metadata Scraping
- **Problem**: Automatically fetching website titles when a user adds a URL.
- **Solution**: Created a Next.js **Route Handler** (`/api/metadata`) that fetches the target HTML and extracts the `<title>` tag on the server side to avoid CORS issues.

## Getting Started

### Prerequisites

- Node.js 18+ installed
- A Supabase account
- A Google Cloud Console project (for OAuth)

### 1. Supabase Setup

#### Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in project details and create

#### Create the Database Table

Run this SQL in the Supabase SQL Editor:

```sql
-- Create bookmarks table
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  title TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

-- Create RLS Policies
-- Users can read only their own bookmarks
CREATE POLICY "Users can view own bookmarks"
  ON bookmarks
  FOR SELECT
  USING (auth.uid() = user_id);

-- Users can insert only their own bookmarks
CREATE POLICY "Users can insert own bookmarks"
  ON bookmarks
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can delete only their own bookmarks
CREATE POLICY "Users can delete own bookmarks"
  ON bookmarks
  FOR DELETE
  USING (auth.uid() = user_id);

-- Enable Realtime
ALTER PUBLICATION supabase_realtime ADD TABLE bookmarks;
```

#### Setup Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select existing
3. Enable Google+ API
4. Go to "Credentials" → "Create Credentials" → "OAuth 2.0 Client ID"
5. Configure OAuth consent screen if needed
6. Application type: "Web application"
7. Add authorized redirect URIs:
   - `https://your-project-id.supabase.co/auth/v1/callback`
   - `http://localhost:3000/auth/callback` (for local development)
8. Copy the Client ID and Client Secret

9. In Supabase Dashboard:
   - Go to Authentication → Providers
   - Enable Google
   - Paste Client ID and Client Secret
   - Save

### 2. Local Development Setup

Clone and install dependencies:

```bash
cd smart-bookmark-manager
npm install
```

Create `.env.local` file in the root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Get these values from Supabase Dashboard → Project Settings → API

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 3. Vercel Deployment

#### Deploy to Vercel

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "New Project"
4. Import your repository
5. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click "Deploy"

#### Update Google OAuth Redirect URIs

After deployment, add your Vercel URL to Google OAuth:
- `https://your-app.vercel.app/auth/callback`

## Project Structure

```
smart-bookmark-manager/
├── app/
│   ├── auth/
│   │   ├── callback/
│   │   │   └── route.ts          # OAuth callback handler
│   │   └── auth-code-error/
│   │       └── page.tsx           # Error page
│   ├── dashboard/
│   │   ├── page.tsx               # Dashboard server component
│   │   └── DashboardClient.tsx   # Dashboard client component
│   ├── login/
│   │   └── page.tsx               # Login page
│   └── page.tsx                   # Home (redirects to login)
├── components/
│   ├── BookmarkForm.tsx           # Add bookmark form
│   └── BookmarkList.tsx           # Bookmarks display
├── lib/
│   └── supabase/
│       ├── client.ts              # Client-side Supabase
│       ├── server.ts              # Server-side Supabase
│       └── middleware.ts          # Auth middleware helper
├── types/
│   └── database.ts                # TypeScript types
├── middleware.ts                  # Route protection
└── env.example                    # Environment template
```

## Features Explained

### Authentication
- Google-only OAuth login
- Protected routes via middleware
- Auto-redirect based on auth state

### Row Level Security
- Users can only see/modify their own bookmarks
- Enforced at database level
- Secure by default

### Realtime Updates
- Changes sync instantly across tabs
- Uses Supabase Realtime subscriptions
- No polling required

### Error Handling
- Form validation
- Network error handling
- User-friendly error messages

## Security Notes

- Never commit `.env.local` to git
- RLS policies protect data at database level
- OAuth tokens managed by Supabase
- HTTPS required in production

## License

MIT
