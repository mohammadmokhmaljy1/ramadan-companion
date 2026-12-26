import { isRouteErrorResponse, useLocation, useRevalidator, useRouteError } from 'react-router';

import { ErrorState } from '@/shared/components/ErrorState';

export function RouteErrorState() {
  const error = useRouteError();
  const location = useLocation();
  const revalidator = useRevalidator();

  let statusCode: number | undefined;
  let errorMessage: string | undefined;

  if (isRouteErrorResponse(error)) {
    statusCode = error.status;

    if (typeof error.data === 'string') {
      errorMessage = error.data;
    } else if (
      typeof error.data === 'object' &&
      error.data !== null &&
      'message' in error.data &&
      typeof error.data.message === 'string'
    ) {
      errorMessage = error.data.message;
    } else {
      errorMessage = error.statusText;
    }
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <ErrorState
      description={errorMessage}
      requestPath={location.pathname}
      statusCode={statusCode}
      onRetry={() => revalidator.revalidate()}
    />
  );
}
