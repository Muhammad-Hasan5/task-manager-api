import app from "./app.js";
import dotenv from "dotenv";
import connectDB from "./db/connection.db.js";

dotenv.config({
    path: "C:/WebDevPro/TaskManager_Backend/.env",
});

const port = process.env.PORT;
const connection_URI = process.env.MONGO_DB_CONNECTION_URI;

connectDB(connection_URI)
    .then(() => {
        app.listen(port, (req, res) => {
            console.log(`Server is running go to http://localhost:${port}`);
        });
    })
    .catch((error) => {
        console.log("there is a problem", error);
    });
