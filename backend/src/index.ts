import "dotenv/config";

import connectDB from "./config/db";
import app from "./app";

const PORT: number = process.env.PORT ? parseInt(process.env.PORT, 10) : 4000;

connectDB();

app.listen(PORT, () => {
    console.log(`Backend listening on port ${PORT}`);
});
