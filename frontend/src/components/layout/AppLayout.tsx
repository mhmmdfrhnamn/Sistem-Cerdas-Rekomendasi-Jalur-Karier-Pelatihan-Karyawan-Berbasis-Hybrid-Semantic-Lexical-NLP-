import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { UserProfile, UserRole } from '../../types';

interface AppLayoutProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentRole: UserRole;
  setCurrentRole: (role: UserRole) => void;
  currentUser: UserProfile | null;
  onLogout: () => void;
  rolesCount?: number;
  coursesCount?: number;
  taxonomiesCount?: number;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeTab,
  setActiveTab,
  currentRole,
  setCurrentRole,
  currentUser,
  onLogout,
  rolesCount,
  coursesCount,
  taxonomiesCount,
  children,
}) => {
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentRole={currentRole}
        setCurrentRole={setCurrentRole}
        currentUser={currentUser}
        onLogout={onLogout}
        rolesCount={rolesCount}
        coursesCount={coursesCount}
        taxonomiesCount={taxonomiesCount}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          activeTab={activeTab}
          currentRole={currentRole}
          currentUser={currentUser}
          onLogout={onLogout}
        />

        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/70">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
