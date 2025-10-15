"use client";

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { Baby, Home, Heart, TrendingUp, Bot, Users, LogOut } from "lucide-react";

export default function AppNavbar() {
  const pathname = usePathname();

  const navItems = [
    { href: '/', label: 'Overview', icon: Home },
    { href: '/baby-care', label: 'Baby Care', icon: Baby },
    { href: '/growth', label: 'Growth', icon: TrendingUp },
    { href: '/maternal-health', label: 'Maternal Health', icon: Heart },
    { href: '/ai-assistant', label: 'AI Assistant', icon: Bot },
    { href: '/family', label: 'Family', icon: Users }
  ];

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/signin' });
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom mb-4">
      <div className="container-xl">
        <Link href="/" className="navbar-brand d-flex align-items-center">
          <div 
            className="rounded-2 d-flex align-items-center justify-content-center me-2"
            style={{ 
              width: '32px', 
              height: '32px', 
              backgroundColor: '#e91e63' 
            }}
          >
            <Baby size={20} color="white" />
          </div>
          <span className="fw-bold">Baby Tracker</span>
        </Link>

        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <li key={item.href} className="nav-item me-2">
                  <Link 
                    href={item.href}
                    className={`nav-link d-flex align-items-center px-3 py-2 rounded-2 ${
                      isActive ? 'active bg-light fw-medium' : ''
                    }`}
                    style={{ 
                      border: '1px solid #dee2e6',
                      textDecoration: 'none',
                      color: isActive ? '#495057' : '#6c757d'
                    }}
                  >
                    <Icon size={16} className="me-2" />
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="nav-item">
              <button 
                onClick={handleLogout}
                className="nav-link d-flex align-items-center px-3 py-2 rounded-2 btn btn-link"
                style={{ 
                  border: '1px solid #dee2e6',
                  textDecoration: 'none',
                  color: '#dc3545'
                }}
              >
                <LogOut size={16} className="me-2" />
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}