import { FormSkeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="container mx-auto py-6">
      <div className="h-12 w-1/2 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-6" />
      <FormSkeleton />
    </div>
  );
}
