import { Link, useLocation } from "wouter";
import { LanguageToggle } from "./ui/language-toggle";
import { useStore } from "@/lib/store";
import { useLanguage } from "@/lib/i18n";
import { Button } from "./ui/button";
import { LogOut, History, Monitor } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout, currentUser } = useStore();
  const { t } = useLanguage();
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center text-primary-foreground font-bold text-xl">
              K
            </div>
            <h1 className="font-bold text-lg hidden sm:block tracking-tight">
              {t('app.title')}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <span className="text-sm text-muted-foreground hidden sm:inline-block mr-2">
                  {currentUser?.name}
                </span>
                
                <nav className="flex items-center gap-1 mr-2 border-r pr-2">
                  <Link href="/">
                    <Button variant={location === '/' ? 'secondary' : 'ghost'} size="sm">
                      <Monitor className="w-4 h-4 mr-2" />
                      {t('nav.kiosk')}
                    </Button>
                  </Link>
                  <Link href="/history">
                    <Button variant={location === '/history' ? 'secondary' : 'ghost'} size="sm">
                      <History className="w-4 h-4 mr-2" />
                      {t('nav.history')}
                    </Button>
                  </Link>
                </nav>
              </>
            )}
            
            <LanguageToggle />
            
            {isAuthenticated && (
              <Button variant="ghost" size="icon" onClick={logout} title={t('nav.logout')}>
                <LogOut className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  );
}
