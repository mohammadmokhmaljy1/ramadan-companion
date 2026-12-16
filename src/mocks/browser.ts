import { setupWorker } from 'msw/browser';

import { authHandlers } from './auth.handlers';
import { lookupsHandlers } from './lookups.handlers';
import { todayHandlers } from './today.handlers';
import { settingsHandlers } from './settings.handlers';
import { prayerTimesHandlers } from './prayer-times.handlers';
import { quranHandlers } from './quran.handlers';
import { worshipHandlers } from './worship.handlers';
import { goalsHandlers } from './goals.handlers';
import { reportsHandlers } from './reports.handlers';
import { notificationsHandlers } from './notifications.handlers';
import { adminHandlers } from './admin.handlers';

export const worker = setupWorker(
  ...authHandlers,
  ...lookupsHandlers,
  ...settingsHandlers,
  ...todayHandlers,
  ...prayerTimesHandlers,
  ...quranHandlers,
  ...worshipHandlers,
  ...goalsHandlers,
  ...reportsHandlers,
  ...notificationsHandlers,
  ...adminHandlers,
);
