'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useListNotificationsQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from '@/store/api/notificationsApi';
import { useAppDispatch } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { NotificationResponse } from '@/types';
import { formatDateTime } from '@/lib/utils';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  MessageSquare,
  AlertCircle,
  Users,
  Check,
} from 'lucide-react';

export default function NotificationsPage() {
  const dispatch = useAppDispatch();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const { data: notificationsData, isLoading } = useListNotificationsQuery({
    page: 1,
    page_size: 50,
    is_read: filter === 'unread' ? false : undefined,
  });

  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead, { isLoading: isMarkingAll }] = useMarkAllAsReadMutation();

  const notifications = notificationsData?.items || [];
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await markAsRead(id).unwrap();
    } catch {}
  };

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead().unwrap();
      dispatch(showToast({ message: 'All notifications marked as read', type: 'success' }));
    } catch {}
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'task_assigned':
      case 'task_reassigned':
        return <CheckCircle2 className="w-4 h-4 text-[#38BDF8]" />;
      case 'comment_added':
        return <MessageSquare className="w-4 h-4 text-[#9B7BFF]" />;
      case 'task_overdue':
        return <AlertCircle className="w-4 h-4 text-[#F43F5E]" />;
      case 'task_due_soon':
        return <Clock className="w-4 h-4 text-[#F59E0B]" />;
      case 'team_membership_changed':
        return <Users className="w-4 h-4 text-[#10B981]" />;
      default:
        return <Bell className="w-4 h-4 text-[#9B7BFF]" />;
    }
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title="Notifications"
          rightAction={
            unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={isMarkingAll}
                className="px-3 py-1.5 rounded-xl bg-[#141B35] hover:bg-[#192343] border border-[#252F55] text-xs font-semibold text-[#A6B1D0] hover:text-white flex items-center space-x-1.5 transition-all"
              >
                <CheckCheck className="w-3.5 h-3.5 text-[#10B981]" />
                <span className="hidden sm:inline">Mark all read</span>
              </button>
            )
          }
        />

        <div className="max-w-3xl mx-auto px-4 md:px-8 py-6 space-y-4">
          {/* Filter Chips */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                  : 'bg-[#141B35] text-[#A6B1D0] hover:text-white border border-[#252F55]'
              }`}
            >
              All Notifications
            </button>
            <button
              onClick={() => setFilter('unread')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center space-x-1.5 ${
                filter === 'unread'
                  ? 'bg-[#5528F5] text-white shadow-[0_2px_12px_rgba(85,40,245,0.4)]'
                  : 'bg-[#141B35] text-[#A6B1D0] hover:text-white border border-[#252F55]'
              }`}
            >
              <span>Unread</span>
              {unreadCount > 0 && (
                <span className="w-4 h-4 bg-[#F43F5E] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* Notifications Feed */}
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={<Bell className="w-8 h-8" />}
              title="All caught up!"
              description="You have no notifications at the moment."
            />
          ) : (
            <div className="space-y-2.5">
              {notifications.map((notif) => {
                const content = (
                  <div
                    key={notif.id}
                    onClick={() => !notif.is_read && handleMarkAsRead(notif.id)}
                    className={`p-4 rounded-2xl border transition-all duration-200 flex items-start justify-between gap-3 cursor-pointer ${
                      notif.is_read
                        ? 'bg-[#0D1228]/80 border-[#252F55]/60 hover:bg-[#141B35]/60'
                        : 'bg-[#141B35] border-[#5528F5]/40 shadow-[0_4px_16px_rgba(85,40,245,0.12)]'
                    }`}
                  >
                    <div className="flex items-start space-x-3 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-xl bg-[#5528F5]/15 border border-[#5528F5]/30 flex items-center justify-center shrink-0 mt-0.5">
                        {getIconForType(notif.notification_type)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-xs font-bold text-white truncate">{notif.title}</h4>
                          {!notif.is_read && (
                            <span className="w-2 h-2 rounded-full bg-[#5528F5] shrink-0" />
                          )}
                        </div>
                        <p className="text-xs text-[#A6B1D0] mt-0.5 leading-relaxed">{notif.message}</p>
                        <span className="text-[10px] text-[#64748B] mt-1.5 block">
                          {formatDateTime(notif.created_at)}
                        </span>
                      </div>
                    </div>

                    {!notif.is_read && (
                      <button
                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                        className="p-1.5 rounded-lg text-[#A6B1D0] hover:text-white hover:bg-[#192343] transition-colors shrink-0"
                        title="Mark as read"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );

                if (notif.task_id) {
                  return (
                    <Link key={notif.id} href={`/tasks/${notif.task_id}`} className="block">
                      {content}
                    </Link>
                  );
                }

                return content;
              })}
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
