# Lunaris Frontend

Lunaris is a modern, responsive frontend application built for managing, sharing, and discovering quotes. Developed with React, TypeScript, and Vite, it delivers a high-performance and seamless user experience.

## 🚀 Tech Stack

- **Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Class Variance Authority (CVA), Framer Motion (for animations)
- **State Management**: Zustand, React Query (@tanstack/react-query)
- **Routing**: React Router DOM
- **Forms & Validation**: React Hook Form, Zod
- **Icons & UI**: Lucide React, Sonner (for toast notifications)
- **SEO**: React Helmet Async

## 📂 Project Structure

```text
src/
├── api/          # API layer and mock data services
├── assets/       # Static assets (images, fonts, etc.)
├── components/   # Reusable UI components
├── hooks/        # Custom React hooks (React Query, utilities)
├── lib/          # Utility functions and shared logic
├── pages/        # Application pages (views)
├── stores/       # Zustand global state management
├── types/        # TypeScript interfaces and types
├── App.css       # Global styles
├── App.tsx       # Main application component with routing
├── index.css     # Tailwind CSS entry point
└── main.tsx      # React DOM entry point
```

## 🧩 Detailed Architecture

### 1. Components (`src/components/`)
The application is structured using a feature-based component architecture:

*   **`admin/`**: Components for the administrative dashboard.
    *   `CategoriesTable.tsx`: Manages quote categories.
    *   `DashboardStats.tsx`: Displays key metrics.
    *   `NotificationForm.tsx`: Form for sending global/user notifications.
    *   `Pagination.tsx`: General pagination controls.
    *   `QuotesTable.tsx`: Manages all quotes in the system.
    *   `RecentReports.tsx`: Displays a summary of recent reports.
    *   `ReportsList.tsx`: Detailed list of user reports.
    *   `Sidebar.tsx`: Admin navigation sidebar.
    *   `StatCard.tsx`: Individual statistic display card.
    *   `UsersTable.tsx`: Manages registered users.
*   **`comment/`**: Components related to quoting and commenting.
    *   `CommentForm.tsx`: Input form for adding new comments.
    *   `CommentItem.tsx`: Individual comment display.
    *   `CommentList.tsx`: Renders a list of comments.
    *   `CommentSection.tsx`: Wrapper for the entire comment functionality.
*   **`common/`**: Shared, generic UI components used across the app.
    *   `AnimatedCounter.tsx`: Number counter with animation.
    *   `CategoryBadge.tsx`: Visual pill for categories.
    *   `LoadingSpinner.tsx`: Global loading indicator.
    *   `SEO.tsx`: Manages document head (title, meta tags) for SEO.
    *   `SearchBar.tsx`: Global search input.
    *   `UserAvatar.tsx`: Displays user profile picture or initials.
*   **`layout/`**: Application structural components.
    *   `Footer.tsx`: Main application footer.
    *   `MobileNav.tsx`: Bottom/Sidebar navigation for mobile devices.
    *   `Navbar.tsx`: Top navigation bar.
    *   `NotificationDropdown.tsx`: Dropdown for user notifications.
    *   `Sidebar.tsx`: Main application sidebar navigation.
*   **`quote/`**: Core quote-related components.
    *   `QuoteCard.tsx`: Displays a single quote in a feed or list.
    *   `QuoteDetail.tsx`: Detailed view of a single quote.
    *   `QuoteForm.tsx`: Form for creating or editing quotes.
    *   `ReportDialog.tsx`: Modal for reporting inappropriate quotes.
    *   `ShareMenu.tsx`: Menu for sharing quotes to social media.
    *   `VoteButtons.tsx`: Upvote/downvote interaction buttons.
*   **`ui/`**: Low-level UI elements (skeletons, buttons, etc.).
    *   `SkeletonQuoteCard.tsx`: Loading state placeholder for quote cards.

### 2. Pages (`src/pages/`)
The top-level views of the application, corresponding to specific routes:

*   **Authentication**:
    *   `LoginPage.tsx`: User login interface.
    *   `RegisterPage.tsx`: New user registration.
    *   `ForgotPasswordPage.tsx`: Password recovery.
*   **Core Features**:
    *   `HomePage.tsx`: Main feed/dashboard.
    *   `BookmarksPage.tsx`: User's saved quotes.
    *   `CategoriesPage.tsx`: Browse quotes by category.
    *   `CreateQuotePage.tsx`: Create a new quote.
    *   `EditQuotePage.tsx`: Modify an existing quote.
    *   `FollowListPage.tsx`: Displays followers/following.
    *   `LeaderboardPage.tsx`: Top quotes or users.
    *   `NotificationsPage.tsx`: User's notification history.
    *   `ProfilePage.tsx`: User profile details and settings.
    *   `QuoteDetailPage.tsx`: Dedicated page for a single quote.
    *   `SearchPage.tsx`: Search results for quotes, users, or tags.
    *   `NotFoundPage.tsx`: 404 Error page.
