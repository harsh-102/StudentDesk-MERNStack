import mongoose from 'mongoose';

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studentdesk';

  if (uri.includes('<db_username>') || uri.includes('<username>') || uri.includes('<password>')) {
    console.error(
      'MongoDB config error: Replace the <db_username> / <password> placeholder in backend/.env with your actual MongoDB Atlas Database Access credentials.'
    );
    process.exit(1);
  }

  const hasDbNameInUri = /mongodb(\+srv)?:\/\/[^/]+\/[^?]+/.test(uri);

  try {
    const conn = await mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
      ...(hasDbNameInUri ? {} : { dbName: 'studentdesk' }),
    });
    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
