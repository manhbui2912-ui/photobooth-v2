# PhotoBooth Online

## Overview

PhotoBooth Online is a web-based strip photo application enabling users to capture photos via webcam, apply filters and effects, select decorative frames, and generate downloadable photo strips. The application is built with a React frontend and an Express backend, supporting real-time camera capture with extensive image customization options. The project aims to provide a fun and interactive photo-taking experience, allowing users to create personalized photo strips with ease.

## User Preferences

Communication style: Simple, easy-to-understand language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript.
- **Routing**: Wouter for lightweight client-side routing.
- **State Management**: TanStack React Query for server state, React `useState` for local component state.
- **Styling**: Tailwind CSS integrated with shadcn/ui component library (New York style).
- **Build Tool**: Vite for fast development and hot module replacement.
- **UI Components**: Radix UI primitives are wrapped with shadcn/ui styling for accessibility.

### Backend Architecture
- **Framework**: Express 5 running on Node.js.
- **API Design**: RESTful endpoints prefixed with `/api`.
- **Static File Serving**: Built client files are served from `dist/public` in production.
- **Development**: Vite middleware integration for HMR during development.

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect.
- **Schema Definition**: Shared schemas in `shared/schema.ts` using Drizzle's `pgTable`.
- **Validation**: Zod schemas generated via `drizzle-zod` for type-safe validation.
- **Storage**: In-memory storage (MemStorage) implemented with an interface for future database migration.

### Build System
- **Client Build**: Vite bundles the React app into `dist/public`.
- **Server Build**: esbuild compiles the TypeScript server to `dist/index.cjs`.
- **Shared Code**: The `shared/` directory contains schemas and types used by both client and server.
- **Path Aliases**: `@/` points to client source, `@shared/` points to the shared directory.

### Core Design Patterns
- **Monorepo Structure**: Client, server, and shared code reside in a single repository.
- **Type Safety**: End-to-end TypeScript with shared types across frontend and backend.
- **Component-Based UI**: Modular photobooth components (e.g., `CameraView`, `PhotoStrip`, `FilterSelector`, `FrameLibrary`).
- **Canvas Rendering**: Client-side canvas rendering handles photo strip creation with effects and overlay frames.

### Layout System
- **Multiple Layouts**: Supports 1x2, 1x3, 1x4 (vertical strips) and 2x2 (grid).
- **Dynamic Photo Count**: Layout selection determines the maximum number of photos (2, 3, or 4).
- **Image Cropping**: Drag and zoom interface for adjusting uploaded photos to fit layout slots.
- **Aspect Ratios**: 4:3 for vertical layouts, 1:1 (square) for 2x2 grid.

### Frame System
- **Basic Frames**: Single-color border frames (classic, modern, vintage, neon, pastel).
- **Overlay Frames**: PNG images with transparency applied over photo strips.
- **Custom Uploads**: Users can upload custom PNG overlay frames tailored to the current layout.
- **Layout Filtering**: Frame picker displays only frames compatible with the selected layout.
- **Frame Picker Interface**: Gradient pink interface with image previews, search, category filtering, and download button.

### Admin Dashboard
- **Authentication**: Key-based authentication using an `ADMIN_KEY` environment variable with rate-limiting.
- **Management Tabs**: "Frame Management", "Category Management", and "Website Settings".
- **Frame Management**: Full CRUD operations for custom overlay frames, including layout and topic assignment.
- **Topic Management**: Create, edit, and delete topics/categories for organizing frames.
- **File Storage**: Frames in `/public/frames/`, frame metadata in `/data/frames.json`, topic metadata in `/data/topics.json`.
- **Website Settings**: Editable contact info (email, phone, address), social media links, about page content, footer text, Canva template link, frame creation guide link, and default frame preview image. Settings stored in `/data/settings.json`.

### Admin Dashboard PRO (New Features)
- **Dashboard Tab**: Analytics overview with total captures, total frames, active frames, featured frames count. Includes 30-day chart visualization and top used frames table.
- **Activity Logs Tab**: Complete audit trail of all admin actions (upload, edit, delete, toggle, batch operations). Filterable by action type, with pagination support. Stored in `/data/logs.json` (max 1000 entries).
- **Frame Builder Tab**: Online canvas-based frame creation tool. Features include:
  - Upload background image
  - Add text elements with font customization
  - Add sticker elements
  - Drag & drop positioning
  - Layout selector (1x2, 1x3, 1x4, 2x2)
  - Export as PNG and save as new frame
- **Backup & Export Tab**: Download complete backup as ZIP file containing all data files (`frames.json`, `topics.json`, `settings.json`, `logs.json`, `stats.json`) and frame images from `/public/frames/`.
- **New API Endpoints**:
  - `GET /api/admin/stats` - Dashboard statistics
  - `POST /api/stats/capture` - Record photo capture (public)
  - `GET /api/admin/logs` - Activity logs with filtering
  - `DELETE /api/admin/logs` - Clear logs
  - `GET /api/admin/backup/download` - Download backup ZIP
  - `GET /api/admin/backup/info` - Backup metadata
  - `POST /api/admin/builder/save` - Save frame from builder

### User Frame Selector
- **Layout Filtering**: Dropdown to filter frames by layout (1x2, 1x3, 1x4, 2x2, or all).
- **Topic Filtering**: Dropdown to filter frames by topic/category (loaded from API).
- **Combined Filtering**: Users can apply both layout and topic filters simultaneously.
- **Real-time Filtering**: Client-side filtering without page reloads.
- **Text Search**: Text-based search by frame name.

### Camera Component
- **Secure Context Check**: Detects HTTPS/localhost requirements and displays appropriate messages.
- **Error Handling**: Differentiates between permission denied, camera not found, camera in use, and general errors.
- **Mobile Support**: Applies portrait resolution constraints for mobile devices.
- **Video Readiness**: Waits for video metadata to load before marking camera as ready.
- **Retry Mechanism**: Allows users to retry camera connection with fallback to simpler constraints.

### Responsive Design
- **Mobile-First**: PhotoBooth page uses a compact layout on mobile (smaller buttons, tighter spacing).
- **Breakpoints**: `md:` prefix used for desktop sizes.
- **Floating Action Bar**: Appears on mobile after photos are completed for quick access to frame picker/download.
- **Element Hiding**: Tips panel and frame picker hidden on mobile to reduce clutter.
- **Adaptive Controls**: Capture button scales appropriately (w-12/h-12 mobile vs w-16/h-16 desktop).

## External Dependencies

### Database
- **PostgreSQL**: Primary database configured via `DATABASE_URL` environment variable.
- **Drizzle Kit**: Manages database migrations stored in `./migrations`.
- **connect-pg-simple**: PostgreSQL session store for Express sessions.

### UI Framework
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
- **zod-validation-error**: Provides user-friendly validation error messages.