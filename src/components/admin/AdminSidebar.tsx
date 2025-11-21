// Admin Panel Sidebar Navigation
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MapPin,
  Activity,
  Bell,
  Settings,
  Shield,
  BarChart3,
  MessageSquare,
  FileText,
  Cloud,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { AdminRole } from '../../types/admin';
import { cn } from '../../lib/utils';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  icon: React.ElementType;
  path: string;
  requiredRole?: AdminRole[];
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { hasRole } = useAdmin();

  // Navigation structure with role-based access
  const navGroups: NavGroup[] = [
    {
      title: 'Overview',
      items: [
        {
          label: 'Dashboard',
          icon: LayoutDashboard,
          path: '/admin/dashboard',
        },
      ],
    },
    {
      title: 'Management',
      items: [
        {
          label: 'Users',
          icon: Users,
          path: '/admin/users',
          requiredRole: ['super_admin', 'admin'],
        },
        {
          label: 'Saved Locations',
          icon: MapPin,
          path: '/admin/locations',
        },
        {
          label: 'Alerts',
          icon: Bell,
          path: '/admin/alerts',
        },
      ],
    },
    {
      title: 'Monitoring',
      items: [
        {
          label: 'API Monitoring',
          icon: Activity,
          path: '/admin/api-monitoring',
        },
        {
          label: 'Audit Logs',
          icon: FileText,
          path: '/admin/audit-logs',
        },
      ],
    },
    {
      title: 'System',
      items: [
        {
          label: 'Settings',
          icon: Settings,
          path: '/admin/settings',
        },
        {
          label: 'Admin Roles',
          icon: Shield,
          path: '/admin/roles',
        },
      ],
    },
    {
      title: 'Reports',
      items: [
        {
          label: 'Analytics',
          icon: BarChart3,
          path: '/admin/reports',
        },
        {
          label: 'Feedback',
          icon: MessageSquare,
          path: '/admin/feedback',
        },
      ],
    },
  ];

  // Filter navigation items based on user role
  const filterNavItems = (items: NavItem[]): NavItem[] => {
    return items.filter((item) => {
      if (!item.requiredRole) return true;
      return hasRole(item.requiredRole);
    });
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <>
      {/* Fixed Sidebar - Desktop: always visible, Mobile: slide in */}
      <aside
        className={cn(
          'w-64 xl:w-72 h-screen fixed left-0 top-0 z-50 liquid-glass-medium border-r transition-transform duration-300 ease-in-out',
          'lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo/Brand */}
          <div className="flex-shrink-0 h-16 flex items-center justify-between gap-2 border-b px-6 xl:px-8">
            <div className="flex items-center gap-2">
              <Cloud className="h-6 w-6 xl:h-7 xl:w-7 text-primary flex-shrink-0" />
              <span className="text-lg xl:text-xl font-semibold">SkyCast Admin</span>
            </div>
            {/* Close button for mobile */}
            <button
              onClick={onClose}
              className="lg:hidden p-2 rounded-md hover:bg-accent transition-colors"
              aria-label="Close menu"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation - Scrollable */}
          <nav className="flex-1 overflow-y-auto p-4 xl:p-6 pb-6">
            <div className="space-y-6 xl:space-y-8">
              {navGroups.map((group) => {
                const filteredItems = filterNavItems(group.items);
                if (filteredItems.length === 0) return null;

                return (
                  <div key={group.title}>
                    <h3 className="mb-2 px-3 text-xs xl:text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                      {group.title}
                    </h3>
                    <div className="space-y-1 xl:space-y-1.5">
                      {filteredItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);

                        return (
                          <Link
                            key={item.path}
                            to={item.path}
                            onClick={onClose}
                            className={cn(
                              'flex items-center gap-3 xl:gap-4 rounded-lg px-3 xl:px-4 py-2.5 md:py-3 xl:py-3.5 text-sm xl:text-base font-medium transition-all min-h-[44px]',
                              active
                                ? 'liquid-glass-strong text-primary'
                                : 'text-muted-foreground hover:liquid-glass hover:text-foreground'
                            )}
                          >
                            <Icon className="h-5 w-5 xl:h-6 xl:w-6 flex-shrink-0" />
                            <span>{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
