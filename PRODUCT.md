# Product Specifications

## Purpose

Anywhere Fitness encourages healthy living by combining a fitness community with simple workout tracking. It was built for the Code Overflow 2023 hackathon, which asked how technology could encourage and promote healthy living, and placed third.

## Users

- People who want to share their fitness journey with others.
- People who want to plan gym workouts and personal fitness goals.

## Core Features

- **Accounts**: Users register with a name, username, email, and password, then sign in with their username. Sessions are stored in D1 and kept in an HTTP-only cookie. See [`src/lib/auth.server.ts`](src/lib/auth.server.ts).
- **Community Feed**: The home page lists posts with a message and an optional photo, newest first, 20 at a time. Authors can delete their own posts.
- **Advertisements**: Users publish listings with a title and description, listed like posts. Authors can delete their own listings.
- **Tracking**: The track page shows a map and lets users pick an activity, shown beside it, from [`src/lib/data/activities.json`](src/lib/data/activities.json). The choice stays in the address, so a reload keeps it.
- **Gym Workouts**: Users build a workout list from exercises in [`src/lib/data/workouts.json`](src/lib/data/workouts.json), grouped by muscle group with linked videos and a search. A workout named after one of them keeps its video, and the list also shows its notes. It is saved to their profile.
- **Goals**: Users add, edit, complete, reopen, and delete personal goals, saved to their profile. Completed goals stay in a list of their own with the day they were completed.
- **Settings**: Users change their name and avatar, choose a light, dark, or automatic appearance, and sign out. The appearance is saved in the browser.
- **About**: Explains what the app is, what is missing, and who can see what. It opens without an account.
- **Uploads**: Avatars and post photos are JPEG, PNG, WebP, or GIF images of up to 10 MB, stored in R2 and served from `/api/files/` with a sandboxed content security policy. Older files in other formats are still served, but an SVG or a file that is not an image never opens as a page. See [0006](docs/decisions/0006-remove-photo-metadata.md).

## Privacy

- Every signed-in user can see posts and advertisements with their author's name, username, and avatar.
- Only the user can see their email, goals, and gym workouts. The API answers no request for them from anyone else.
- The app never asks for the visitor's location, and the permissions policy blocks it. The map always opens at the same place, Nanyang Polytechnic.
- The location and camera details saved in a photo are removed before anyone else can load it.

## Scope

- Post and advertisement responses never expose author email addresses.
- Music and heart rate monitor actions on the track page, the rest timer, likes, comments, sharing, joining, editing a post or advertisement, and changing an email or password are not implemented. Their buttons say so.
- Achievements, notifications, and profile statistics show static placeholder content, and each says so.
- Copy never claims users, reviews, contact details, or a history the project does not have.
- Activity tracking does not record routes, distance, or time.
