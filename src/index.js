import app from "./app.js"
import dotenv from "dotenv"

dotenv.config({
    path: "C:/WebDevPro/TaskManager_Backend/.env",
});

const port = process.env.PORT

app.listen(port, (req, res) => {
    console.log(`Server is running, go to http://localhost:${port}`);
})
