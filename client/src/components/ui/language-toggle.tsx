import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { Languages } from "lucide-react";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setLanguage(language === 'en' ? 'ja' : 'en')}
      className="font-mono text-xs"
      data-testid="button-language-toggle"
    >
      <Languages className="mr-2 h-4 w-4" />
      {language === 'en' ? 'English' : '日本語'}
    </Button>
  );
}
