import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.route";
import userRouter from "./modules/users/user.route";
import eventRouter from "./modules/events/event.route";
import bookingRouter from "./modules/bookings/booking.route";


const app = express();
app.use(cors({origin: "http://localhost:3000"}))
app.use(express.json())
app.use(express.urlencoded({extended: true}));



app.get("/", async(req, res) =>{
    res.send("Hello World")
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

export default app