import 'dotenv/config';
import { buildApp } from './app.js';
import { getRuntimeEnv } from './config/runtime.js';

const start = async () => {
  const runtimeEnv = getRuntimeEnv();
  const app = await buildApp();
  const port = runtimeEnv.PORT;
  await app.listen({ port, host: '0.0.0.0' });
};

start();
