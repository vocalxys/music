'use client';

import Link from 'next/link';
import { Music } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black/50 backdrop-blur-md mt-20">
      <div className="mx-auto max-w-7xl px-6 py-12 md:flex md:items-center md:justify-between lg:px-8">
        <div className="flex justify-center space-x-6 md:order-2">
          <Link href="#" className="text-gray-400 hover:text-white">
            <span className="sr-only">Discord</span>
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path fillRule="evenodd" d="M19.73 4.87a18.2 18.2 0 00-4.6-1.44c-.21.4-.46.9-.65 1.36-1.67-.25-3.29-.25-4.93 0-.19-.46-.44-.96-.65-1.36a18.2 18.2 0 00-4.6 1.44c-3.13 4.7-3.99 9.98-3.58 15.2 1.58 1.18 3.12 1.89 4.63 2.33.39-.53.75-1.09 1.07-1.68-.84-.31-1.64-.7-2.39-1.15.2-.15.4-.3.59-.46 3.25 1.5 6.78 1.5 10.04 0 .2.16.4.31.59.46-.75.45-1.55.84-2.39 1.15.32.59.68 1.15 1.07 1.68 1.51-.44 3.05-1.15 4.63-2.33.47-5.61-.68-10.74-3.58-15.2zm-10.49 11.4c-1.02 0-1.85-.92-1.85-2.04 0-1.12.81-2.04 1.85-2.04 1.04 0 1.86.92 1.85 2.04 0 1.12-.81 2.04-1.85 2.04zm5.52 0c-1.02 0-1.85-.92-1.85-2.04 0-1.12.81-2.04 1.85-2.04 1.04 0 1.86.92 1.85 2.04 0 1.12-.81 2.04-1.85 2.04z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
        <div className="mt-8 md:order-1 md:mt-0 flex items-center justify-center md:justify-start gap-2">
          <Music className="w-5 h-5 text-purple-400" />
          <p className="text-center text-sm leading-5 text-gray-400">
            &copy; 2026 Reborn Music. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
