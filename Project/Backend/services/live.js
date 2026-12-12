import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import Ticket from "../models/Ticket.js";
import User from "../models/User.js";

let io;
export function attachLive(server) {
  io = new Server(server, { cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" } });
  io.use(async (socket, next) => {
    const { token, guestToken, ticketId } = socket.handshake.auth;
    try {
      if (token) {
        const claims = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findOne({ _id: claims.userId, isActive: true });
        if (user && user.sessionVersion === (claims.version || 0)) {
          socket.data.room = "company:" + user.companyId;
          return next();
        }
      } else if (typeof guestToken === "string" && typeof ticketId === "string" &&
          await Ticket.exists({ _id: ticketId, guestToken })) {
        socket.data.room = "ticket:" + ticketId;
        return next();
      }
    } catch {
      return next(new Error("Session expired"));
    }
    next(new Error("Invalid session"));
  });
  io.on("connection", (socket) => socket.join(socket.data.room));
}

// Broadcast only a refresh signal. Reads always go through the API's permission checks.
export function notify(ticket) {
  io?.to("company:" + ticket.companyId).to("ticket:" + ticket._id).emit("refresh");
}
