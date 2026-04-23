import { cn } from '@/lib/utils';

export default function Card({ className, children }) {
  return <section className={cn('panel p-5 sm:p-6', className)}>{children}</section>;
}
