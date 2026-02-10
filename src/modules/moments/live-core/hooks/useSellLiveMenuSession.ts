import { useEffect, useMemo, useState } from 'react';
import {
  emitDisplayMenu,
  emitHighlightMenu,
  emitRemoveMenu,
  subscribeSessionEvents,
} from '../socket/liveSocketBridge';

interface UseSellLiveMenuSessionParams {
  channelName?: string;
  userId?: string;
  enabled: boolean;
}

interface MenuItem {
  _id: string;
  isHighlighted?: boolean;
  [key: string]: unknown;
}

export const useSellLiveMenuSession = ({
  channelName,
  userId,
  enabled,
}: UseSellLiveMenuSessionParams) => {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [highlightMenuId, setHighlightMenuId] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const unsubscribe = subscribeSessionEvents(
      {
        channelName,
        userId,
      },
      {
        onDisplayMenu: payload => {
          const items = Array.isArray(payload?.menuItems?.products)
            ? payload.menuItems.products
            : [];
          setMenus(items);
        },
        onRemoveMenu: payload => {
          const items = Array.isArray(payload?.menu?.products) ? payload.menu.products : [];
          setMenus(items);
        },
        onAddMenu: payload => {
          const items = Array.isArray(payload?.menu?.products) ? payload.menu.products : [];
          setMenus(items);
        },
        onHighlightMenu: payload => {
          const id = typeof payload?.menu?._id === 'string' ? payload.menu._id : null;
          setHighlightMenuId(id);
        },
        onOrderStatusUpdated: payload => {
          const id = typeof payload?.menu === 'string' ? payload.menu : null;
          if (id) setHighlightMenuId(id);
        },
      }
    );

    emitDisplayMenu(channelName);

    return () => {
      unsubscribe();
    };
  }, [channelName, enabled, userId]);

  const highlightedItem = useMemo(() => {
    if (!menus.length) return null;
    if (highlightMenuId) {
      return menus.find(menu => menu._id === highlightMenuId) ?? null;
    }

    return menus.find(menu => menu.isHighlighted) ?? null;
  }, [highlightMenuId, menus]);

  return {
    menus,
    highlightMenuId,
    highlightedItem,
    requestDisplayMenu: () => emitDisplayMenu(channelName),
    removeMenu: (menuId?: string) => emitRemoveMenu(channelName, menuId),
    highlightMenu: (menuId?: string) => emitHighlightMenu(channelName, menuId),
  };
};
