const express = require('express');
const app = express();
const PORT = 5000;

// ... your other middleware (cors, multer, etc.) go here ...

// This line keeps the backend alive and running forever:
app.listen(PORT, () => {
  console.log(`Backend server is running on port ${PORT}`);
});