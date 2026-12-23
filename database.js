const mongoose = require('mongoose');

let pendingConnection;

function connectToDatabase(uri) {
  if (mongoose.connection.readyState === 1) {
    return Promise.resolve(mongoose);
  }

  if (!pendingConnection) {
    pendingConnection = mongoose.connect(uri)
      .then((connection) => {
        pendingConnection = undefined;
        return connection;
      })
      .catch((error) => {
        pendingConnection = undefined;
        throw error;
      });
  }

  return pendingConnection;
}

module.exports = { connectToDatabase };
