/** 찜 API 호출 (8.4) */
import axiosClient from "./axiosClient.js";

export async function listFavorites() {
  const { data } = await axiosClient.get("/favorites/me");
  return data.data; // { favorites }
}

export async function addFavorite(target) {
  const { data } = await axiosClient.post("/favorites", target);
  return data.data; // { favorite }
}

export async function removeFavorite(type, targetId) {
  const { data } = await axiosClient.delete(`/favorites/${type}/${encodeURIComponent(targetId)}`);
  return data.data; // { deleted: true }
}
