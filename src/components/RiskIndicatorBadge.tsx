import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, AlertCircle, Info, ShieldCheck } from 'lucide-react';
import { FloodSeverity } from '../types';

interface RiskIndicatorBadgeProps {
  severity: FloodSeverity | string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  variant?: 'solid' | 'subtle' | 'outline';
  showIcon?: boolean;
  showPing?: boolean;
  className?: string;
  prefix?: string;
}

const SEVERITY_CONFIG: Record<
  FloodSeverity,
  {
    label: string;
    icon: typeof AlertTriangle;
    solidClass: string;
    subtleClass: string;
    outlineClass: string;
    dotClass: string;
    glowColor: string;
  }
> = {
  critical: {
    label: 'Critical',
    icon: AlertTriangle,
    solidClass: 'bg-red-600 text-white border-red-500',
    subtleClass: 'bg-red-950/60 text-red-400 border-red-800/80 shadow-[0_0_10px_rgba(239,68,68,0.25)]',
    outlineClass: 'bg-transparent text-red-500 border-red-500',
    dotClass: 'bg-red-500',
    glowColor: 'rgba(239, 68, 68, 0.45)'
  },
  severe: {
    label: 'Severe',
    icon: AlertCircle,
    solidClass: 'bg-red-800 text-white border-red-700',
    subtleClass: 'bg-red-950/40 text-red-300 border-red-900/70 shadow-[0_0_10px_rgba(185,28,28,0.2)]',
    outlineClass: 'bg-transparent text-red-400 border-red-700',
    dotClass: 'bg-red-400',
    glowColor: 'rgba(220, 38, 38, 0.4)'
  },
  moderate: {
    label: 'Moderate',
    icon: Info,
    solidClass: 'bg-amber-600 text-white border-amber-500',
    subtleClass: 'bg-amber-950/40 text-amber-300 border-amber-800/70 shadow-[0_0_8px_rgba(245,158,11,0.2)]',
    outlineClass: 'bg-transparent text-amber-400 border-amber-600',
    dotClass: 'bg-amber-400',
    glowColor: 'rgba(245, 158, 11, 0.35)'
  },
  low: {
    label: 'Low',
    icon: ShieldCheck,
    solidClass: 'bg-zinc-800 text-zinc-200 border-zinc-700',
    subtleClass: 'bg-zinc-900 text-zinc-300 border-zinc-800',
    outlineClass: 'bg-transparent text-zinc-400 border-zinc-700',
    dotClass: 'bg-zinc-400',
    glowColor: 'rgba(161, 161, 170, 0.25)'
  }
};

export const RiskIndicatorBadge: React.FC<RiskIndicatorBadgeProps> = ({
  severity,
  size = 'sm',
  variant = 'solid',
  showIcon = true,
  showPing = true,
  className = '',
  prefix
}) => {
  const normalizedSeverity = (severity?.toLowerCase() as FloodSeverity) || 'low';
  const config = SEVERITY_CONFIG[normalizedSeverity] || SEVERITY_CONFIG.low;
  const IconComponent = config.icon;

  const [hasChanged, setHasChanged] = useState(false);
  const prevSeverityRef = useRef(normalizedSeverity);
  const isFirstRender = useRef(true);

  // Trigger brief highlight animation when severity changes (e.g. during 20s auto cycle)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (prevSeverityRef.current !== normalizedSeverity) {
      prevSeverityRef.current = normalizedSeverity;
      setHasChanged(true);
      const timer = setTimeout(() => {
        setHasChanged(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [normalizedSeverity]);

  // Size styling maps
  const sizeStyles = {
    xs: 'text-[9px] px-1.5 py-0.5 gap-1',
    sm: 'text-[10px] px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2'
  };

  const iconSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  };

  const variantClass =
    variant === 'solid'
      ? config.solidClass
      : variant === 'subtle'
      ? config.subtleClass
      : config.outlineClass;

  return (
    <motion.div
      layout
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      animate={
        hasChanged
          ? {
              scale: [1, 1.08, 0.97, 1],
              filter: ['brightness(1)', 'brightness(1.25)', 'brightness(1)'],
              transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] }
            }
          : { scale: 1, filter: 'brightness(1)' }
      }
      className={`relative inline-flex items-center font-mono font-bold uppercase rounded-md border tracking-wider transition-colors duration-500 select-none ${sizeStyles[size]} ${variantClass} ${className}`}
    >
      {/* Animated Ripple Pulse on Severity Change */}
      <AnimatePresence>
        {hasChanged && (
          <motion.span
            initial={{ opacity: 0.85, scale: 0.92 }}
            animate={{ opacity: 0, scale: 1.55 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className="absolute inset-0 rounded-md pointer-events-none"
            style={{
              boxShadow: `0 0 0 3px ${config.glowColor}`
            }}
          />
        )}
      </AnimatePresence>

      {/* Live Status Indicator Dot / Ping for Critical & Severe */}
      {showPing && (normalizedSeverity === 'critical' || normalizedSeverity === 'severe') && (
        <span className="relative flex h-1.5 w-1.5 shrink-0">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dotClass}`}
          />
          <span className={`relative inline-flex rounded-full h-1.5 w-1.5 ${config.dotClass}`} />
        </span>
      )}

      {/* Animated Icon & Label Cross-Fade Container */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={normalizedSeverity}
          initial={{ opacity: 0, y: -3, filter: 'blur(3px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: 3, filter: 'blur(3px)' }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="inline-flex items-center gap-1 leading-none"
        >
          {showIcon && <IconComponent className={`${iconSizes[size]} shrink-0`} />}
          <span>
            {prefix ? `${prefix} ` : ''}
            {config.label}
          </span>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};
