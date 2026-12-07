import { useFrame } from '@react-three/fiber';
import { INTERACTION, RACKS, SHOP } from '../../config/shopConfig';
import { useShopStore } from '../../store/useShopStore';
import { inputState } from '../../store/inputState';
import { playerRuntime } from '../../store/worldRuntime';
import { distanceToSolid, getStaticSolid } from '../../utils/collision';

const DOOR_ID = 'entrance-door';
const DOOR_POINT = { x: 0, z: SHOP.door.z };

function sameTarget(a, b) {
  return (a?.id ?? null) === (b?.id ?? null) && (a?.label ?? null) === (b?.label ?? null);
}

// Finds the nearest interactable, publishes it for the prompt, and handles
// the E key and the mobile interact button. Both set inputState.interactPressed.
export default function InteractionSystem() {
  useFrame(() => {
    const state = useShopStore.getState();
    const rt = playerRuntime;

    if (!state.hasEnteredShop) {
      inputState.interactPressed = false;
      if (state.nearbyInteractable) state.setNearbyInteractable(null);
      return;
    }

    let best = null;

    // Racks and the door are ignored while a rack panel is open.
    if (!state.activeRackId) {
      const doorDist = Math.hypot(rt.x - DOOR_POINT.x, rt.z - DOOR_POINT.z);
      if (doorDist <= INTERACTION.radius) {
        best = {
          type: 'door',
          id: DOOR_ID,
          distance: doorDist,
          label: state.doorOpen ? 'Close door' : 'Open door',
        };
      }

      for (const rack of RACKS) {
        const solid = getStaticSolid(rack.id);
        if (!solid) continue;
        const d = distanceToSolid(rt.x, rt.z, solid);
        if (d <= INTERACTION.radius && (!best || d < best.distance)) {
          best = {
            type: 'rack',
            id: rack.id,
            distance: d,
            label: `Browse ${rack.title}`,
          };
        }
      }
    }

    const next = best ? { type: best.type, id: best.id, label: best.label } : null;
    if (!sameTarget(state.nearbyInteractable, next)) {
      state.setNearbyInteractable(next);
    }

    if (inputState.interactPressed) {
      inputState.interactPressed = false;

      if (state.activeRackId) {
        state.closeRack();
        return;
      }

      if (best?.type === 'door') {
        const wasOpen = state.doorOpen;
        state.toggleDoor();
        state.showToast(wasOpen ? 'Entrance door closed' : 'Entrance door opened');
      } else if (best?.type === 'rack') {
        const rack = RACKS.find((r) => r.id === best.id);
        state.openRack(best.id);
        state.showToast(`${rack.title}: browse products`);
      }
    }
  });

  return null;
}