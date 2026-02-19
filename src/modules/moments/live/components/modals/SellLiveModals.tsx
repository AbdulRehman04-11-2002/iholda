import React from 'react';

import FoodProductModal from '../../../components/FoodProductModal';
import { BrowseItems } from '../../../components/BrowseItems';
import { SellBrowseModal } from '../../../components/SellBrowseModal';

type SellLiveModalsProps = {
  menuID?: string;
  liveMenus: any[];
  channelName?: string | null;
  liveSellerId?: string | null;
  foodProductVisible: boolean;
  browseItemsVisible: boolean;
  sellBrowseVisible: boolean;
  onCloseFoodProduct: () => void;
  onCloseBrowseItems: () => void;
  onCloseSellBrowse: () => void;
  onAddMenu: (ids: string[]) => void;
  onRemoveMenu: (id?: string | null) => void;
  onHighlightMenu: (id?: string | null) => void;
};

export const SellLiveModals = ({
  menuID,
  liveMenus,
  channelName,
  liveSellerId,
  foodProductVisible,
  browseItemsVisible,
  sellBrowseVisible,
  onCloseFoodProduct,
  onCloseBrowseItems,
  onCloseSellBrowse,
  onAddMenu,
  onRemoveMenu,
  onHighlightMenu,
}: SellLiveModalsProps) => {
  return (
    <>
      <FoodProductModal
        foodData={liveMenus}
        visible={foodProductVisible}
        setIsVisible={(value: any) => {
          if (!value) onCloseFoodProduct();
        }}
        removeMenu={onRemoveMenu}
        highlightMenu={onHighlightMenu}
      />

      <BrowseItems
        isVisible={browseItemsVisible}
        setIsVisible={(value: any) => {
          if (!value) onCloseBrowseItems();
        }}
        channelName={channelName}
        liveSellerId={liveSellerId}
        liveMenus={liveMenus}
      />

      <SellBrowseModal
        menuID={menuID || ''}
        menus={liveMenus || []}
        onAddMenu={onAddMenu}
        onRemoveMenu={onRemoveMenu}
        isVisible={sellBrowseVisible}
        setIsVisible={(value: any) => {
          if (!value) onCloseSellBrowse();
        }}
      />
    </>
  );
};
