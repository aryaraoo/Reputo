import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { FloatingChatBot } from '@/components/chat/FloatingChatBot';
import { useAuth } from '@/hooks/useAuth';
import { LogOut, Shield, ArrowLeft } from 'lucide-react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b-2 border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => navigate('/')}
              className="font-bold hover:bg-primary/10"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <h1 className="text-2xl font-black bg-gradient-primary bg-clip-text text-transparent">REPUTO</h1>
            <span className="text-lg font-bold text-muted-foreground">
              Welcome, {profile?.display_name || user?.email}
            </span>
          </div>
          
          <div className="flex items-center gap-3">
            <ThemeToggle />
            {profile?.role === 'admin' && (
              <Button variant="outline" onClick={() => navigate('/admin')} className="font-bold">
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            )}
            <Button variant="outline" onClick={handleSignOut} className="font-bold">
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
      
      {children}
      
      {/* Floating AI Assistant */}
      <FloatingChatBot businessData={[]} />
    </div>
  );
};