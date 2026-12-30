import { delay, http, HttpResponse } from 'msw';

import { calculationMethods, fastMissReasons, reminderTypes } from './db';
import { api, ok } from './utils';

export const lookupsHandlers = [
  http.get(api('/lookups/calculation-methods'), async () => {
    await delay(400);

    return HttpResponse.json(ok(calculationMethods));
  }),

  http.get(api('/lookups/fast-miss-reasons'), async () => {
    await delay(400);

    return HttpResponse.json(ok(fastMissReasons));
  }),

  http.get(api('/lookups/reminder-types'), async () => {
    await delay(400);

    return HttpResponse.json(ok(reminderTypes));
  }),
];
