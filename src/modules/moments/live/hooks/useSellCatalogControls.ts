import { liveSocketGateway } from '../transport/liveSocketGateway';
import { getLiveCapabilities } from '../domain/capabilities';
import { useLiveSession } from '../state/LiveSessionContext';

type SellCatalogCoreActions = {
  displayMenu?: () => void;
  highlightMenu?: (menuId?: string | null) => void;
  removeMenu?: (menuId?: string | null) => void;
  placeOrder?: (payload: Record<string, any>) => void;
};

export const useSellCatalogControls = (coreActions?: SellCatalogCoreActions) => {
  const { state, dispatch } = useLiveSession();
  const capabilities = getLiveCapabilities(state.mode);

  const displayMenu = () => {
    if (coreActions?.displayMenu) {
      coreActions.displayMenu();
      return;
    }
    if (!capabilities.catalog || !state.channelName) return;
    liveSocketGateway.emitDisplayMenu(state.channelName);
  };

  const highlightMenu = (menuId?: string | null) => {
    if (coreActions?.highlightMenu) {
      coreActions.highlightMenu(menuId);
      return;
    }
    if (!capabilities.catalog || !state.channelName || !menuId) return;
    liveSocketGateway.emitHighlightMenu(state.channelName, menuId);
  };

  const removeMenu = (menuId?: string | null) => {
    if (coreActions?.removeMenu) {
      coreActions.removeMenu(menuId);
      return;
    }
    if (!capabilities.catalog || !state.channelName || !menuId) return;
    liveSocketGateway.emitRemoveMenu(state.channelName, menuId);
  };

  const addMenu = (menuIds: string[]) => {
    if (!capabilities.catalog || !state.channelName || !Array.isArray(menuIds) || !menuIds.length) {
      return;
    }
    liveSocketGateway.emitAddMenu(state.channelName, menuIds);
  };

  const placeOrder = (payload: Record<string, any>) => {
    if (!capabilities.catalog || !payload) return;
    if (coreActions?.placeOrder) {
      coreActions.placeOrder(payload);
      return;
    }
    liveSocketGateway.emitPlaceOrder(payload);
  };

  const openBrowseItems = () => {
    if (!capabilities.catalog) return;
    dispatch({ type: 'SET_MODAL', payload: { key: 'browseItems', value: true } });
  };

  const openSellBrowse = () => {
    if (!capabilities.catalog) return;
    dispatch({ type: 'SET_MODAL', payload: { key: 'sellBrowse', value: true } });
  };

  const openFoodProduct = () => {
    if (!capabilities.catalog) return;
    displayMenu();
    dispatch({ type: 'SET_MODAL', payload: { key: 'foodProduct', value: true } });
  };

  return {
    catalogEnabled: capabilities.catalog,
    salesActionsEnabled: capabilities.salesActions,
    orderEvent: state.orderEvent,
    displayMenu,
    addMenu,
    highlightMenu,
    removeMenu,
    placeOrder,
    openBrowseItems,
    openSellBrowse,
    openFoodProduct,
  };
};
