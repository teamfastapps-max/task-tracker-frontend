import { baseApi } from './baseApi';
import { AttachmentResponse, MessageResponse } from '@/types';

export const attachmentsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listTaskAttachments: builder.query<AttachmentResponse[], string>({
      query: (taskId) => `/api/v1/attachments/task/${taskId}`,
      providesTags: ['Attachments'],
    }),

    uploadAttachment: builder.mutation<AttachmentResponse, { taskId: string; file: File }>({
      query: ({ taskId, file }) => {
        const formData = new FormData();
        formData.append('file', file);
        return {
          url: `/api/v1/attachments/task/${taskId}`,
          method: 'POST',
          body: formData,
        };
      },
      invalidatesTags: ['Attachments', 'Activities'],
    }),

    deleteAttachment: builder.mutation<MessageResponse, string>({
      query: (attachmentId) => ({
        url: `/api/v1/attachments/${attachmentId}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Attachments'],
    }),
  }),
});

export const {
  useListTaskAttachmentsQuery,
  useUploadAttachmentMutation,
  useDeleteAttachmentMutation,
} = attachmentsApi;

/**
 * Helper to download an attachment using the authenticated endpoint
 */
export async function downloadAttachmentFile(attachmentId: string, filename: string): Promise<void> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('tasktracker_access_token') : null;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  const url = `${baseUrl}/api/v1/attachments/${attachmentId}/download`;

  const response = await fetch(url, {
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (!response.ok) {
    throw new Error('Failed to download file');
  }

  const blob = await response.blob();
  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(downloadUrl);
  document.body.removeChild(a);
}
