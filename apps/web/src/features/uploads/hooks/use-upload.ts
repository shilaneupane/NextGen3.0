import { shrinkImage } from '@/features/uploads/lib';
import { apiClient } from '@/lib/api-client';
import { parseApiResponse, toastError } from '@/lib/utils';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { useState } from 'react';

const messageFrom = (error: unknown) =>
  axios.isAxiosError<{ message?: string }>(error)
    ? new Error(error.response?.data?.message ?? 'The upload did not finish. Try again')
    : error;

export const useUpload = () => {
  const [progress, setProgress] = useState(0);
  const mutation = useMutation({
    mutationFn: async (picked: File) => {
      setProgress(0);
      const file = await shrinkImage(picked);
      const target = await parseApiResponse(
        await apiClient.api.uploads.presign.$post({
          json: { fileName: file.name, contentType: file.type || 'unknown', size: file.size }
        })
      );
      const onUploadProgress = (event: { loaded: number; total?: number }) =>
        setProgress(event.total ? Math.round((event.loaded / event.total) * 100) : 0);
      if (target.mode === 'r2' && target.fileUrl) {
        await axios.put(target.uploadUrl, file, {
          headers: { 'Content-Type': file.type },
          onUploadProgress
        });
        return target.fileUrl;
      }
      const form = new FormData();
      form.append('key', target.key);
      form.append('file', file);
      const { data } = await axios.post<{ fileUrl: string }>(target.uploadUrl, form, {
        withCredentials: true,
        onUploadProgress
      });
      return data.fileUrl;
    },
    onError: (error) => toastError(messageFrom(error))
  });
  return { ...mutation, progress };
};
