module.exports = {
     uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/stackoverflow-clone',
    options: {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
    }
};