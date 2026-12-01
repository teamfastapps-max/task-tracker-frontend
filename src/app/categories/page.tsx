'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  useListCategoriesQuery,
  useDeleteCategoryMutation,
} from '@/store/api/categoriesApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { CardSkeleton } from '@/components/common/Skeleton';
import { EmptyState } from '@/components/common/EmptyState';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { formatDate } from '@/lib/utils';
import { FolderKanban, Plus, Edit2, Trash2, Search, Tag } from 'lucide-react';

export default function CategoriesListPage() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const [search, setSearch] = useState('');
  const [categoryToDelete, setCategoryToDelete] = useState<{ id: string; name: string } | null>(null);

  const isAdmin = user?.role === 'admin';
  const { data: categoriesData, isLoading } = useListCategoriesQuery(undefined, { skip: !isAdmin });
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation();

  const isLeadOrAdmin = isAdmin;

  const categories = categoriesData?.items || [];
  const filtered = categories.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteCategory(categoryToDelete.id).unwrap();
      dispatch(showToast({ message: 'Category deleted successfully', type: 'success' }));
      setCategoryToDelete(null);
    } catch {
      dispatch(showToast({ message: 'Failed to delete category', type: 'error' }));
    }
  };

  return (
    <AuthGuard allowedRoles={['admin']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header
          title="Categories"
          rightAction={
            isLeadOrAdmin && (
              <Link
                href="/categories/create"
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#5528F5] to-[#7547FF] text-white text-xs font-bold flex items-center space-x-1.5 shadow-[0_4px_16px_rgba(85,40,245,0.4)]"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>New Category</span>
              </Link>
            )
          }
        />

        <div className="max-w-6xl mx-auto px-4 md:px-8 py-6 space-y-6">
          {/* Top Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Taxonomy & Categories</h2>
              <p className="text-xs text-[#A6B1D0] mt-0.5">Organize tasks and issues into structured domain streams</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#A6B1D0] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full bg-[#0D1228] border border-[#252F55] text-white text-xs rounded-xl pl-9 pr-3.5 py-2 placeholder-[#64748B] focus:border-[#7547FF] outline-none transition-all"
              />
            </div>
          </div>

          {/* Categories Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<FolderKanban className="w-8 h-8" />}
              title="No categories found"
              description="Create a task category such as Bug, Feature, Performance, or DevOps."
              actionLabel={isLeadOrAdmin ? 'Create Category' : undefined}
              onAction={() => (window.location.href = '/categories/create')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-[#141B35] hover:bg-[#192343] border border-[#252F55] hover:border-[#7547FF]/50 rounded-2xl p-5 transition-all duration-200 flex flex-col justify-between group shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow-sm"
                          style={{ backgroundColor: cat.color || '#6366F1' }}
                        />
                        <span className="text-[11px] font-mono text-[#A6B1D0]">{cat.color}</span>
                      </div>

                      {isLeadOrAdmin && (
                        <div className="flex items-center space-x-1">
                          <Link
                            href={`/categories/${cat.id}/edit`}
                            className="p-1.5 rounded-lg text-[#A6B1D0] hover:text-white hover:bg-[#0D1228] transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                          {(user?.role === 'admin' || user?.role === 'manager') && (
                            <button
                              onClick={() => setCategoryToDelete({ id: cat.id, name: cat.name })}
                              className="p-1.5 rounded-lg text-[#A6B1D0] hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-[#C8BFFF] transition-colors">
                      {cat.name}
                    </h3>

                    <p className="text-xs text-[#A6B1D0] line-clamp-2 leading-relaxed">
                      {cat.description || 'No description provided.'}
                    </p>
                  </div>

                  <div className="pt-3 mt-4 border-t border-[#252F55]/60 flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>Created {formatDate(cat.created_at)}</span>
                    <Link
                      href={`/tasks?category_id=${cat.id}`}
                      className="text-[#9B7BFF] font-semibold hover:underline"
                    >
                      View Tasks &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Category Modal */}
        <ConfirmationModal
          isOpen={!!categoryToDelete}
          onClose={() => setCategoryToDelete(null)}
          onConfirm={handleDelete}
          title="Delete Category?"
          description={`Are you sure you want to delete the "${categoryToDelete?.name}" category? Tasks categorized under this label will remain active with unassigned category.`}
          confirmLabel="Delete Category"
          isLoading={isDeleting}
        />
      </div>
    </AuthGuard>
  );
}
