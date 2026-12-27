import React from 'react';
import {
  ArrowUpFromLine,
  Bomb,
  CircleDot,
  Disc,
  Fan,
  Grid2x2,
  Lamp,
  Magnet,
  Orbit,
  Snowflake,
  Sparkles,
  Spline,
  Sprout,
  Sun,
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
      return <CircleDot className={className} />;
    case 'fan':
      return <Fan className={className} />;
    case 'freeze':
      return <Snowflake className={className} />;
    case 'vortex':
      return <Orbit className={className} />;
    case 'net':
      return <Grid2x2 className={className} />;
    case 'bubble':
      return <Sparkles className={className} />;
    case 'magnet':
      return <Magnet className={className} />;
    case 'geyser':
      return <ArrowUpFromLine className={className} />;
    case 'prism':
      return <Sun className={className} />;
    case 'sponge':
      return <Disc className={className} />;
    case 'lantern':
      return <Lamp className={className} />;
    case 'bridge':
      return <Spline className={className} />;
  }
};
