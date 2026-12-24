/** 에코 시티 API 호출 (21.6) */
import axiosClient from "./axiosClient.js";

export async function getEcoSummary() {
  const { data } = await axiosClient.get("/eco/summary");
  return data.data; // { points, level, levelName, ..., thisMonth }
}

export async function getEcoLevels() {
  const { data } = await axiosClient.get("/eco/levels");
  return data.data; // { levels, rules, reservationPoints, maxDaysBack }
}

export async function listEcoActivities(month) {
  const { data } = await axiosClient.get("/eco/activities", { params: { month } });
  return data.data; // { month, activities }
}

export async function createEcoActivity(values) {
  const { data } = await axiosClient.post("/eco/activities", values);
  return data.data; // { activity, earnedPoints, levelUp, notice }
}

export async function updateEcoActivity(id, values) {
  const { data } = await axiosClient.patch(`/eco/activities/${id}`, values);
  return data.data; // { activity, notice }
}

export async function updateSeenLevel() {
  const { data } = await axiosClient.patch("/eco/seen-level");
  return data.data; // { lastSeenLevel }
}

export async function deleteEcoActivity(id) {
  const { data } = await axiosClient.delete(`/eco/activities/${id}`);
  return data.data; // { id }
}
