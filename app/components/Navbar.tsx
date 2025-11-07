'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import Image from 'next/image';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

export const Navbar = () => {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // ✅ Wait for component to mount to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const logoSrc =
    mounted && resolvedTheme
      ? resolvedTheme === 'light'
        ? '/10xds-tm-small2d.svg'
        : '/10xDS-logo.svg'
      : '/10xDS-logo.svg'; // fallback during SSR

  return (
    <>
      
    </>
  );
};

export default Navbar;
