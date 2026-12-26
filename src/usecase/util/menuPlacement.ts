export interface VerticalFrame {
  top: number;
  height: number;
}

interface MenuPlacementInput {
  menuHeight: number;
  message: VerticalFrame;
  container: VerticalFrame;
}

const GAP = 8;
const SELECTION_TOOLBAR_SPACE = 56;

// The system selection toolbar opens above the selected text, so the menu prefers the space below.
export const menuTop = ({ message, container, menuHeight }: MenuPlacementInput): number => {
  const messageTop = message.top - container.top;
  const below = messageTop + message.height + GAP;
  const lowest = container.height - menuHeight - GAP;
  if (below <= lowest) return Math.max(below, GAP);
  const above = messageTop - SELECTION_TOOLBAR_SPACE - menuHeight - GAP;
  return above >= GAP ? above : Math.max(lowest, GAP);
};
