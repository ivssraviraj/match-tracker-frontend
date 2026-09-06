# Technologies and Skills

This document records the technologies, browser capabilities, and engineering practices currently represented in Arranged Match Tracker.

## Core Technologies

### React 19

React provides the component model and UI state management. The application uses function components, hooks, context providers, memoized calculations, effects, and controlled forms. React context currently supplies authentication, theme, and match state across the route tree.

### Vite 7

Vite runs the local development server and creates the optimized production bundle. It supplies fast module reloading during development and exposes client-safe environment variables such as `VITE_API_BASE_URL`.

### React Router 7

React Router maps URLs to application pages, handles navigation, redirects authenticated users, reads match IDs from route parameters, and implements the protected-route boundary around private screens.

### NextUI

NextUI supplies accessible visual primitives including buttons, cards, inputs, avatars, chips, dropdowns, modals, navigation, and selection controls. These components provide most of the application's interaction vocabulary and visual consistency.

### Tailwind CSS 3

Tailwind utility classes handle layout, spacing, typography, responsive behavior, colors, borders, and theme-aware styling. Project-level CSS supplements the utilities for shared design tokens and application-specific treatments.

### PostCSS and Autoprefixer

PostCSS processes the CSS build, while Autoprefixer adds browser-specific prefixes where needed for compatibility.

### Framer Motion

Framer Motion is installed as the motion dependency used by NextUI and is available for declarative animation and transitions.

### ESLint 9

ESLint performs static code-quality checks, including React Hooks and React Fast Refresh rules. The current source passes the configured lint command.

### npm

npm manages dependencies through `package.json` and the committed lockfile. Scripts are available for development, linting, production builds, and local production previews.

## Browser and Web Platform APIs

### localStorage

Browser `localStorage` persists the prototype authentication/profile session, selected theme, reviews, enhancement suggestions, saved screens, and active filter state across page reloads. Match and comment data are not yet persisted.

### Fetch API

The application uses `fetch` to send horoscope-scoring requests to the configured backend service.

### FileReader and Data URLs

Uploaded profile images are read in the browser and represented as data URLs. This is convenient for a prototype but should be replaced with validated object storage for production.

### Web Crypto UUIDs

`crypto.randomUUID()` creates client-side identifiers for matches, comments, filters, and saved views.

### Browser Media Queries

`matchMedia` detects the operating-system color preference and keeps system theme mode synchronized when the preference changes.

## Engineering Skills Demonstrated

### Component architecture

The UI is divided into layouts, reusable cards, forms, modals, theme controls, and route-level pages. Shared providers keep global concerns outside individual screen implementations.

### Client-side state management

Context and React state coordinate authentication, profile data, matches, comments, deletion undo state, and asynchronous horoscope requests without an external state-management library.

### CRUD workflow design

The application implements create, read, update, and delete flows for match profiles, plus comment editing and deletion. It also provides status transitions and an undo window for destructive match deletion.

### Form design and validation

Controlled inputs, multi-step progression, draft updates, field-specific validation, review steps, and parsing-assisted entry support detailed profile creation and editing.

### Text parsing

Pattern-based extraction converts pasted biodata or WhatsApp-style text into structured profile fields while preserving existing values unless overwrite mode is enabled.

### Search, filtering, and sorting

The frontend supports debounced free-text search, categorical filters, typed comparison operators, ranges, empty/not-empty checks, date comparisons, numeric normalization, sorting, and saved combinations.

### Responsive UI and theming

Responsive Tailwind layouts support desktop and smaller screens. Theme state handles light, dark, and operating-system modes and applies the selected color scheme to the document.

### Defensive interaction design

The UI includes typed delete confirmation, delayed final deletion with undo, disabled invalid actions, protected routes, retry messaging, empty states, and visible draft/save feedback.

### API integration

The horoscope client separates API access from state management, uses environment-based configuration, models asynchronous request states, and prevents duplicate in-flight scoring requests per match.

### Git and GitHub

Git records the source history locally, and GitHub is configured as the `origin` remote. The repository should use small reviewed commits and automated checks as the project evolves.

## Skills Still Needed for Production

- Backend API design and implementation.
- Relational or document database modeling and migrations.
- Secure authentication and authorization.
- Privacy engineering for personally identifiable information.
- File/object storage for profile images.
- API schema validation and versioning.
- Automated unit, component, integration, and end-to-end testing.
- Continuous integration and deployment.
- Monitoring, alerting, structured logging, and incident response.
- Accessibility, threat modeling, performance optimization, and production security review.
