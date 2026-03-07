const mongoose = require("mongoose");
const { connectDB, disconnectDB } = require("./shared");

const clearAllCollections = async () => {
  await connectDB();
  const collections = mongoose.connection.collections;

  for (const key in collections) {
    const collection = collections[key];
    console.log(`🧹 Clearing collection: ${key}`);
    await collection.deleteMany();
  }

  console.log("✅ All collections cleared successfully");
  await disconnectDB();
};

clearAllCollections().catch((err) => {
  console.error("❌  Clear operation failed:", err);
  process.exit(1);
});
