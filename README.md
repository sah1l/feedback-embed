# Feedback Integration Platform

A comprehensive solution for collecting, managing, and acting on user feedback. This project consists of a powerful dashboard for management and a lightweight, embeddable widget for collection.

## Features

- **Feedback Dashboard**: Centralized hub to view, filter, and manage feedback.
- **Embeddable Widget**: Lightweight, customizable widget to collect feedback directly from your users.
- **Collaborative Tools**: Invite team members, assign roles, and comment on feedback.
- **Project Management**: Manage multiple projects from a single interface.
- **Supabase Integration**: Secure and scalable backend with real-time capabilities.

## Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/), [React](https://react.dev/), [Tailwind CSS](https://tailwindcss.com/)
- **Widget**: [Preact](https://preactjs.com/), [Vite](https://vitejs.dev/)
- **Backend/Database**: [Supabase](https://supabase.com/)

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm, yarn, pnpm, or bun
- A Supabase account

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd feedback-integration
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Environment Setup

1. Copy the example environment file:
   ```bash
   cp .env.example .env.local
   ```

2. Fill in your Supabase credentials and other configuration details in `.env.local`.

### Database Setup

1. Create a new Supabase project.
2. Go to the SQL Editor in your Supabase dashboard.
3. Copy the contents of `supabase_schema.sql` and run it.
4. This will create all necessary tables, functions, and policies.

## Running the Project

### Dashboard

To run the main dashboard application:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Widget

The widget is located in the `widget` directory. To build or develop the widget:

1. Navigate to the widget directory:
   ```bash
   cd widget
   ```

2. Install widget dependencies:
   ```bash
   npm install
   ```

3. Run in development mode:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

The built widget files will be in `widget/dist`.

## Widget Integration

To integrate the widget into your website, add the following script tag to your HTML (replace `YOUR_PROJECT_ID` with your actual project ID):

```html
<script src="https://your-domain.com/widget.js?project_id=YOUR_PROJECT_ID"></script>
```

For local development, you can point the src to your local server.

## License

[MIT](LICENSE)
