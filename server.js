import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import {v4 as uuidv4} from "uuid";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = 3000;
// when using middleware `hostname` and `port` must be provided below
const app = next({ dev, hostname, port });
const handler = app.getRequestHandler();

let onlineUsers = []

const addUser = (id, socketId)=>{
    const isExist = onlineUsers.find(user => user.socketId === socketId)

    if(!isExist){
        onlineUsers.push({id, socketId});
        console.log(id + "added");
    }
};

const removeUser =(socketId)=>{
    onlineUsers = onlineUsers.filter((user) => user.socketId !== socketId);
    console.log( "removed");

}

const getUser = (id)=>{
    return onlineUsers.find((user)=> user.id=== id);
}

app.prepare().then(() => {
  const httpServer = createServer(handler);

  const io = new Server(httpServer);

  io.on("connection", (socket) => {
    console.log(`New connection: ${socket.id}`);
  
    socket.on("newUser", (userId) => {
      console.log(`User ${userId} connected via socket ${socket.id}`);
      addUser(userId, socket.id);
      console.log("Current online users:", onlineUsers);
    });
  
    socket.on("sendNotification", ({ receiverId, data }) => {
      console.log(`Notification for ${receiverId} from ${socket.id}`);
      const receiver = getUser(receiverId);
      
      if (receiver) {
        console.log(`Routing to ${receiver.socketId}`);
        io.to(receiver.socketId).emit("getNotification", data);
      } else {
        console.log(`User ${receiverId} not found in online users`);
      }
    });

socket.on("disconnect",()=>{
    removeUser(socket.id);
});
  });

  httpServer
    .once("error", (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});