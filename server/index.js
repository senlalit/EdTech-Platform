const express = require("express");
const app = express();
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({ path: path.resolve(__dirname, ".env") });

const userRoutes = require("./routes/User");
const profileRoutes = require("./routes/Profile");
const paymentRoutes = require("./routes/Payments");
const courseRoutes = require("./routes/Course");

const database = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const {cloudinaryConnect } = require("./config/cloudinary");
const fileUpload = require("express-fileupload");
const PORT = process.env.PORT || 4000;

//database connect
database.connect();
const allowedOrigins = [
	"https://studynotion-lalit.vercel.app",
	"http://localhost:3000",
	process.env.FRONTEND_URL,
].filter(Boolean);

//middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
	cors({
		origin: (origin, callback) => {
			if (!origin || allowedOrigins.includes(origin)) {
				callback(null, true);
			} else {
				callback(new Error("Not allowed by CORS"));
			}
		},
		credentials: true,
	})
);

app.use(
	fileUpload({
		useTempFiles:true,
		tempFileDir:"/tmp",
	})
)
//cloudinary connection
cloudinaryConnect();

//routes
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/profile", profileRoutes);
app.use("/api/v1/course", courseRoutes);
app.use("/api/v1/payment", paymentRoutes);

// Route aliases for backward compatibility without /api/v1
app.use("/auth", userRoutes);
app.use("/profile", profileRoutes);
app.use("/course", courseRoutes);
app.use("/payment", paymentRoutes);

//def route and health checks
app.get("/", (req, res) => {
	return res.json({
		success:true,
		message:'Your server is up and running....'
	});
});

app.get("/api/v1/health", (req, res) => {
	return res.json({
		success: true,
		message: "Server is healthy",
		timestamp: new Date().toISOString(),
	});
});

app.get("/health", (req, res) => {
	return res.json({
		success: true,
		message: "Server is healthy",
		timestamp: new Date().toISOString(),
	});
});

if (require.main === module) {
	app.listen(PORT, () => {
		console.log(`App is running at ${PORT}`);
	});
}

module.exports = app;


