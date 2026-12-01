'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useGetCategoryQuery, useUpdateCategoryMutation } from '@/store/api/categoriesApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showToast } from '@/store/slices/uiSlice';
import { AuthGuard } from '@/components/layout/AuthGuard';
import { Header } from '@/components/layout/Header';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';

const PRESET_COLORS = [
  '#6366F1',
  '#8B5CF6',
  '#EC4899',
  '#EF4444',
  '#F59E0B',
  '#10B981',
  '#3B82F6',
  '#14B8A6',
  '#64748B',
];

export default function EditCategoryPage() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const categoryId = params.id as string;

  const { data: category, isLoading: isCategoryLoading } = useGetCategoryQuery(categoryId, {
    skip: !categoryId || user?.role !== 'admin',
  });
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366F1');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (category) {
      setName(category.name);
      setDescription(category.description || '');
      setColor(category.color || '#6366F1');
    }
  }, [category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (name.trim().length < 2) {
      setErrorMessage('Category name must be at least 2 characters long.');
      return;
    }

    try {
      await updateCategory({
        categoryId,
        body: {
          name: name.trim(),
          description: description.trim() || null,
          color: color.trim() || null,
        },
      }).unwrap();

      dispatch(showToast({ message: 'Category updated successfully', type: 'success' }));
      router.push('/categories');
    } catch (err: any) {
      const msg = err?.data?.detail || err?.data?.message || 'Failed to update category.';
      setErrorMessage(typeof msg === 'string' ? msg : JSON.stringify(msg));
    }
  };

  if (isCategoryLoading) {
    return (
      <AuthGuard allowedRoles={['admin']}>
        <div className="min-h-screen bg-[#080B1A]">
          <Header showBack backHref="/categories" title="Edit Category" />
          <div className="max-w-xl mx-auto p-6 space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        </div>
      </AuthGuard>
    );
  }

  return (
    <AuthGuard allowedRoles={['admin']}>
      <div className="min-h-screen bg-[#080B1A]">
        <Header showBack backHref="/categories" title="Edit Category" />

        <div className="max-w-xl mx-auto px-4 py-8">
          <div className="bg-[#141B35] border border-[#252F55] rounded-3xl p-6 sm:p-8 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-1">Edit Category Details</h2>
            <p className="text-xs text-[#A6B1D0] mb-6">Modify category taxonomy name and color code.</p>

            {errorMessage && (
              <div className="mb-5 p-3 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30 text-[#F43F5E] text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Category Name *"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />

              <div className="w-full space-y-1.5">
                <label className="block text-xs font-semibold text-[#A6B1D0]">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-[#0D1228] border border-[#252F55] text-white text-sm rounded-xl p-3.5 placeholder-[#64748B] outline-none focus:border-[#7547FF] focus:ring-2 focus:ring-[#7547FF]/25 resize-y transition-all"
                />
              </div>

              {/* Color Palette Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#A6B1D0]">Badge Accent Color</label>
                <div className="flex flex-wrap gap-2.5 items-center">
                  {PRESET_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-8 h-8 rounded-full transition-transform ${
                        color === c ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#141B35]' : 'hover:scale-110'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-24 bg-[#0D1228] border border-[#252F55] text-white text-xs font-mono rounded-xl px-2.5 py-1.5 ml-2 text-center"
                    placeholder="#HEX"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end space-x-3 border-t border-[#252F55]">
                <Button variant="secondary" type="button" onClick={() => router.back()}>
                  Cancel
                </Button>
                <Button type="submit" isLoading={isUpdating}>
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
