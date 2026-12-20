import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type Lenis from 'lenis';
import type { LenisOptions } from 'lenis';
import { ReactLenis, useLenis, type LenisRef } from 'lenis/react';
import { cancelFrame, frame } from 'motion/react';

export const WORKBENCH_LENIS_OPTIONS: Readonly<Omit<LenisOptions, 'wrapper' | 'content'>> = {
  lerp: 0.14,
  wheelMultiplier: 1,
  smoothWheel: true,
  syncTouch: false,
  autoResize: true,
  allowNestedScroll: true,
  anchors: true,
  stopInertiaOnNavigate: true,
  respectReducedMotion: true,
  autoRaf: false,
};

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mql = window.matchMedia(query);
    setMatches(mql.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };
    mql.addEventListener('change', handleChange);
    return () => mql.removeEventListener('change', handleChange);
  }, [query]);

  return matches;
}

function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

interface SmoothScrollContextValue {
  prefersReducedMotion: boolean;
  registerInstance: (instance: Lenis) => () => void;
  scrollAllToTop: (immediate?: boolean) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  prefersReducedMotion: false,
  registerInstance: () => () => undefined,
  scrollAllToTop: () => undefined,
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const instancesRef = useRef<Set<Lenis>>(new Set());
  const [instanceCount, setInstanceCount] = useState(0);

  const registerInstance = useCallback((instance: Lenis) => {
    instancesRef.current.add(instance);
    setInstanceCount(instancesRef.current.size);

    return () => {
      instancesRef.current.delete(instance);
      setInstanceCount(instancesRef.current.size);
    };
  }, []);

  const scrollAllToTop = useCallback((immediate = true) => {
    for (const instance of instancesRef.current) {
      instance.scrollTo(0, { immediate, force: true });
    }
  }, []);

  // Synchronize all active Lenis instances with Motion's frame.setup loop
  // so Framer Motion / Motion useScroll measurements always read post-step positions.
  useEffect(() => {
    if (prefersReducedMotion || instanceCount === 0) {
      return undefined;
    }

    const update = ({ timestamp }: { timestamp: number }) => {
      for (const instance of instancesRef.current) {
        instance.raf(timestamp);
      }
    };

    frame.setup(update, true);
    return () => {
      cancelFrame(update);
    };
  }, [prefersReducedMotion, instanceCount]);

  const contextValue = useMemo<SmoothScrollContextValue>(
    () => ({
      prefersReducedMotion,
      registerInstance,
      scrollAllToTop,
    }),
    [
      prefersReducedMotion,
      registerInstance,
      scrollAllToTop,
    ]
  );

  return (
    <SmoothScrollContext.Provider value={contextValue}>
      {children}
    </SmoothScrollContext.Provider>
  );
};

const LenisCoordinatorBridge: React.FC<{
  onInstance?: (instance: Lenis | undefined) => void;
}> = ({ onInstance }) => {
  const lenis = useLenis();
  const { registerInstance } = useSmoothScroll();

  useEffect(() => {
    onInstance?.(lenis);
    if (!lenis) return undefined;
    return registerInstance(lenis);
  }, [lenis, registerInstance, onInstance]);

  return null;
};

export interface SmoothScrollAreaProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  contentClassName?: string;
  wrapperRef?: React.RefObject<HTMLDivElement | null>;
  lenisRef?: React.RefObject<LenisRef | null>;
  options?: Partial<LenisOptions>;
  disabled?: boolean;
}

export const SmoothScrollArea: React.FC<SmoothScrollAreaProps> = ({
  children,
  className = '',
  contentClassName,
  wrapperRef,
  lenisRef,
  options,
  disabled = false,
  ...rest
}) => {
  const { prefersReducedMotion } = useSmoothScroll();
  const isSmoothActive = !disabled && !prefersReducedMotion;
  const internalLenisRef = useRef<LenisRef | null>(null);
  const fallbackWrapperRef = useRef<HTMLDivElement | null>(null);

  const optionsKey = JSON.stringify(options ?? {});
  const mergedOptions = useMemo<LenisOptions>(
    () => ({
      ...WORKBENCH_LENIS_OPTIONS,
      ...options,
      smoothWheel: isSmoothActive && (options?.smoothWheel ?? true),
      autoRaf: false,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isSmoothActive, optionsKey]
  );

  const handleInstance = useCallback(
    (instance: Lenis | undefined) => {
      if (lenisRef) {
        const handle = internalLenisRef.current;
        lenisRef.current = handle ? { ...handle, lenis: instance } : null;
      }
    },
    [lenisRef]
  );

  // Sync external wrapperRef, lenisRef, and contentClassName synchronously before paint
  useLayoutEffect(() => {
    if (isSmoothActive) {
      const handle = internalLenisRef.current;
      if (wrapperRef) {
        wrapperRef.current = handle?.wrapper ?? null;
      }
      if (lenisRef) {
        lenisRef.current = handle;
      }
      if (handle?.content && contentClassName !== undefined) {
        handle.content.className = contentClassName;
      }
    } else {
      if (wrapperRef) {
        wrapperRef.current = fallbackWrapperRef.current;
      }
      if (lenisRef) {
        lenisRef.current = null;
      }
    }
  });

  if (!isSmoothActive) {
    return (
      <div
        ref={fallbackWrapperRef}
        className={className}
        {...rest}
      >
        {contentClassName ? (
          <div className={contentClassName}>{children}</div>
        ) : (
          children
        )}
      </div>
    );
  }

  return (
    <ReactLenis
      ref={internalLenisRef}
      className={className}
      options={mergedOptions}
      {...rest}
    >
      <LenisCoordinatorBridge onInstance={handleInstance} />
      {children}
    </ReactLenis>
  );
};

export function scrollElementWithLenis(
  lenis: Lenis | undefined | null,
  target: HTMLElement | null | undefined,
  prefersReducedMotion = false,
  duration = 0.65
): void {
  if (!target) return;
  if (lenis && !prefersReducedMotion && !lenis.isStopped) {
    lenis.scrollTo(target, { duration });
    return;
  }
  target.scrollIntoView({
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
    block: 'start',
  });
}
