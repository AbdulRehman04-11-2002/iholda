import { liveSocketGateway } from '../transport/liveSocketGateway';
import { getLiveCapabilities } from '../domain/capabilities';
import { useLiveSession } from '../state/LiveSessionContext';

export const useSellCatalogControls = () => {
  const { state, dispatch } = useLiveSession();
  const capabilities = getLiveCapabilities(state.mode);

  const displayMenu = () => {
    if (!capabilities.catalog || !state.channelName) return;
    liveSocketGateway.emitDisplayMenu(state.channelName);
  };

  const highlightMenu = (menuId?: string | null) => {
    if (!capabilities.catalog || !state.channelName || !menuId) return;
    liveSocketGateway.emitHighlightMenu(state.channelName, menuId);
  };

  const removeMenu = (menuId?: string | null) => {
    if (!capabilities.catalog || !state.channelName || !menuId) return;
    liveSocketGateway.emitRemoveMenu(state.channelName, menuId);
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
    dispatch({ type: 'SET_MODAL', payload: { key: 'foodProduct', value: true } });
  };

  return {
    catalogEnabled: capabilities.catalog,
    salesActionsEnabled: capabilities.salesActions,
    displayMenu,
    highlightMenu,
    removeMenu,
    openBrowseItems,
    openSellBrowse,
    openFoodProduct,
  };
};
