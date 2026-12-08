# School Finder

I want to build a school discovery and admission inquiry platform, modeled after a food delivery app (like Swiggy) but for educational institutions.

> **Project Goal:** Create a clean, user-friendly interface where parents can search for schools, view their class offerings/availability, and see a detailed breakdown of the fee structure before applying.

> **Data Structure (Please design the database schema for this):**

>  1. **Schools:** Name, location, description, rating, and image.

>  2. **Classes:** Linked to a School. Fields: Grade level (e.g., Grade 1), total capacity, and remaining admissions for the current year.

>  3. **Fees:** Linked to a Class. Fields: Academic fee, sports fee, extracurricular fee, transport fee, and field trip/picnic fee.

> **Core User Journey:**

>  1. **Homepage:** Displays a search bar and a grid list of schools (like restaurant cards). Each card shows the school name, location, and rating.

>  2. **School Details Page:** When a user clicks a school, show details and a list of available classes. For each class, show the 'seats remaining' badge.

>  3. **Class Details Page:** When a user clicks a class, open a detailed modal or page displaying the itemized fee breakdown (Academic, Sports, Extracurricular, Transport, Trips) and a total sum. Include an 'Inquire/Apply' button.

> **Design Requirements:**

>  * Clean, modern, and trustworthy aesthetic suitable for education.

>  * Mobile-responsive design (mobile-first approach).

>  * Use a light, academic color palette (e.g., navy blue, soft white, and accents of forest green).

> Please start by setting up the database schema and the main homepage grid. Once that is ready, I will ask you to build the sub-pages."

> 

### Pro-Tips for Success in Lovable

 * **Iterate, Don't Build All at Once:** Notice I told the AI to "start by setting up the database schema and the homepage." Lovable works best when you build the "Foundation" first, then add "Features" (like the Fee breakdown) in subsequent prompts.

 * **Visualizing the Flow:** To understand how these components link together—from the list of schools to the specific fee details—it can be helpful to view the hierarchy of data.

 * **Use "Plan Mode":** Before Lovable starts writing massive amounts of code, use the **"Plan"** feature in the interface. This allows you to verify that the AI correctly understands how the "Schools," "Classes," and "Fees" tables should connect before it spends time generating the UI.

 * **Refining:** After the initial build, if the fee layout looks cluttered, you can send a follow-up prompt: *"Can you make the fee section a summary card with an accordion layout to keep it clean?"*

To make sure I provide the most relevant advice for your next step, are you planning to add a payment gateway for these fees, or is this primarily for lead generation and inquiries?

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://school-snap-explore.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e6a86d89-927b-4f22-a305-52a6eaf55953).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```


## Deploying to Vercel

1. Push this repo to GitHub and import it in Vercel (no framework preset needed; `vercel.json` handles it).
2. Add the environment variables listed in `.env.example` (especially `SUPABASE_SERVICE_ROLE_KEY`).
3. In Supabase -> Authentication -> URL Configuration, add your Vercel domain to **Site URL** and **Redirect URLs**.
4. For Google sign-in, enable the Google provider in Supabase -> Authentication -> Providers with your own Google OAuth client ID/secret.
