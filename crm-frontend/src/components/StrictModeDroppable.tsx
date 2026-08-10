import React, { useEffect, useState } from 'react';
import { Droppable, DroppableProps } from '@hello-pangea/dnd';

/**
 * React 18 Strict Mode causes the Droppable component to mount, unmount, and mount again.
 * This corrupts the internal state of react-beautiful-dnd (and @hello-pangea/dnd), 
 * causing the drag-and-drop to completely freeze during the drop animation.
 * 
 * This wrapper defers the mounting of the Droppable until after the initial React 18 
 * Strict Mode flush, completely bypassing the fatal freeze bug.
 */
export const StrictModeDroppable = ({ children, ...props }: DroppableProps) => {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const animation = requestAnimationFrame(() => setEnabled(true));
    return () => {
      cancelAnimationFrame(animation);
      setEnabled(false);
    };
  }, []);

  if (!enabled) {
    return null;
  }

  return <Droppable {...props}>{children}</Droppable>;
};
