"use client";
import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
// Should be EXACTLY the same import path everywhere
import { socket } from "@/socket"; 
import { toast } from "react-toastify";

interface Notification {
  id: string;
  message: string;
  reclamationId: string;
  timestamp: string;
}

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [count, setCount] = useState(0);
  const { user } = useUser();

  useEffect(() => {
    console.log("Setting up notification listener...");
    
    const handleNotification = (notification: any) => {
      console.log("Received notification:", notification);
      setNotifications(prev => [notification, ...prev]);
    };
  
    socket.on("getNotification", handleNotification);
  
    return () => {
      socket.off("getNotification", handleNotification);
    };
  }, []);

  const clearNotifications = () => {
    setNotifications([]);
    setCount(0);
  };

  return { notifications, count, clearNotifications };
};