/**
 * Core TypeScript definitions matching FastAPI backend schemas and enums.
 */

export type UserRole = 'admin' | 'manager' | 'team_lead' | 'developer' | 'member';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'blocked' | 'completed' | 'cancelled';

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export type TeamRole = 'leader' | 'member';

export type NotificationType =
  | 'task_assigned'
  | 'task_reassigned'
  | 'task_status_changed'
  | 'task_due_soon'
  | 'task_overdue'
  | 'comment_added'
  | 'team_membership_changed';

// ==================== Common ====================
export interface MessageResponse {
  message: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: int;
  page: int;
  page_size: int;
  total_pages: int;
}

type int = number;

// ==================== User & Auth ====================
export interface UserResponse {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserCreate {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  role?: UserRole;
}

export interface UserUpdate {
  first_name?: string | null;
  last_name?: string | null;
  role?: UserRole | null;
  is_active?: boolean | null;
}

export interface UserProfileUpdate {
  first_name?: string | null;
  last_name?: string | null;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserResponse;
}

// ==================== Teams ====================
export interface TeamMemberResponse {
  id: string;
  team_id: string;
  user_id: string;
  team_role: TeamRole;
  created_at: string;
  user?: UserResponse | null;
}

export interface TeamResponse {
  id: string;
  name: string;
  description?: string | null;
  created_by_id: string;
  created_at: string;
  updated_at: string;
  members: TeamMemberResponse[];
}

export interface TeamCreate {
  name: string;
  description?: string | null;
}

export interface TeamUpdate {
  name?: string | null;
  description?: string | null;
}

export interface TeamMemberAdd {
  user_id: string;
  team_role?: TeamRole;
}

// ==================== Categories ====================
export interface CategoryResponse {
  id: string;
  name: string;
  description?: string | null;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface CategoryCreate {
  name: string;
  description?: string | null;
  color?: string;
}

export interface CategoryUpdate {
  name?: string | null;
  description?: string | null;
  color?: string | null;
}

// ==================== Tasks ====================
export interface TaskResponse {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to_id?: string | null;
  created_by_id: string;
  team_id?: string | null;
  category_id?: string | null;
  start_date?: string | null;
  due_date?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
  assigned_to_user?: UserResponse | null;
  creator_user?: UserResponse | null;
  category?: CategoryResponse | null;
}

export interface TaskCreate {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  status?: TaskStatus;
  team_id?: string | null;
  category_id?: string | null;
  assigned_to_id?: string | null;
  start_date?: string | null;
  due_date?: string | null;
}

export interface TaskUpdate {
  title?: string | null;
  description?: string | null;
  priority?: TaskPriority | null;
  status?: TaskStatus | null;
  team_id?: string | null;
  category_id?: string | null;
  assigned_to_id?: string | null;
  start_date?: string | null;
  due_date?: string | null;
}

export interface TaskFilterParams {
  page?: number;
  page_size?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  team_id?: string;
  assigned_to_id?: string;
  created_by_id?: string;
  category_id?: string;
  search?: string;
  is_overdue?: boolean;
}

// ==================== Comments ====================
export interface CommentResponse {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user?: UserResponse | null;
}

export interface CommentCreate {
  content: string;
}

export interface CommentUpdate {
  content: string;
}

// ==================== Attachments ====================
export interface AttachmentResponse {
  id: string;
  task_id: string;
  uploaded_by_id: string;
  filename: string;
  file_size_bytes: number;
  content_type: string;
  created_at: string;
}

// ==================== Activities ====================
export interface ActivityResponse {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  details?: string | null;
  created_at: string;
  user?: UserResponse | null;
}

// ==================== Notifications ====================
export interface NotificationResponse {
  id: string;
  user_id: string;
  title: string;
  message: string;
  notification_type: NotificationType;
  is_read: boolean;
  task_id?: string | null;
  created_at: string;
}

export interface UnreadCountResponse {
  unread_count: number;
}

// ==================== Dashboard ====================
export interface PersonalDashboardResponse {
  assigned_tasks_count: number;
  pending_tasks_count: number;
  in_progress_tasks_count: number;
  completed_tasks_count: number;
  overdue_tasks_count: number;
}

export interface TeamDashboardResponse {
  team_id: string;
  total_tasks: number;
  completed_tasks: number;
  pending_tasks: number;
  overdue_tasks: number;
}

export interface AdminDashboardResponse {
  total_users: number;
  active_users: number;
  total_teams: number;
  total_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
}

// ==================== Health ====================
export interface HealthResponse {
  status: string;
  environment: string;
  version: string;
}
