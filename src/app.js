import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();

app.use(cookieParser());

//basic configurations
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));

// CORS configurations
app.use(
    cors({
        origin: process.env.ORIGIN ? process.env.ORIGIN.split(",") : "http://localhost:5173",
        credentials: true,
        methods: ["GET", "PUT", "POST", "HEAD", "PATCH"],
        allowedHeaders: ["Content-Type", "Authorization"],
    }),
);

//routes
import healthCheckRoute from "./routes/healthCheck.route.js";
import authRoute from "./routes/auth.route.js";
import taskRouter from "./routes/task.route.js"

app.use("/api/v1/healthcheck", healthCheckRoute);
app.use("/api/v1/auth", authRoute);
app.use("api/v1/task", taskRouter)

//server running checker
app.get("/", (req, res) => {
    res.send("Welcome to task manager app!");
});

export default app;
