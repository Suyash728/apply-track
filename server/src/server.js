const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const applicationRoutes = require('./routes/applicationRoutes');
const { HttpError, errorHandler } = require('./middleware/errorHandler');

dotenv.config({ quiet: true });

const app = express();
const port = Number(process.env.PORT || 5000);
const origins = process.env.CORS_ORIGIN || ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.disable('x-powered-by');
app.use(cors({ origin: origins }));
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/applications', applicationRoutes);
app.use((_req, _res, next) => next(new HttpError(404, 'Route not found.')));
app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(port, (error) => {
    if (error) {
      console.error('API failed to listen on port %d (%s).', port, error.code ?? error.name);
      process.exit(1);
    }
    console.log('ApplyTrack API listening on port %d.', port);
  });
}

start().catch((error) => {
  console.error('API startup failed (%s).', error.name);
  process.exit(1);
});
