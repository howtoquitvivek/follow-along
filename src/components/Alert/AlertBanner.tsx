import type { ReactNode } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
} from 'lucide-react';

export type AlertVariant = 'warning' | 'danger' | 'info' | 'success';

interface AlertBannerProps {
  variant: AlertVariant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  {
    container: string;
    icon: typeof AlertTriangle;
  }
> = {
  warning: {
    container: 'border-[#D8C3A5] bg-[#F7EFE2] text-[#7A4E1D]',
    icon: AlertTriangle,
  },
  danger: {
    container: 'border-[#DDB5B0] bg-[#F7EAE8] text-[#93372E]',
    icon: AlertCircle,
  },
  info: {
    container: 'border-[#B8CCE0] bg-[#EBF2F8] text-[#275382]',
    icon: Info,
  },
  success: {
    container: 'border-[#B5CBBF] bg-[#EAF1ED] text-[#2E5A44]',
    icon: CheckCircle2,
  },
};

export function AlertBanner({
  variant,
  title,
  children,
  className = '',
}: AlertBannerProps) {
  const { container, icon: Icon } = VARIANT_STYLES[variant];
  const role =
    variant === 'warning' || variant === 'danger' ? 'alert' : 'status';

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-sm leading-relaxed ${container} ${className}`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.2]" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <span className="font-semibold">{title}: </span>}
        <span>{children}</span>
      </div>
    </div>
  );
}
