/**
 * Admin Components Module
 * 
 * Location: client/src/components/admin/
 * 
 * Contains reusable admin components:
 * - AdminLogin: Key-based authentication form
 * - TopicManager: CRUD for categories/topics
 * 
 * Main admin page: client/src/pages/admin.tsx
 * Contains: FrameUploadForm, FrameList, SettingsManager components
 * 
 * API Endpoints used by admin:
 * - POST /api/admin/verify - Login authentication
 * - GET/POST/PUT/DELETE /api/admin/frames - Frame management
 * - GET/POST/PUT/DELETE /api/admin/topics - Topic management
 * - GET/PUT /api/admin/settings - Site settings
 * - POST/DELETE /api/admin/preview-image - Preview image upload
 */

export { AdminLogin } from "./admin-login";
export { TopicManager } from "./topic-manager";
