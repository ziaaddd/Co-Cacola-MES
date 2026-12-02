const cors = require('cors');
const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('node:path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { corsOrigins, validateTrustProxy } = require('./config/env');
const errorHandler = require('./middlewares/errorHandler');
const notFound = require('./middlewares/notFound');
const apiRoutes = require('./routes');

const app = express();
const openApiSpec = YAML.load(path.join(__dirname, '..', 'docs', 'openapi.yaml'));
const trustProxy = validateTrustProxy();
if (trustProxy > 0) {
  // Trust the hosting proxy so request IPs are taken from the forwarded client address.
  // TRUST_PROXY must match the actual number of proxy hops in front of the API.
  app.set('trust proxy', trustProxy);
}
app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    exposedHeaders: [
      'Retry-After',
      'RateLimit-Policy',
      'RateLimit-Limit',
      'RateLimit-Remaining',
      'RateLimit-Reset'
    ],
    origin(origin, callback) {
      if (!origin || corsOrigins.includes(origin)) return callback(null, true);
      const error = new Error('Origin is not allowed by CORS');
      error.statusCode = 403;
      return callback(error);
    }
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/', (req, res) => res.json({ name: 'Coca-Cola MES API', status: 'running' }));
app.get('/api-docs.json', (req, res) => res.json(openApiSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
