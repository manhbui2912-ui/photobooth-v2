# PhotoBooth Online

## Overview

PhotoBooth Online is a web-based strip photo application that enables users to capture photos via webcam, apply filters and effects, select decorative frames, and generate downloadable photo strips. The application is built with a React frontend and an Express backend, supporting real-time camera capture with various image customizations. Its core purpose is to provide an engaging and customizable photo booth experience online, allowing users to create personalized photo strips easily.

## User Preferences

Phong cách giao tiếp: Ngôn ngữ đơn giản, dễ hiểu.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Routing**: Wouter for lightweight client-side routing.
- **State Management**: TanStack React Query for server state, React `useState` for local state.
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style).
- **Build Tool**: Vite with hot module replacement.
- **UI Components**: Radix UI primitives wrapped with shadcn/ui styling.

### Backend Architecture
- **Framework**: Express 5 running on Node.js.
- **API Design**: RESTful endpoints prefixed with `/api`.
- **Static Serving**: Built client files served from `dist/public` in production.
- **Development**: Integrated Vite middleware for HMR during development.

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect.
- **Schema Definition**: Shared schemas in `shared/schema.ts` using Drizzle's `pgTable`.
- **Validation**: Zod schemas generated via `drizzle-zod` for type-safe validation.
- **Storage**: In-memory storage (MemStorage) implemented with an interface for future database migration.

### Build System
- **Client Build**: Vite bundles the React app into `dist/public`.
- **Server Build**: esbuild compiles the TypeScript server to `dist/index.cjs`.
- **Shared Code**: `shared/` directory contains schemas and types for both client and server.
- **Path Aliases**: `@/` points to client `src`, `@shared/` points to the shared directory.

### Key Design Patterns
- **Monorepo Structure**: Client, server, and shared code within a single repository.
- **Type Safety**: End-to-end TypeScript with shared types between frontend and backend.
- **UI Component-Based**: Modular photobooth components (CameraView, PhotoStrip, FilterSelector, FrameLibrary, etc.).
- **Canvas Rendering**: Client-side canvas handling for generating photo strips with effects and overlay frames.

### Layout System
- **Multiple Layouts**: Supports 1x2, 1x3, 1x4 (vertical strips) and 2x2 (grid).
- **Dynamic Photo Count**: Layout selection determines the maximum number of photos (2, 3, or 4).
- **Image Cropping**: Drag and zoom interface to fit uploaded images into layout slots.
- **Aspect Ratios**: 4:3 for vertical layouts, 1:1 (square) for 2x2 grid.

### Frame System
- **Basic Frames**: Single-color border frames (classic, modern, vintage, neon, pastel).
- **Overlay Frames**: PNG images with transparency overlaid on photo strips.
- **Custom Uploads**: Users can upload custom PNG overlay frames to fit the current layout.
- **Layout Filtering**: Frame picker displays only frames compatible with the selected layout.
- **Frame Picker UI**: Gradient pink interface with image previews, search, category filters, and download button.

### Admin Dashboard
- **Route**: `/admin` - Standalone page without sidebar.
- **Authentication**: Key-based authentication using `ADMIN_KEY` environment variable.
- **Rate Limiting**: Brute-force protection with lockout after 5 failed login attempts per minute.
- **Management Tabs**: "Frame Management", "Category Management", and "Website Settings".
- **File Storage**: Frames in `/public/frames/`, frame metadata in `/data/frames.json`, topic metadata in `/data/topics.json`.
- **Website Settings**: Editable contact info, social media links, about page content, footer text, Canva template link, frame creation guide link, and default frame preview image.

### User Frame Selector
- **Layout Filtering**: Dropdown to filter frames by layout (1x2, 1x3, 1x4, 2x2, or all).
- **Topic Filtering**: Dropdown to filter frames by topic/category (loaded from API).
- **Combined Filtering**: Users can filter by both layout and topic simultaneously.
- **Real-time Filtering**: Client-side filtering without page reloads.
- **Search**: Text search by frame name.

### Camera Component
- **Secure Context Check**: Detects HTTPS/localhost requirement and displays appropriate messages.
- **Error Handling**: Differentiates between permission denied, camera not found, camera in use, and general errors.
- **Mobile Support**: Applies portrait resolution constraints for mobile devices.
- **Video Ready**: Waits for video metadata to load before marking the camera as ready.
- **Retry Mechanism**: Allows users to retry camera connection with fallback to simpler constraints.

### Responsive Design
- **Mobile-First**: PhotoBooth page uses a compact layout on mobile (smaller buttons, tighter spacing).
- **Breakpoints**: Uses `md:` prefix for desktop sizes throughout.
- **Floating Action Bar**: Appears on mobile when photos are complete for quick access to frame picker/download.
- **Hidden Elements**: Tips panel and frame picker hidden on mobile to reduce clutter.
- **Adaptive Controls**: Capture button scales appropriately (w-12/h-12 mobile vs w-16/h-16 desktop).

## External Dependencies

### Database
- **PostgreSQL**: Primary database configured via `DATABASE_URL` environment variable.
- **Drizzle Kit**: For database migrations stored in `./migrations`.
- **connect-pg-simple**: PostgreSQL session store for Express sessions.

### UI Frameworks & Libraries
- **Radix UI**: Headless UI primitives for accessible components.
- **Framer Motion**: Animation library for countdown overlays and transitions.
- **Lucide React**: Icon library for UI elements.
- **Embla Carousel**: Carousel component for image galleries.

### Development Tools
- **Replit Plugins**:
  - `@replit/vite-plugin-runtime-error-modal` for error display.
  - `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` for development experience.

### Form Handling
- **React Hook Form**: Manages form state.
- **@hookform/resolvers**: Zod resolver for form validation.
- **zod-validation-error**: For user-friendly validation error messages.