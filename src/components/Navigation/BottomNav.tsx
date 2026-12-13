import { Activity, Calendar, Settings, Sun } from 'lucide-react';

export type AppTab = 'today' | 'history' | 'lifestyle' | 'settings';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const NAV_ITEMS: { id: AppTab; label: string; icon: typeof Sun }[] = [
  { id: 'today', label: 'Today', icon: Sun },
  { id: 'history', label: 'Routine', icon: Calendar },
  { id: 'lifestyle', label: 'Lifestyle', icon: Activity },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#D1D5DB] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgba(17,24,39,0.05)]"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around gap-1 px-2 py-2">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[52px] min-w-[74px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-[#263D5A] text-white'
                  : 'text-[#4B5563] hover:bg-[#F1F3F5] hover:text-[#111827]'
              }`}
            >
              <Icon
                className={`h-5 w-5 ${
                  isActive ? 'stroke-[2.2] text-white' : 'stroke-[2] text-[#4B5563]'
                }`}
              />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
