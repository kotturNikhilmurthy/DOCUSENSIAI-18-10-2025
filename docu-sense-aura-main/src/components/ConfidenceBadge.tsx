import { cn } from '@/lib/utils';

interface ConfidenceBadgeProps {
  confidence: number;
  className?: string;
}

export const ConfidenceBadge = ({ confidence, className }: ConfidenceBadgeProps) => {
  const getColor = (value: number) => {
    if (value >= 90) return 'bg-success/10 text-success border-success/20';
    if (value >= 70) return 'bg-warning/10 text-warning border-warning/20';
    return 'bg-destructive/10 text-destructive border-destructive/20';
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        getColor(confidence),
        className
      )}
    >
      {confidence}%
    </span>
  );
};
