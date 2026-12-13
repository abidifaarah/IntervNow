"use client";
import { socket } from "@/socket";
import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useUser();

  useEffect(() => {
    if (!user?.id) return;
  
    console.log(`Connecting socket for user: ${user.id}`);
    socket.connect();
  
    const onConnect = () => {
      console.log(`Socket connected for ${user.id}, ID: ${socket.id}`);
      socket.emit("newUser", user.id);
    };
  
    socket.on("connect", onConnect);
  
    return () => {
      console.log(`Disconnecting socket for ${user.id}`);
      socket.disconnect();
    };
  }, [user?.id]);

  return <>{children}</>;
}