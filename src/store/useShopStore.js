import { create } from 'zustand';

// Low-frequency UI and game-flow state only.
// Per-frame data lives in inputState.js.
export const useShopStore = create((set) => ({
  // Loading
  isLoading: true,
  loadingProgress: 0,
  setLoadingProgress: (value) => set({ loadingProgress: value }),
  finishLoading: () => set({ isLoading: false }),

  // Entry flow
  hasEnteredShop: false,
  enterShop: () => set({ hasEnteredShop: true }),

  // Camera
  cameraMode: 'third', // 'first' | 'third'
  toggleCameraMode: () =>
    set((state) => ({ cameraMode: state.cameraMode === 'third' ? 'first' : 'third' })),

  // Entrance door
  doorOpen: false,
  toggleDoor: () => set((state) => ({ doorOpen: !state.doorOpen })),

  // Interaction
  nearbyInteractable: null, // { type: 'door' | 'rack', id, label }
  setNearbyInteractable: (target) => set({ nearbyInteractable: target }),
  activeRackId: null,
  openRack: (id) => set({ activeRackId: id }),
  closeRack: () => set({ activeRackId: null }),

  // Device
  isTouchDevice: false,
  setIsTouchDevice: (value) => set({ isTouchDevice: value }),
  isMobileLayout: false,
  setIsMobileLayout: (value) => set({ isMobileLayout: value }),

  // Notification toast
  toast: null,
  showToast: (message) => set({ toast: { message, id: Date.now() } }),
  clearToast: () => set({ toast: null }),
}));