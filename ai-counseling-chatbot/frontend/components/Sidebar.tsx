import React from 'react';
import { Button } from '@/components/ui/button';
import { Brain, Heart, Target, BookOpen } from 'lucide-react';

export type ChatMode = 'smart_guidance' | 'emotional_support' | 'goal_tracking' | 'study_resources';

const MODES: { key: ChatMode; label: string; icon: React.ReactNode }[] = [
  {
    key: 'smart_guidance',
    label: 'Smart Guidance',
    icon: <Brain className="h-5 w-5 text-purple-500" />,
  },
  {
    key: 'emotional_support',
    label: 'Emotional Support',
    icon: <Heart className="h-5 w-5 text-red-500" />,
  },
  {
    key: 'goal_tracking',
    label: 'Goal Tracking',
    icon: <Target className="h-5 w-5 text-green-500" />,
  },
  {
    key: 'study_resources',
    label: 'Study Resources',
    icon: <BookOpen className="h-5 w-5 text-blue-500" />,
  },
];

interface SidebarProps {
  activeMode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeMode, onModeChange }) => {
  return (
    <div className="space-y-4">
      {MODES.map((mode) => (
        <Button
          key={mode.key}
          variant={activeMode === mode.key ? 'default' : 'outline'}
          className={`w-full flex items-center gap-2 justify-start text-left ${activeMode === mode.key ? 'bg-blue-500 text-white' : ''}`}
          onClick={() => onModeChange(mode.key)}
        >
          {mode.icon}
          <span>{mode.label}</span>
        </Button>
      ))}
    </div>
  );
};

export default Sidebar;
