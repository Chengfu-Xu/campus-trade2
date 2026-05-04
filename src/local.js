import app from './server.js';

const port = process.env.PORT || 3000;

app.listen(port, () => {
  console.log(`Campus Trade running on port ${port}`);
});
