/** 인증 API 호출 (8.2) */
import axiosClient from "./axiosClient.js";

export async function signup({ email, password, nickname }) {
  const { data } = await axiosClient.post("/auth/signup", { email, password, nickname });
  return data.data; // { token, user }
}

export async function login({ email, password }) {
  const { data } = await axiosClient.post("/auth/login", { email, password });
  return data.data; // { token, user }
}

export async function getMe() {
  const { data } = await axiosClient.get("/auth/me");
  return data.data; // { user }
}
