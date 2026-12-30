# How the App Talks to the API

## 1. Mock Server (MSW)

Until now, the application used Mock Service Worker (MSW) to simulate API responses.

MSW intercepts network requests in the browser and returns fake JSON responses from files inside `src/mocks/`.

This allowed us to develop and test the frontend without depending on the real backend. However, mock data is not permanently stored in a real database.

## 2. Real API

The application is now being connected to the real NestJS API, hosted on Vercel and connected to a PostgreSQL database on Neon.

Unlike mock data, real API data is persisted in the database. Each user accesses their own data, and the backend validates incoming requests.

The API Reference is the source of truth when the mock implementation and the real API behave differently.

## 3. Request Flow

The frontend follows a layered architecture. Components do not communicate directly with the backend.

For example, when the Goals page loads:

1. `GoalsPage.tsx` uses the `useGoals()` hook to access goals data.
2. `useGoals.ts` uses TanStack Query to manage the request and its state.
3. `features/goals/api.ts` contains the API function `getGoals()`.
4. `getGoals()` calls `apiGet()` from the shared API helpers.
5. `apiGet()` uses the shared Axios instance in `client.ts`.
6. Axios sends the request to the backend.
7. The NestJS API processes the request and communicates with PostgreSQL.
8. The response returns through the same layers to the component.

The request path is:

GoalsPage.tsx -> useGoals.ts -> features/goals/api.ts -> apiGet() -> Axios client -> NestJS API -> PostgreSQL

This architecture allows us to change the data source without rewriting the UI components. Most integration changes should happen in API functions, types, and MSW handlers.

## 4. Shared API Client (`client.ts`)

The shared Axios client handles common request and response behavior.

### Helper functions

- `isRecord`: Checks whether a value is a non-null object.
- `getApiErrorBody`: Extracts and validates the API error information from a response body.
- `toApiError`: Converts Axios errors or other errors into the application's `ApiError` format.
- `getLanguage`: Returns the current supported language (`ar` or `en`).

### Authentication functions

- `performRefresh`: Sends a request to `/auth/refresh` and stores the new access token.
- `refreshSession`: Shares one refresh request between concurrent calls to avoid multiple simultaneous refresh requests.
- `restoreSession`: Attempts to restore the user's session when the application starts and clears the access token if restoration fails.

### Axios interceptors

- Request interceptor: Adds the `Accept-Language` header and the in-memory access token to outgoing requests.
- Response interceptor: Handles eligible `401 UNAUTHORIZED` responses by attempting to refresh the session and retrying the original request once.

## 5. API Helpers (`api-helpers.ts`)

These helpers provide a consistent way for feature API functions to communicate with the backend.

- `apiGet`: Sends a GET request and returns the response's `data`.
- `apiPost`: Sends a POST request and returns the response's `data`.
- `apiPut`: Sends a PUT request and returns the response's `data`.
- `apiPatch`: Sends a PATCH request and returns the response's `data`.
- `apiDelete`: Sends a DELETE request and returns no data.
- `apiGetPage`: Sends a GET request for paginated data and returns both `data` and `meta`. It requires pagination metadata in the response.

## 6. API Response Envelope

The API uses a standard response structure:

```json
{
  "success": true,
  "data": [],
  "meta": null,
  "error": null
}
```

The shared API helpers unwrap the response envelope and return the `data` field.

For paginated requests, `apiGetPage()` returns both `data` and `meta`.

When a request fails, the client converts the error into an `ApiError` containing information such as the HTTP status and API error code.

## 7. Authentication

The application uses two authentication mechanisms:

- **Access Token:** Stored in memory and added to requests through the Axios request interceptor.
- **Refresh Token:** Stored in an HTTP-only cookie and sent with requests using `withCredentials: true`.

When the access token expires, the response interceptor can call `/auth/refresh` to obtain a new access token and retry an eligible request once.

The `restoreSession()` function attempts to restore the session when the application starts.

## 8. Important Files

| File                                   | Responsibility                                                         |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `src/shared/api/client.ts`             | Shared Axios client, authentication, interceptors, and error handling. |
| `src/shared/api/api-helpers.ts`        | Reusable HTTP request helpers.                                         |
| `src/features/goals/api.ts`            | Goals API requests.                                                    |
| `src/features/goals/hooks/useGoals.ts` | TanStack Query hook for fetching goals.                                |
| `src/app/pages/main/GoalsPage.tsx`     | Goals page UI.                                                         |
| `src/mocks/goals.handlers.ts`          | MSW handlers that simulate Goals API responses.                        |

## 9. Questions for Mohammad

1. Should the frontend handle specific API error codes differently from the shared `ApiError`?

2. What is the recommended approach when refresh fails while an active session exists?

3. Are there any differences between the current MSW behavior and the real Goals API that we should document or account for?

## 10. Differences I found

### Notification Settings API (`GET /me/notification-settings`)

Tested the endpoint using the real API through Postman.

The API returns a direct array of reminder settings. Each item contains:

- `reminderType`: a nested object containing `id`, `code`, and `name`.
- `isEnabled`: boolean.
- `minutesBefore`: number.
- `playSound`: boolean.

**Differences from the current TypeScript types:**

- The API returns an array directly, but `NotificationSettings` expects an object containing a `reminders` array.
- The API uses `reminderType` as a nested object, but `NotificationReminder` expects a flat `reminderTypeId` number.
- The API uses `isEnabled`, but the TypeScript type uses `enabled`.
- The API uses `playSound`, but the TypeScript type uses `soundEnabled`.
- `minutesBefore` matches.

The current `getNotificationSettings()` function declares
`apiGet<NotificationSettings>`, which does not match the observed API response.

No code changes were made because this task is for API exploration and documentation.

### PUT /me/notification-settings

Tested the endpoint successfully using Postman.

The request body accepted by the API contains an `items` array.
Each item contains:

- `reminderTypeId`: number
- `isEnabled`: boolean
- `minutesBefore`: number
- `playSound`: boolean

The API returned a direct array of updated reminder settings,
using the same response structure as GET.

The submitted Suhoor reminder was updated successfully:
`minutesBefore` changed to `0`.

**Additional TypeScript differences:**

- `SaveNotificationSettingsPayload` expects `reminders`, but the API accepts `items`.
- The request item uses `isEnabled` and `playSound`, while
  `NotificationReminder` currently uses `enabled` and `soundEnabled`.
- The PUT response is a direct array, but `saveNotificationSettings()`
  currently expects `NotificationSettings`.

No application code was changed.
