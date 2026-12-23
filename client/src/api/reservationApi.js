/** 충전기 예약 API 호출 (8.5) */
import axiosClient from "./axiosClient.js";

export async function getSlots(statId, date) {
  const { data } = await axiosClient.get("/reservations/slots", { params: { statId, date } });
  return data.data; // { date, slots: [{ time, status }] }
}

export async function createReservation({ statId, date, timeSlot }) {
  const { data } = await axiosClient.post("/reservations", { statId, date, timeSlot });
  return data.data; // { reservation }
}

export async function listMyReservations(scope) {
  const { data } = await axiosClient.get("/reservations/me", { params: { scope } });
  return data.data; // { reservations }
}

export async function updateReservation(id, { date, timeSlot }) {
  const { data } = await axiosClient.patch(`/reservations/${id}`, { date, timeSlot });
  return data.data; // { reservation }
}

export async function cancelReservation(id) {
  const { data } = await axiosClient.delete(`/reservations/${id}`);
  return data.data; // { reservation } (status: CANCELLED)
}
