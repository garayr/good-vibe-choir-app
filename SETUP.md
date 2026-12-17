# Members-only setup guide

This guide connects the app to a private online store for your songs and member list. Until you do it, the app runs in **demo mode**. In demo mode, any email can sign in with the code `123456`, and the placeholder songs show.

## How it works

- Anyone can download the app, but it opens on a sign-in screen.
- A member types their email. If that email is on your member list, they get a 6-digit code by email. They type the code and they're in. There are no passwords to remember or reset.
- Emails that aren't on the list get "That email isn't on the member list". No account is created.
- Sheet music and recordings are kept in a private online store (Supabase), not inside the app. The app only gets short-lived links to each file after a member signs in.
- Members stay signed in on their phone until they tap **Sign out**.

## What you'll need to sign up for

| Service | What it's for | Cost |
| --- | --- | --- |
| **Supabase** (supabase.com) | Member list, song list and the private file store | Free plan: 1 GB of files, 5 GB of downloads a month, 50,000 members. A free project is paused after a week with no activity. Pro is $25 a month and is never paused. |
| **Resend** (resend.com) | Sends the sign-in code emails. Supabase's own email service only sends to your own team, at 2 emails an hour, so it can't be used for members. | Free plan: 3,000 emails a month, 100 a day. That's plenty for sign-ins. |
| **Apple Developer Program** | Publishing on the App Store | $99 a year |
| **Google Play Console** | Publishing on Google Play | $25 once |

Prices were checked in December 2026.

**About the 1 GB of files:** an MP3 practice track is about 3 to 5 MB. So 1 GB is roughly 50 songs with four tracks each, plus their sheet music. If you need more, Supabase Pro includes 100 GB.

**About pausing:** on the free plan, a week with nobody signing in pauses the project (for example over the summer break). You can restart it from the Supabase dashboard with one click. Pro avoids this.

## Step 1: create the Supabase project (about 10 minutes)

1. Sign up at supabase.com and click **New project**. Name it `good-vibe-choir`. Choose the **London** region, and save the database password somewhere safe.
2. When it's ready, open **SQL Editor** and click **New query**. Paste in the whole of `supabase/schema.sql` from this folder and click **Run**. This creates the song tables, a private file store called `music`, and the rules that only members can read them.
3. Go to **Authentication > Sign In / Providers > Email**. Make sure Email is enabled. Turn **off** "Allow new users to sign up". Only people you add can then get in.
4. Go to **Project Settings > API**. You'll need three values from this page in step 4:
   - the Project URL
   - the `anon` `public` key
   - the `service_role` key. This one is **secret**. Never share it, email it or post it in a chat.

## Step 2: set up sending emails with Resend (about 15 minutes)

1. Sign up at resend.com.
2. Add your domain `thegoodvibechoir.com`. Resend shows a few DNS records. Add them in Squarespace under **Domains > thegoodvibechoir.com > DNS settings**. It can take up to an hour for Resend to show the domain as verified.
3. In Resend, create an **API key**.
4. In Supabase, go to **Authentication > Emails > SMTP Settings** and turn on **custom SMTP**. Enter:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: your Resend API key
   - Sender email: for example `hello@thegoodvibechoir.com`
   - Sender name: `The Good Vibe Choir`
5. Still in Supabase **Authentication > Emails**, open the **Magic link** template. Replace its content with:

   ```html
   <h2>Your Good Vibe Choir sign-in code</h2>
   <p>Enter this code in the app:</p>
   <p style="font-size:28px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
   <p>It expires in 1 hour. If you didn't ask for it, you can ignore this email.</p>
   ```

   Set the subject to `Your Good Vibe Choir sign-in code`. The app expects a 6-digit code, which is Supabase's standard. If you change "Email OTP length" in the Email settings, keep it at 6.

## Step 3: add your members

**One at a time:** in Supabase, go to **Authentication > Users > Add user > Create new user**. Enter their email, leave the password empty, and tick **Auto confirm user**.

**All at once:** put one email per line in a file called `members.txt` inside the app folder. A spreadsheet saved as CSV also works. Then run:

```
node scripts/add-members.mjs members.txt
```

To remove someone, open **Authentication > Users**, find them, and choose **Delete user**. They lose access to the music within an hour.

## Step 4: connect the app

1. In the app folder, copy `.env.example` to a new file called `.env`. You can do this in Notepad: open `.env.example`, then **Save As** `.env` with "All files" selected.
2. Fill in the three values from step 1.
3. Restart the app with `npx expo start --tunnel`. The yellow "Demo mode" box on the sign-in screen should be gone.

## Step 5: add songs

1. In Supabase, go to **Storage > music**. Create a folder for each song, using a short id like `dancing-queen`. Upload its files into that folder, for example `sheet.pdf`, `full.mp3`, `high.mp3`, `middle.mp3` and `low.mp3`.
2. Open `supabase/example-song.sql`. Change the id, title and file names to match, and remove any locations that aren't learning the song. Then paste it into **SQL Editor** and click **Run**.
3. In the app, open the location and pull down to refresh, or go back and in again. The song will be there.

You can also add or edit rows directly in **Table Editor** (`songs`, `song_parts` and `location_songs`).

The location ids are `brighton`, `lewes`, `shoreham`, `worthing`, `littlehampton` and `bexhill`.

## Step 6: app store review account

Apple and Google need a way to sign in when they review the app, and they can't receive your emails. So:

1. In Supabase, go to **Authentication > Users > Add user > Create new user**. Use an email like `appreview@thegoodvibechoir.com`, **set a strong password**, and tick **Auto confirm user**.
2. When you submit the app, give the reviewers that email and password, and tell them: *On the sign-in screen, tap "App review sign-in" at the bottom.*
3. After the app is approved, you can change that password in Supabase.

Password sign-in only works for users that have a password, so members can't use it.
