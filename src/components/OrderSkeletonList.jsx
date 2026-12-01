import { Card, CardContent } from './ui/card';
import { Skeleton } from './ui/skeleton';

export function OrderSkeletonList({ count = 3 }) {
  return (
    <div className="space-y-3" aria-label="Memuat pesanan">
      {Array.from({ length: count }).map((_, index) => (
        <Card key={index}>
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-36" />
                <div className="flex gap-2">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="h-5 w-24 rounded-full" />
                </div>
              </div>
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="mt-4 h-11 w-full rounded-xl" />
            <div className="mt-4 flex justify-between">
              <Skeleton className="h-9 w-32 rounded-xl" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
