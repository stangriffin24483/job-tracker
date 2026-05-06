# Job Tracker

A modern job application tracking app built with Next.js and Firebase. Keep track of your job applications with company name, job title, and status updates.

## Features

- ✅ Add job applications with company, position, and status
- 📊 Track application status: Applied, Interview, Rejected
- 🔄 Real-time updates with Firebase Firestore
- 📱 Responsive design for all devices
- 🎨 Beautiful UI with status-based color coding
- 📈 Application statistics dashboard
- 🤖 AI-Powered Resume Tools:
  - Resume rewriting to match job descriptions
  - Job description analysis
  - Cover letter generation
  - Interview question preparation

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Create a new Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Enable Firestore Database in your Firebase project
3. Go to Project Settings > General > Your apps
4. Create a web app and copy the configuration values

### 3. Environment Variables

Create a `.env.local` file in the root directory and add your Firebase configuration:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3.5 Stripe Setup

To enable payments and Pro subscriptions, add the Stripe secret key to `.env.local`:

```env
STRIPE_SECRET_KEY=your_stripe_secret_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
```

### 3.6 OpenAI Setup (Optional)

To use the AI-powered resume tools, you need an OpenAI API key:

1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up or log in to your account
3. Navigate to API Keys section
4. Create a new API key
5. Copy the API key and add it to your `.env.local` file

```env
NEXT_PUBLIC_OPENAI_API_KEY=your_openai_api_key_here
```

**Note**: OpenAI API usage may incur costs. Check their pricing at [https://openai.com/pricing/](https://openai.com/pricing/)
### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Add Applications**: Fill out the form with company name, job title, status, date applied, and notes
2. **Track Progress**: Update the status as you progress through the application process
3. **View Statistics**: See your application counts by status
4. **Manage Applications**: Edit status or delete applications as needed
5. **AI Tools**: Use AI-powered features to optimize your job applications
   - Fill in job description and user experience fields
   - Click "Rewrite Resume" to tailor your experience to the job
   - Click "Analyze Job" to understand key requirements
   - Click "Cover Letter" to generate a personalized cover letter
   - Click "Interview Qs" to prepare for potential questions

## Status Options

- **Applied**: Initial application submitted
- **Interview**: Interview scheduled or completed
- **Rejected**: Application was not successful

## Tech Stack

- **Frontend**: Next.js 16, React, Tailwind CSS
- **Backend**: Firebase Firestore
- **Deployment**: Ready for Vercel, Netlify, or any static hosting

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Manual Build

```bash
npm run build
npm start
```

## Contributing

Feel free to submit issues and enhancement requests!

## License

MIT License