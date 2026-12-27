import { purgeCache } from '@netlify/functions';
import app, { hooks } from '../../server/app.js';

hooks.changed = () => purgeCache({ tags: ['menu'] });

export default (req, context) => app.fetch(req, { ip: context.ip });
export const config = { path: '/api/*' };
