'use client';

import { useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  useGetTaskQuery,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} from '@/store/api/tasksApi';
import {
  useListTaskCommentsQuery,
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} from '@/store/api/commentsApi';
import {
  useListTaskAttachmentsQuery,
  useUploadAttachmentMutation,
  useDeleteAttachmentMutation,
  downloadAttachmentFile,
} from '@/store/api/attachmentsApi';
import { useGetTaskActivitiesQuery } from '@/store/api/activitiesApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Badge } from '@/components/common/Badge';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { Skeleton } from '@/components/common/Skeleton';
import { TaskStatus } from '@/types';
import { formatDate, formatDateTime, formatFileSize, getInitials } from '@/lib/utils';
import {
  Calendar,
  Clock,
  User,
  Users,
  Paperclip,
  MessageSquare,
  Activity as ActivityIcon,
  Download,
  Trash2,
  Edit2,
  Upload,
  Send,
  CheckCircle2,
} from 'lucide-react';

export default function TaskDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const taskId = params.id as string;
  const { user } = useAppSelector((state) => state.auth);

  const [activeTab, setActiveTab] = useState<'comments' | 'attachments' | 'activities'>('comments');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Queries & Mutations
  const { data: task, isLoading: isTaskLoading, refetch: refetchTask } = useGetTaskQuery(taskId, { skip: !taskId });
  const [updateTask, { isLoading: isUpdating }] = useUpdateTaskMutation();
  const [deleteTask, { isLoading: isDeleting }] = useDeleteTaskMutation();

  const { data: commentsData } = useListTaskCommentsQuery({ taskId }, { skip: !taskId });
  const [createComment, { isLoading: isPostingComment }] = useCreateCommentMutation();
  const [updateComment] = useUpdateCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();

  const { data: attachments = [] } = useListTaskAttachmentsQuery(taskId, { skip: !taskId });
  const [uploadAttachment, { isLoading: isUploading }] = useUploadAttachmentMutation();
  const [deleteAttachment] = useDeleteAttachmentMutation();

  const { data: activitiesData } = useGetTaskActivitiesQuery({ taskId }, { skip: !taskId });

  const comments = commentsData?.items || [];
  const activities = activitiesData?.items || [];

  // Quick Status change
  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      await updateTask({ taskId, body: { status: newStatus } }).unwrap();
      dispatch(showToast({ message: `Status updated to ${newStatus.replace('_', ' ')}`, type: 'success' }));
    } catch {
      dispatch(showToast({ message: 'Failed to update status', type: 'error' }));
    }
  };

  // Delete Task
  const handleDeleteTask = async () => {
    try {
      await deleteTask(taskId).unwrap();
      dispatch(showToast({ message: 'Task deleted successfully', type: 'success' }));
      router.push('/tasks');
    } catch {
      dispatch(showToast({ message: 'Failed to delete task', type: 'error' }));
    }
  };

  // Post Comment
  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      await createComment({ taskId, body: { content: commentText.trim() } }).unwrap();
      setCommentText('');
      dispatch(showToast({ message: 'Comment posted', type: 'success' }));
    } catch {
      dispatch(showToast({ message: 'Failed to post comment', type: 'error' }));
    }
  };

  // Update Comment
  const handleSaveEditedComment = async (commentId: string) => {
    if (!editingCommentText.trim()) return;
    try {
      await updateComment({ commentId, body: { content: editingCommentText.trim() } }).unwrap();
      setEditingCommentId(null);
      dispatch(showToast({ message: 'Comment updated', type: 'success' }));
    } catch {
      dispatch(showToast({ message: 'Failed to update comment', type: 'error' }));
    }
  };

  // Upload File
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await uploadAttachment({ taskId, file }).unwrap();
      dispatch(showToast({ message: 'Attachment uploaded', type: 'success' }));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      const msg = err?.data?.detail || 'Failed to upload attachment. File size or extension may be invalid.';
      dispatch(showToast({ message: typeof msg === 'string' ? msg : 'Upload failed', type: 'error' }));
    }
  };

  if (isTaskLoading) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/tasks" title="Loading Task..." />
          <div className="max-w-4xl mx-auto p-6 space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  if (!task) {
    return (
      <AuthGuard>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/tasks" title="Task Not Found" />
          <div className="max-w-md mx-auto p-12 text-center">
            <h3 className="text-lg font-bold text-white mb-2">Task not found</h3>
            <p className="text-xs text-[#A6B1D0] mb-4">This task may have been deleted.</p>
            <Button onClick={() => router.push('/tasks')}>Return to Tasks</Button>
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          showBack
          backHref="/tasks"
          title="Task Details"
          rightAction={
            <div className="hidden sm:flex items-center space-x-2">
              <Link
                href={`/tasks/${taskId}/edit`}
                className="p-2 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-[#A6B1D0] hover:text-white transition-colors"
                title="Edit Task"
              >
                <Edit2 className="w-4 h-4" />
              </Link>
              <button
                onClick={() => setIsDeleteModalOpen(true)}
                className="p-2 rounded-xl bg-[#141B35] hover:bg-[#F43F5E]/20 border border-[#252F55] hover:border-[#F43F5E]/40 text-[#A6B1D0] hover:text-[#F43F5E] transition-colors"
                title="Delete Task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          }
        />

        <div className="max-w-4xl mx-auto px-3.5 sm:px-4 md:px-8 py-5 sm:py-6 space-y-5 sm:space-y-6">
          {/* Main Task Header Card */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 sm:p-6 shadow-xl space-y-4">
            {/* Top Badges & Mobile Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center flex-wrap gap-2">
                  {task.category && (
                    <span
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white shadow-sm"
                      style={{ backgroundColor: task.category.color || '#6366F1' }}
                    >
                      {task.category.name}
                    </span>
                  )}
                  <Badge variant="priority" priority={task.priority} />
                </div>

                {/* Mobile Edit / Delete Buttons */}
                <div className="flex sm:hidden items-center space-x-1.5 shrink-0">
                  <Link
                    href={`/tasks/${taskId}/edit`}
                    className="p-2 rounded-xl bg-[#0D1228] hover:bg-[#192343] border border-[#252F55] text-[#A6B1D0] hover:text-white transition-colors"
                    title="Edit Task"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    onClick={() => setIsDeleteModalOpen(true)}
                    className="p-2 rounded-xl bg-[#0D1228] hover:bg-[#F43F5E]/20 border border-[#252F55] hover:border-[#F43F5E]/40 text-[#A6B1D0] hover:text-[#F43F5E] transition-colors"
                    title="Delete Task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Status Select dropdown */}
              <div className="flex items-center justify-between sm:justify-end space-x-2">
                <span className="text-xs text-[#A6B1D0]">Status:</span>
                <select
                  value={task.status}
                  onChange={(e) => handleStatusChange(e.target.value as TaskStatus)}
                  className="bg-[#0D1228] border border-[#252F55] text-white text-xs font-bold rounded-xl px-3 py-1.5 outline-none focus:border-[#7547FF] transition-all cursor-pointer"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="blocked">Blocked</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            {/* Task Title */}
            <h1 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug break-words">
              {task.title}
            </h1>

            {/* Description */}
            <div className="bg-[#0D1228] border border-[#252F55]/60 rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm text-[#A6B1D0] leading-relaxed whitespace-pre-wrap break-words">
              {task.description || 'No description provided for this task.'}
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 text-xs border-t border-[#252F55]/60">
              <div className="min-w-0">
                <span className="text-[#64748B] block mb-1">Assignee</span>
                {task.assigned_to_user ? (
                  <div className="flex items-center space-x-1.5 font-semibold text-white min-w-0">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center text-[9px] text-white shrink-0">
                      {getInitials(task.assigned_to_user.first_name, task.assigned_to_user.last_name)}
                    </div>
                    <span className="truncate">{task.assigned_to_user.first_name} {task.assigned_to_user.last_name}</span>
                  </div>
                ) : (
                  <span className="text-white italic">Unassigned</span>
                )}
              </div>

              <div className="min-w-0">
                <span className="text-[#64748B] block mb-1">Creator</span>
                <span className="font-semibold text-white truncate block">
                  {task.creator_user ? `${task.creator_user.first_name} ${task.creator_user.last_name}` : 'System'}
                </span>
              </div>

              <div className="min-w-0">
                <span className="text-[#64748B] block mb-1">Start Date</span>
                <span className="font-semibold text-white">{formatDate(task.start_date)}</span>
              </div>

              <div className="min-w-0">
                <span className="text-[#64748B] block mb-1">Due Date</span>
                <span className="font-semibold text-white">{formatDate(task.due_date)}</span>
              </div>
            </div>
          </div>

          {/* Collaboration Tabs */}
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-4 sm:p-6 shadow-xl space-y-5 sm:space-y-6">
            <div className="flex items-center gap-1.5 sm:gap-2 border-b border-[#252F55] pb-3 overflow-x-auto no-scrollbar">
              <button
                onClick={() => setActiveTab('comments')}
                className={`flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  activeTab === 'comments'
                    ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                    : 'text-[#A6B1D0] hover:text-white hover:bg-[#192343]'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                <span>Comments ({comments.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('attachments')}
                className={`flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  activeTab === 'attachments'
                    ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                    : 'text-[#A6B1D0] hover:text-white hover:bg-[#192343]'
                }`}
              >
                <Paperclip className="w-3.5 h-3.5 shrink-0" />
                <span>Attachments ({attachments.length})</span>
              </button>

              <button
                onClick={() => setActiveTab('activities')}
                className={`flex items-center justify-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  activeTab === 'activities'
                    ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                    : 'text-[#A6B1D0] hover:text-white hover:bg-[#192343]'
                }`}
              >
                <ActivityIcon className="w-3.5 h-3.5 shrink-0" />
                <span>Audit Log</span>
              </button>
            </div>

            {/* TAB 1: Comments */}
            {activeTab === 'comments' && (
              <div className="space-y-4">
                {/* Comments List */}
                <div className="space-y-3 max-h-96 overflow-y-auto pr-1 no-scrollbar">
                  {comments.length === 0 ? (
                    <p className="text-center py-6 text-xs text-[#64748B]">No comments yet. Start the conversation!</p>
                  ) : (
                    comments.map((comment) => {
                      const isAuthor = user?.id === comment.user_id;
                      const isEditing = editingCommentId === comment.id;

                      return (
                        <div
                          key={comment.id}
                          className="bg-[#0D1228] border border-[#252F55] rounded-2xl p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-[#5528F5] to-[#7547FF] flex items-center justify-center font-bold text-[9px] text-white">
                                {getInitials(comment.user?.first_name, comment.user?.last_name)}
                              </div>
                              <span className="text-xs font-bold text-white">
                                {comment.user ? `${comment.user.first_name} ${comment.user.last_name}` : 'User'}
                              </span>
                              <span className="text-[10px] text-[#64748B]">
                                {formatDateTime(comment.created_at)}
                              </span>
                            </div>

                            {isAuthor && (
                              <div className="flex items-center space-x-1">
                                <button
                                  onClick={() => {
                                    setEditingCommentId(comment.id);
                                    setEditingCommentText(comment.content);
                                  }}
                                  className="p-1 text-[#A6B1D0] hover:text-white rounded"
                                >
                                  <Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                  onClick={() => deleteComment(comment.id)}
                                  className="p-1 text-[#A6B1D0] hover:text-[#F43F5E] rounded"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="space-y-2 pt-1">
                              <textarea
                                value={editingCommentText}
                                onChange={(e) => setEditingCommentText(e.target.value)}
                                className="w-full bg-[#141B35] border border-[#7547FF] text-white text-xs rounded-xl p-2.5 outline-none resize-none"
                                rows={2}
                              />
                              <div className="flex justify-end space-x-2">
                                <Button size="sm" variant="ghost" onClick={() => setEditingCommentId(null)}>
                                  Cancel
                                </Button>
                                <Button size="sm" onClick={() => handleSaveEditedComment(comment.id)}>
                                  Save
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-xs text-[#A6B1D0] leading-relaxed whitespace-pre-wrap pl-8">
                              {comment.content}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Add Comment Input Form */}
                <form onSubmit={handlePostComment} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write a comment..."
                    className="min-w-0 flex-1 bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl px-3.5 sm:px-4 py-2.5 placeholder-[#64748B] focus:border-[#7547FF] focus:ring-1 focus:ring-[#7547FF] outline-none"
                  />
                  <Button type="submit" size="sm" isLoading={isPostingComment} icon={<Send className="w-3.5 h-3.5" />}>
                    Send
                  </Button>
                </form>
              </div>
            )}

            {/* TAB 2: Attachments */}
            {activeTab === 'attachments' && (
              <div className="space-y-4">
                {/* Upload Trigger Button */}
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs text-[#A6B1D0]">Uploaded files and documentation</span>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="attachment-upload-input"
                    />
                    <Button
                      size="sm"
                      onClick={() => fileInputRef.current?.click()}
                      isLoading={isUploading}
                      icon={<Upload className="w-3.5 h-3.5" />}
                    >
                      Upload File
                    </Button>
                  </div>
                </div>

                {/* Attachments List */}
                <div className="space-y-2">
                  {attachments.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-[#252F55] rounded-2xl">
                      <Paperclip className="w-8 h-8 text-[#64748B] mx-auto mb-2" />
                      <p className="text-xs text-[#A6B1D0]">No attachments uploaded yet.</p>
                      <p className="text-[10px] text-[#64748B] mt-0.5">Supports PDF, PNG, JPG, DOCX, ZIP, CSV</p>
                    </div>
                  ) : (
                    attachments.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 rounded-2xl bg-[#0D1228] border border-[#252F55] hover:border-[#7547FF]/40 transition-colors"
                      >
                        <div className="flex items-center space-x-3 min-w-0 pr-3">
                          <div className="w-8 h-8 rounded-xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center text-[#9B7BFF] shrink-0">
                            <Paperclip className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-white truncate">{file.filename}</p>
                            <span className="text-[10px] text-[#64748B]">
                              {formatFileSize(file.file_size_bytes)} &bull; {formatDate(file.created_at)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 shrink-0">
                          <button
                            onClick={() => downloadAttachmentFile(file.id, file.filename)}
                            className="p-2 rounded-lg bg-[#141B35] text-[#A6B1D0] hover:text-white hover:bg-[#192343] transition-colors"
                            title="Download File"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteAttachment(file.id)}
                            className="p-2 rounded-lg bg-[#141B35] text-[#A6B1D0] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
                            title="Delete File"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Activities Timeline */}
            {activeTab === 'activities' && (
              <div className="space-y-4">
                {activities.length === 0 ? (
                  <p className="text-center py-6 text-xs text-[#64748B]">No activity recorded yet.</p>
                ) : (
                  <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#252F55]">
                    {activities.map((act) => (
                      <div key={act.id} className="relative">
                        {/* Dot */}
                        <div className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-[#5528F5] ring-4 ring-[#141B35]" />
                        <div>
                          <div className="flex items-center flex-wrap gap-x-2 gap-y-1">
                            <span className="text-xs font-bold text-white">
                              {act.user ? `${act.user.first_name} ${act.user.last_name}` : 'System'}
                            </span>
                            <span className="text-[10px] font-semibold uppercase px-1.5 py-0.2 rounded bg-[#5528F5]/20 text-[#C8BFFF]">
                              {act.action.replace('_', ' ')}
                            </span>
                            <span className="text-[10px] text-[#64748B]">
                              {formatDateTime(act.created_at)}
                            </span>
                          </div>
                          {act.details && (
                            <p className="text-xs text-[#A6B1D0] mt-1 leading-relaxed">{act.details}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        <ConfirmationModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={handleDeleteTask}
          title="Delete Task?"
          description="Are you sure you want to permanently delete this task? All attached comments, files, and activity history will be removed. This action cannot be undone."
          confirmLabel="Delete Task"
          isLoading={isDeleting}
        />
      </div>
    </AuthGuard>
  );
}
