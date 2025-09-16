import express from "express";
import cors from "cors";

const app = express();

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
import healthCheckRoute from "./routes/healthCheck.route.js"

app.use("/api/v1/healthcheck", healthCheckRoute)


app.get("/", (req, res) => {
    res.send("Welcome to task manager app!");
});

export default app;
