# Clicks for the owner: accounts of the Nova app

For Refael. No code. About 10 minutes. Nothing here was clicked by an agent.

The app works without any of this. These clicks are only for the grown-up account
(the Account tab, today behind `?account=1`).

Honest note: the menus of Lovable and of Supabase change often. Where a name below does not match
what you see, the menu may be named slightly differently. Look for the nearest name. Do not guess a
setting that is not listed here.

## Before you start

The database files in `tools/app/db/` must be in the live database first. The lead agent does that,
not you. Ask "are the nova_app files applied?" and go on when the answer is yes.

## Part 1. Check how grown-ups sign in

Where: your Lovable project `refael-ai-flow`. Open the **Cloud** view of the project, then **Users**,
then the settings of sign-in (a gear, or a button like "Auth settings"; the menu may be named
slightly differently).

If you use the Supabase dashboard instead: **Authentication**, then **Sign In / Providers**
(the menu may be named slightly differently).

Check these three things:

1. **Email** sign-in is ON.
2. **Confirm email** is ON (a new account must open a link in a mail before it can sign in).
3. Every other way to sign in is OFF: Google, Apple, Facebook, phone, anonymous and so on.
   The app offers only email. Nothing else should be open.

If one of them is different, change it and save.

## Part 2. Allow the email link to come back to the app

The email link must return to the app. The sign-in service only returns to addresses it knows.

Where in the Supabase dashboard: **Authentication**, then **URL Configuration**, then
**Redirect URLs**, then **Add URL**. In Lovable Cloud this may sit in the same sign-in settings as
in part 1, or it may not be shown at all (the menu may be named slightly differently).

Add these two lines, exactly:

```
https://refael-ai-flow.lovable.app/app/
https://refael-ai-flow.lovable.app/app/?account=1
```

If the box accepts a star pattern, this one line covers both:

```
https://refael-ai-flow.lovable.app/app/**
```

Also look at the field **Site URL** on the same page. It should be
`https://refael-ai-flow.lovable.app`. Do not change it if it already is.

If you cannot find any place for these addresses: go on to part 3 anyway. When the Site URL is the
same site, the link often returns correctly with no extra line. Part 3 shows if it does.

## Part 3. Make the first real account (your own)

1. On your phone or laptop open `https://refael-ai-flow.lovable.app/app/?account=1`.
2. Tap **Grown-ups** and solve the sum.
3. Open the **Account** tab. Read the words about what is stored.
4. Type your own email. Choose "send me a link" (or email and password).
5. Open your mail. The mail may take a minute and may sit in spam. Tap the link.
6. You should land back in the app, on the address that starts with
   `https://refael-ai-flow.lovable.app/app/`, and see your email as signed in.
7. Say yes to storing. If the app asks "Add the play on this phone to your account?", choose.
8. The Account tab should then say that the play is saved to your account.

## If something goes wrong

| What you see | What it means | What to do |
|---|---|---|
| After the link you land on the main site, not in the app | The app's address is not allowed as a return address | Part 2. If there is no place for it, tell the agent |
| "This email link is too old or was used already" | The link was opened twice, or a mail program opened it before you | Ask for a new link and tap it once |
| No mail arrives | The built-in sender of the sign-in service sends only a few mails an hour | Wait an hour and try once more. A real sender is in PLAN-APP part 13 |
| "The email or the password is not right" right after making the account | The link in the mail was not opened yet | Open the link first |
| "Saving to the account did not work" | The database files are not applied, or no internet | Tell the agent what the Account tab says |

## Part 4. Tell us

Write "the account works" or what you saw. Then the `?account=1` flag can come off.

## To undo

In the app: **Grown-ups**, **Your data**, **Delete everything**, "this phone and the account".
That removes every row and the account itself. You can make it again any time.
