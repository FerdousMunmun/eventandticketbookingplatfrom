import express from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.route";
import userRouter from "./modules/users/user.route";
import eventRouter from "./modules/events/event.route";


const app = express();
app.use(cors({origin: "http://localhost:3000"}))
app.use(express.json())
app.use(express.urlencoded({extended: true}));



app.get("/", async(req, res) =>{
    res.send("Hello World")
});

app.use("/api/auth", authRouter);
app.use("/api/users", userRouter);
app.use("/api/events", eventRouter);

export default app