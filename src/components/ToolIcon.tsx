import React from 'react';
import {
  Bomb,
  Crosshair,
  Fan,
  Grid2x2,
  Orbit,
  Snowflake,
  Sprout,
} from 'lucide-react';
import type { ToolId } from '../game/types';

export const ToolIcon: React.FC<{ tool: ToolId; className?: string }> = ({
  tool,
  className = 'w-5 h-5',
}) => {
  switch (tool) {
    case 'bomb':
      return <Bomb className={className} />;
    case 'plant':
      return <Sprout className={className} />;
    case 'harpoon':
      return <Crosshair className={className} />;
    case 'fan':
      return <Fan className={className} />;
    case 'freeze':
      return <Snowflake className={className} />;
    case 'vortex':
      return <Orbit className={className} />;
    case 'net':
      return <Grid2x2 className={className} />;
  }
};
