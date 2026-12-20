const path = require('path');
const { parsed: env } = require('dotenv').config({
  path: path.resolve(__dirname, '../.env'),
  override: true,
});

const mongoose = require('mongoose');
const app = require('./app');

const port = env && env.PORT;
if (!port) {
  throw new Error('PORT must be set in the project .env file');
}

const mongoUri =
  env && env.MONGO_URI ||
  env && env.MONGODB_URI ||
  'mongodb://127.0.0.1:27017/santalogistics';

async function startServer() {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB is connected');

    app.listen(port, () => {
      console.log(`Server is running on port ${port}`);
    });
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };