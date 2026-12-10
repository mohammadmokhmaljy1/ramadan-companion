import { useQuery } from '@tanstack/react-query';

import { getFastMissReasons } from '../api';

export const fastMissReasonsQueryKey = ['fast-miss-reasons'];

export function useFastMissReasons() {
  return useQuery({
    queryKey: fastMissReasonsQueryKey,
    queryFn: getFastMissReasons,
  });
}
