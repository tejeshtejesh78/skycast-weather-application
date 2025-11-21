import type {  PropsWithChildren } from 'react'
import { Header } from './Header';
import { useLocation } from 'react-router-dom';

const Layout = ({children}:PropsWithChildren) => {
  const location = useLocation();
  const isAdminPanel = location.pathname.startsWith('/admin');

  return (
    <div className='bg-gradient-to-br from-background to-muted'>
        <Header/>
        <main className='min-h-screen container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8'>
        {children}
        </main>
        {!isAdminPanel && (
          <footer className="border-t mt-6 sm:mt-8 md:mt-10 py-4 sm:py-6 text-center text-muted-foreground">
            <p className="text-sm sm:text-base font-medium text-foreground px-4">
              ☁️ SkyCast — Your Personal Weather Companion
            </p>
            <p className="mt-1 text-xs sm:text-sm px-4">
              Stay ahead of the weather with accurate forecasts, real-time updates, and a clean experience.
            </p>
            <div className="mt-3 flex flex-wrap justify-center gap-y-2 space-x-2 sm:space-x-4 px-4">
              <a
                href="#"
                className="text-xs sm:text-sm hover:text-primary transition-colors duration-200"
              >
                Privacy Policy
              </a>
              <a
                href="#"
                className="text-xs sm:text-sm hover:text-primary transition-colors duration-200"
              >
                Terms of Service
              </a>
              <a
                href="#"
                className="text-xs sm:text-sm hover:text-primary transition-colors duration-200"
              >
                Contact
              </a>
            </div>
            <p className="mt-4 text-xs px-4">
              © {new Date().getFullYear()} SkyCast. All rights reserved.
            </p>
          </footer>
        )}
    </div>
  )
}

export default Layout;