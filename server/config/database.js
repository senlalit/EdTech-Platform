const mongoose = require("mongoose");

require("dotenv").config();

exports.connect = () => {
    const tryConnect = async () => {
        try {
            await mongoose.connect(process.env.MONGODB_URL);
            console.log("DB Connected Successfully");
        } catch (error) {
            console.log("DB Connection Failed, retrying in 4s...", error.message);
            setTimeout(tryConnect, 4000);
        }
    };
    tryConnect();
};