import * as React from 'react';
import * as ToastPrimitives from '@radix-ui/react-toast';
import { cva, type VariantProps } from 'class-variance-authority';
import { CheckCircle2, X, AlertCircle, Info } from 'lucide-react';

import { cn } from '@/lib/utils';

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      'fixed bottom-0 right-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] gap-3',
      className,
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;

const toastVariants = cva(
  'group pointer-events-auto relative flex w-full items-start overflow-hidden rounded-2xl shadow-2xl transition-all duration-500 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)] data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:sm:slide-in-from-bottom-full',
  {
    variants: {
      variant: {
        default:
          'bg-white/95 backdrop-blur-xl border border-slate-200/80 text-slate-900 shadow-slate-500/10',
        success:
          'bg-gradient-to-br from-emerald-50/95 to-green-50/95 backdrop-blur-xl border border-emerald-200/80 text-emerald-900 shadow-emerald-500/20',
        destructive:
          'bg-gradient-to-br from-red-50/95 to-rose-50/95 backdrop-blur-xl border border-red-200/80 text-red-900 shadow-red-500/20',
        info: 'bg-gradient-to-br from-blue-50/95 to-cyan-50/95 backdrop-blur-xl border border-blue-200/80 text-blue-900 shadow-blue-500/20',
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
  info: Info,
  default: Info,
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
>(({ className, variant, title, description, children, ...props }, ref) => {
  const IconComponent = iconMap[variant || 'default'];

  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    >
      {/* Gradient border effect */}
      <div
        className={cn(
          'absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none',
          variant === 'success' && 'bg-gradient-to-r from-emerald-500/10 to-green-500/10',
          variant === 'destructive' && 'bg-gradient-to-r from-red-500/10 to-rose-500/10',
          variant === 'info' && 'bg-gradient-to-r from-blue-500/10 to-cyan-500/10',
          variant === 'default' && 'bg-gradient-to-r from-slate-500/10 to-slate-500/10',
        )}
      />

      {/* Left accent bar */}
      <div
        className={cn(
          'absolute left-0 top-0 bottom-0 w-1',
          variant === 'success' && 'bg-gradient-to-b from-emerald-500 to-green-500',
          variant === 'destructive' && 'bg-gradient-to-b from-red-500 to-rose-500',
          variant === 'info' && 'bg-gradient-to-b from-blue-500 to-cyan-500',
          variant === 'default' && 'bg-gradient-to-b from-slate-500 to-slate-600',
        )}
      />

      {/* Animated background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-2 -right-2 w-16 h-16 rounded-full opacity-20 animate-pulse"
          style={{
            background:
              variant === 'success'
                ? 'linear-gradient(135deg, #10b981, #22c55e)'
                : variant === 'destructive'
                  ? 'linear-gradient(135deg, #ef4444, #f43f5e)'
                  : variant === 'info'
                    ? 'linear-gradient(135deg, #3b82f6, #06b6d4)'
                    : 'linear-gradient(135deg, #64748b, #475569)',
          }}
        />
      </div>

      <div className="relative flex-1 flex items-start gap-3 p-5">
        {/* Icon with animation */}
        <div
          className={cn(
            'flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center shadow-lg',
            variant === 'success' && 'bg-gradient-to-br from-emerald-500 to-green-500 text-white',
            variant === 'destructive' && 'bg-gradient-to-br from-red-500 to-rose-500 text-white',
            variant === 'info' && 'bg-gradient-to-br from-blue-500 to-cyan-500 text-white',
            variant === 'default' && 'bg-gradient-to-br from-slate-500 to-slate-600 text-white',
          )}
        >
          <IconComponent className="h-5 w-5" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && <div className="text-sm font-bold mb-1">{title}</div>}
          {description && <div className="text-sm opacity-80 leading-relaxed">{description}</div>}
          {children}
        </div>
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

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      'absolute top-3 right-3 rounded-lg p-1.5 text-foreground/30 opacity-0 transition-all duration-200 hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 hover:bg-white/50 backdrop-blur-sm',
      className,
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
));
ToastClose.displayName = ToastPrimitives.Close.displayName;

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
