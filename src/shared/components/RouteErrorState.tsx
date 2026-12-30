import { isRouteErrorResponse, useLocation, useRouteError } from 'react-router';

import { ErrorState } from '@/shared/components/ErrorState';

export function RouteErrorState() {
  const error = useRouteError();
  const location = useLocation();

  let statusCode: number | undefined;

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;
  }

  return (
    <ErrorState
      requestPath={location.pathname}
      statusCode={statusCode}
      onRetry={() => window.location.reload()}
    />
  );
}
