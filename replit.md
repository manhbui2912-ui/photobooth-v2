# PhotoBooth Online

## Overview

PhotoBooth Online is a web-based photo strip application that allows users to capture photos using their webcam, apply filters and effects, choose decorative frames, and generate downloadable photo strips. The application is built with a React frontend and Express backend, featuring real-time camera capture with customizable visual enhancements.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, React useState for local state
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Build Tool**: Vite with hot module replacement
- **UI Components**: Radix UI primitives wrapped with shadcn/ui styling

### Backend Architecture
- **Framework**: Express 5 running on Node.js
- **API Design**: RESTful endpoints prefixed with `/api`
- **Static Serving**: Built client files served from `dist/public` in production
- **Development**: Vite middleware integration for HMR during development

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Definition**: Shared schema in `shared/schema.ts` using Drizzle's pgTable
- **Validation**: Zod schemas generated via drizzle-zod for type-safe validation
- **Storage**: In-memory storage implementation (MemStorage) with interface for future database migration

### Build System
- **Client Build**: Vite bundles React app to `dist/public`
- **Server Build**: esbuild compiles TypeScript server to `dist/index.cjs`
- **Shared Code**: `shared/` directory contains schema and types used by both client and server
- **Path Aliases**: `@/` maps to client src, `@shared/` maps to shared directory

### Key Design Patterns
- **Monorepo Structure**: Client, server, and shared code in single repository
- **Type Safety**: End-to-end TypeScript with shared types between frontend and backend
- **Component-Based UI**: Modular photobooth components (CameraView, PhotoStrip, FilterSelector, FrameLibrary, etc.)
- **Canvas Rendering**: Client-side canvas manipulation for photo strip generation with effects and overlay frames

### Layout System
- **Multiple Layouts**: Supports 1x2, 1x3, 1x4 (vertical strips) and 2x2 (grid) layouts
- **Dynamic Photo Count**: Layout selection determines max photos (2, 3, or 4)
- **Image Cropper**: Drag and zoom interface for adjusting uploaded photos to fit layout slots
- **Aspect Ratios**: 4:3 for vertical layouts, 1:1 (square) for 2x2 grid layout

### Frame System
- **Basic Frames**: Border-style frames with solid colors (classic, modern, vintage, neon, pastel)
- **Overlay Frames**: PNG images with transparency that overlay on top of photo strips
- **Custom Uploads**: Users can upload custom PNG overlay frames matching the current layout
- **Layout-Aware Filtering**: Frame picker only shows frames matching the selected layout
- **Frame Picker UI**: Pink gradient interface with photo preview, search, category filter, and download button

## External Dependencies

### Database
- **PostgreSQL**: Primary database configured via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations stored in `./migrations` directory
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### UI Framework
- **Radix UI**: Headless UI primitives for accessible components
- **Framer Motion**: Animation library for countdown overlays and transitions
- **Lucide React**: Icon library for UI elements
- **Embla Carousel**: Carousel component for image galleries

### Development Tools
- **Replit Plugins**: 
  - `@replit/vite-plugin-runtime-error-modal` for error display
  - `@replit/vite-plugin-cartographer` and `@replit/vite-plugin-dev-banner` for development experience

### Form Handling
- **React Hook Form**: Form state management
- **@hookform/resolvers**: Zod resolver for form validation
- **zod-validation-error**: Human-readable validation error messages

### Admin Dashboard
- **Route**: `/admin` - Standalone page without sidebar
- **Authentication**: Key-based authentication using `ADMIN_KEY` environment variable
- **Rate Limiting**: 5 failed attempts per minute lockout for brute-force protection
- **Tabs**: Three management tabs - "Quản lý Frame", "Quản lý Danh mục", and "Cài đặt Website"
- **Frame Management**: Full CRUD operations for custom overlay frames with layout and topic assignment
- **Topic Management**: Create, edit, and delete topics/categories for organizing frames
- **File Storage**: 
  - Frames stored in `/public/frames/` directory
  - Frame metadata stored in `/data/frames.json`
  - Topic metadata stored in `/data/topics.json`
- **Default Topics**: Cartoon, Basic, Amazing, University, IDOL, Event, K-Pop, Cute, Vintage, Custom
- **Site Settings Management**: Edit contact info (email, phone, address), social media links (Facebook, TikTok, Instagram, Zalo, Telegram, YouTube), about page content, footer text, Canva template links, create-frame guide links, and default frame preview image
- **Settings Storage**: `/data/settings.json` with default values
- **API Endpoints**:
  - `POST /api/admin/verify` - Verify admin key (rate-limited)
  - `GET /api/custom-frames` - List frames with optional ?layout and ?topic filters (public)
  - `GET /api/topics` - List all topics (public)
  - `GET /api/admin/frames` - List frames with filtering (admin view)
  - `POST /api/admin/frames` - Create new frame with layout and topic (requires x-admin-key header)
  - `PUT /api/admin/frames/:id` - Update frame
  - `DELETE /api/admin/frames/:id` - Delete frame
  - `GET /api/admin/topics` - List all topics
  - `POST /api/admin/topics` - Create new topic (requires x-admin-key header)
  - `PUT /api/admin/topics/:id` - Update topic
  - `DELETE /api/admin/topics/:id` - Delete topic (protected if frames use it)
  - `GET /api/settings` - Get site settings (public)
  - `PUT /api/admin/settings` - Update site settings (requires x-admin-key header)
  - `POST /api/admin/preview-image` - Upload default frame preview image (PNG/JPG/WebP)
  - `DELETE /api/admin/preview-image` - Delete default frame preview image
- **Frame Preview Image**: Default background image for frame previews in Frame Library, configurable in admin settings
- **Upload Constraints**: PNG only for frames, PNG/JPG/WebP for preview images, 10MB max file size

### User Frame Picker
- **Layout Filter**: Dropdown to filter frames by layout (1x2, 1x3, 1x4, 2x2, or all)
- **Topic Filter**: Dropdown to filter frames by topic/category (loaded from API)
- **Combined Filtering**: Users can filter by both layout and topic simultaneously
- **Real-time**: Filtering happens client-side without page reload
- **Search**: Text search for frame names

### Camera Component
- **Secure Context Check**: Detects HTTPS/localhost requirement and displays appropriate message
- **Error Handling**: Distinguishes between permission denied, camera not found, camera in-use, and general errors
- **Mobile Support**: Applies portrait-leaning resolution constraints on mobile devices
- **Video Readiness**: Waits for video metadata to load before marking camera as ready
- **Retry Mechanism**: Allows users to retry camera connection with fallback to simpler constraints

### Responsive Design
- **Mobile-First**: PhotoBooth page uses compact layout on mobile (smaller buttons, condensed spacing)
- **Breakpoints**: Uses `md:` prefix for desktop sizing throughout
- **Floating Action Bar**: Appears on mobile when photos are complete for quick access to frame picker/download
- **Hidden Elements**: Tips panel and frame picker hidden on mobile to reduce clutter
- **Adaptive Controls**: Capture buttons scale appropriately (w-12/h-12 mobile vs w-16/h-16 desktop)