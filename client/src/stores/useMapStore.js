/** 지도 화면 UI 상태 (10.4). 충전소·대여소 목록 자체는 서버 데이터라 MobilityMap의 로컬 상태로 둔다. */
import { create } from "zustand";

export const useMapStore = create((set) => ({
  layer: "EV", // "EV" | "BIKE" (한 번에 한 종류만 본다)
  selected: null, // { type: "EV"|"BIKE", id, station }
  bounds: null, // { swLat, swLng, neLat, neLng }

  setLayer(layer) {
    set({ layer });
  },
  select(selected) {
    set({ selected });
  },
  clear() {
    set({ selected: null });
  },
  setBounds(bounds) {
    set({ bounds });
  },
}));