*   **Admin (`src/pages/admin/`)**:
    *   `AdminDashboard.tsx`: Central hub for administrative tasks.

### 3. API Layer (`src/api/`)
Handles data fetching and external service communication.
*   `admin.ts`: Admin-specific API endpoints.
*   `auth.ts`: Authentication endpoints (login, register, etc.).
*   `axios.ts`: Configured Axios instance with interceptors.
*   `comments.ts`: Comment-related operations.
*   `mockAdmin.ts`: Mock data service for admin development.
*   `notifications.ts`: Notification management.
*   `profile.ts`: User profile endpoints.
*   `quotes.ts`: Quote CRUD operations.
*   `users.ts`: User management.

### 4. Custom Hooks (`src/hooks/`)
Encapsulates React logic, primarily using React Query for data fetching and caching.
*   `useAdminData.ts`: Fetches and manages admin dashboard data.
*   `useAuth.ts`: Manages authentication state and actions.
*   `useCategories.ts`: Fetches quote categories.
*   `useComments.ts`: Manages comment state and interactions.
*   `useInteractions.ts`: Handles likes, bookmarks, and sharing.
*   `useNotifications.ts`: Manages real-time/polled notifications.
*   `useQuotes.ts`: Fetches and manages quote feeds.
*   `useUsers.ts`: Fetches user data.

### 5. State Management (`src/stores/`)
Global application state using Zustand.
*   `authStore.ts`: Manages user authentication status and profile data.
*   `themeStore.ts`: Manages application UI theme (light/dark mode).

### 6. Utilities & Types
*   **`src/lib/utils.ts`**: Helper functions (e.g., class merging with `clsx` and `tailwind-merge`).
*   **`src/types/index.ts`**: Global TypeScript interfaces and type definitions ensuring type safety across the app.

## 🛠️ Getting Started

### Prerequisites
*   Node.js (v18 or higher recommended)
*   npm or yarn

### Installation
1. Clone the repository and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Development Server
Run the local development server with Hot Module Replacement (HMR):
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

### Build for Production
To create a production-ready build:
```bash
npm run build
```
The compiled files will be output to the `dist` directory.

### Linting
To check for code quality and style issues:
```bash
npm run lint
```

## 🎨 Design Highlights

| Aspek | Implementasi |
|-------|-------------|
| **Design System** | Glassmorphism konsisten (`backdrop-blur-xl`, `bg-white/40`, `border-white/10`) |
| **Color Palette** | HSL-based CSS variables, gradien indigo-to-cyan yang premium |
| **Dark Mode** | Implementasi menyeluruh via Zustand + `prefers-color-scheme` fallback |
| **Typography** | Dual font: Inter (body) + Playfair Display (headings) via Google Fonts |
| **Animations** | Framer Motion: page transitions, staggered lists, radial gradient tracking pada QuoteCard |
| **Loading UX** | Skeleton cards, glassmorphism spinner, infinite scroll via IntersectionObserver |
| **Mobile UX** | Swipe gestures pada QuoteCard (drag to bookmark/menu), responsive grid layouts |

## 🗺️ Roadmap — Fitur yang Akan Datang

### 🟢 Fase 1 — Polish & Quick Wins
- [ ] Scroll-to-Top floating button
- [ ] Bottom Navigation Bar untuk mobile (Home, Search, Create, Notifications, Profile)
- [ ] Reusable `<PageLoader />` component untuk mengurangi duplikasi loading state
- [ ] Inline form validation penuh dengan React Hook Form + Zod
- [ ] Accessibility: `aria-label` pada icon buttons, keyboard navigation, WCAG AA contrast

### 🟡 Fase 2 — Fitur Baru
- [ ] Quote Image Backgrounds — latar belakang gambar pada kutipan
- [ ] Quote Collections / Boards — organisasi bookmark ala Pinterest
- [ ] Sticky Spotify Mini-Player di bawah layar
- [ ] Profile Cover Photo upload
- [ ] Generative Avatar berdasarkan hash username
- [ ] Reading Mode — fullscreen cinematic view
- [ ] Konfetti animation saat naik level

### 🔴 Fase 3 — Advanced & AI
- [ ] Real-time Notifications via WebSocket / Pusher
- [ ] AI-Powered Quote Suggestions
- [ ] Collaborative Quotes / Threads
- [ ] Embeddable Quote Widget
- [ ] OAuth Social Login (Google, GitHub)
- [ ] PWA Support
- [ ] Multi-language (i18n) — ID & EN
