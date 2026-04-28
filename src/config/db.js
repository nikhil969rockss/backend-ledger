import mongoose from "mongoose";

async function connectToDB() {
  await mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
      console.log("server is connected to DB");
    })
    .catch((err) => {
      console.log("Error connecting to DB");
      process.exit(1);
    });
}

export default connectToDB;
