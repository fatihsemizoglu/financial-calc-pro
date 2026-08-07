import * as React from 'react';
import * as ToastPrimitives from '@radix-ui/react-toast';
import { cva, type VariantProps } from 'class-variance-authority';
import { CheckCircle2, X, AlertCircle, Info, AlertTriangle } from 'lucide-react';

import { cn } from '@/lib/utils';

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      'fixed top-4 left-4 right-4 z-[100] flex flex-col gap-3 w-auto max-w-sm sm:left-auto sm:w-full sm:p-0',
      className,
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  'group relative overflow-hidden rounded-2xl shadow-2xl transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-100 data-[state=open]:fade-in-100 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-right-full',
  {
    variants: {
      variant: {
        default: 'bg-white/95 backdrop-blur-2xl border border-slate-200/50 text-slate-900',
        success:
          'bg-gradient-to-br from-emerald-50 via-green-50 to-teal-50/80 backdrop-blur-2xl border border-emerald-200/60 text-emerald-900',
        destructive:
          'bg-gradient-to-br from-red-50 via-rose-50 to-orange-50/80 backdrop-blur-2xl border border-red-200/60 text-red-900',
        warning:
          'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50/80 backdrop-blur-2xl border border-amber-200/60 text-amber-900',
        info: 'bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-50/80 backdrop-blur-2xl border border-blue-200/60 text-blue-900',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const iconMap: Record<string, any> = {
  success: CheckCircle2,
  destructive: AlertCircle,
  warning: AlertTriangle,
  info: Info,
  default: Info,
};

const progressColors: Record<string, string> = {
  success: 'bg-gradient-to-r from-emerald-500 to-green-500',
  destructive: 'bg-gradient-to-r from-red-500 to-rose-500',
  warning: 'bg-gradient-to-r from-amber-500 to-orange-500',
  info: 'bg-gradient-to-r from-blue-500 to-cyan-500',
  default: 'bg-gradient-to-r from-slate-500 to-slate-600',
};

const iconBgColors: Record<string, string> = {
  success: 'bg-gradient-to-br from-emerald-500 to-green-500 shadow-emerald-500/30',
  destructive: 'bg-gradient-to-br from-red-500 to-rose-500 shadow-red-500/30',
  warning: 'bg-gradient-to-br from-amber-500 to-orange-500 shadow-amber-500/30',
  info: 'bg-gradient-to-br from-blue-500 to-cyan-500 shadow-blue-500/30',
  default: 'bg-gradient-to-br from-slate-500 to-slate-600 shadow-slate-500/30',
};

type ToastContentProps = {
  title?: React.ReactNode;
  description?: React.ReactNode;
};

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> &
    VariantProps<typeof toastVariants> &
    ToastContentProps
>(({ className, variant, title, description, children, duration = 3000, ...props }, ref) => {
  const IconComponent = iconMap[variant || 'default'];

  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ variant }), className)}
      duration={duration}
      {...props}
    >
      {/* Glass overlay effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />

      {/* Decorative orb */}
      <div
        className="absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-20 animate-pulse"
        style={{
          background:
            variant === 'success'
              ? 'radial-gradient(circle, #10b981 0%, transparent 70%)'
              : variant === 'destructive'
                ? 'radial-gradient(circle, #ef4444 0%, transparent 70%)'
                : variant === 'warning'
                  ? 'radial-gradient(circle, #f59e0b 0%, transparent 70%)'
                  : variant === 'info'
                    ? 'radial-gradient(circle, #3b82f6 0%, transparent 70%)'
                    : 'radial-gradient(circle, #64748b 0%, transparent 70%)',
        }}
      />

      <div className="relative flex items-start gap-4 p-4">
        {/* Icon with glow effect */}
        <div
          className={cn(
            'relative flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center shadow-lg ring-4',
            iconBgColors[variant || 'default'],
            variant === 'success' && 'ring-emerald-100',
            variant === 'destructive' && 'ring-red-100',
            variant === 'warning' && 'ring-amber-100',
            variant === 'info' && 'ring-blue-100',
            variant === 'default' && 'ring-slate-100',
          )}
        >
          <IconComponent className="h-5 w-5 text-white" />
          {/* Icon glow */}
          <div
            className="absolute inset-0 rounded-xl blur-md opacity-50 -z-10"
            style={{
              background:
                variant === 'success'
                  ? '#10b981'
                  : variant === 'destructive'
                    ? '#ef4444'
                    : variant === 'warning'
                      ? '#f59e0b'
                      : variant === 'info'
                        ? '#3b82f6'
                        : '#64748b',
            }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pt-1">
          {title && (
            <ToastPrimitives.Title className="text-sm font-bold mb-0.5 text-slate-900 dark:text-slate-900">
              {title}
            </ToastPrimitives.Title>
          )}
          {description && (
            <ToastPrimitives.Description className="text-sm text-slate-600 dark:text-slate-700 leading-relaxed">
              {description}
            </ToastPrimitives.Description>
          )}
          {children}
        </div>

        {/* Close button */}
        <ToastPrimitives.Close
          className={cn(
            'absolute top-2 right-2 rounded-lg p-1.5 transition-all duration-200',
            'text-slate-400 hover:text-slate-600 hover:bg-slate-100',
            'focus:outline-none focus:ring-2 focus:ring-slate-400/50',
            'opacity-0 group-hover:opacity-100',
          )}
          toast-close=""
        >
          <X className="h-3.5 w-3.5" />
        </ToastPrimitives.Close>
      </div>

      {/* Progress bar */}
      <div className="relative h-1 w-full overflow-hidden rounded-b-2xl">
        <div
          className={cn('absolute inset-0 h-full opacity-30', progressColors[variant || 'default'])}
        />
        <div
          className={cn(
            'absolute inset-0 h-full origin-left animate-shrink',
            progressColors[variant || 'default'],
          )}
          style={{
            animationDuration: `${duration}ms`,
          }}
        />
      </div>
    </ToastPrimitives.Root>
  );
});
Toast.displayName = ToastPrimitives.Root.displayName;

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      'inline-flex h-8 shrink-0 items-center justify-center rounded-lg border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
      className,
    )}
    {...props}
  />
));
ToastAction.displayName = ToastPrimitives.Action.displayName;

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title ref={ref} className={cn('text-sm font-bold', className)} {...props} />
));
ToastTitle.displayName = ToastPrimitives.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn('text-sm opacity-80 leading-relaxed', className)}
    {...props}
  />
));
ToastDescription.displayName = ToastPrimitives.Description.displayName;

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      'absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100',
      className,
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>;

type ToastActionElement = React.ReactElement<typeof ToastAction>;

export {
  type ToastProps,
  type ToastActionElement,
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastClose,
  ToastAction,
};
