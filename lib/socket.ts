import { io } from "socket.io-client";


export const socket = (token: string | null) => {
    const s = io("http://localhost:3000", {
        path: "/socket.io",
        transports: ["websocket"],
        withCredentials: true,
        autoConnect: false,
        auth: {
            token
        },
    })
    return s
}
