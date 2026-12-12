import { io } from "socket.io-client";
import { normalizedBaseUrl } from "./axios";

export function connectLive(auth, refresh) {
  const origin = new URL(normalizedBaseUrl, window.location.origin).origin;
  const socket = io(origin, { auth });
  socket.on("connect", refresh);
  socket.on("refresh", refresh);
  return socket;
}
