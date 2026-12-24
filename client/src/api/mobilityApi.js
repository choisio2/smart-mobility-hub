/** 모빌리티 공공 API 프록시 호출 (8.3) */
import axiosClient from "./axiosClient.js";

function boundsToParams(bounds) {
  if (!bounds) return {};
  const { swLat, swLng, neLat, neLng } = bounds;
  return { swLat, swLng, neLat, neLng };
}

export async function listEv(bounds) {
  const { data } = await axiosClient.get("/mobility/ev", { params: boundsToParams(bounds) });
  return data.data; // { stations, updatedAt, source }
}

export async function getEvDetail(statId) {
  const { data } = await axiosClient.get(`/mobility/ev/${statId}`);
  return data.data; // { station, source }
}

export async function listBikes(bounds) {
  const { data } = await axiosClient.get("/mobility/bikes", { params: boundsToParams(bounds) });
  return data.data; // { stations, updatedAt, source }
}

export async function getSummary() {
  const { data } = await axiosClient.get("/mobility/summary");
  return data.data; // { availableChargers, availableBikes, updatedAt, source }
}
