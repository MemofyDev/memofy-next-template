'use client';

import {useCallback, useEffect, useState} from 'react';

/** `load` harus stabil (useCallback). Hasil basi diabaikan. */
export function useAsync<T>(load: () => Promise<T>) {
  const [state, setState] = useState<{data?: T; error?: Error; load?: () => Promise<T>}>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let isStale = false;
    load().then(
      (data) => !isStale && setState({data, load}),
      (error: Error) => !isStale && setState({error, load}),
    );
    return () => {
      isStale = true;
    };
  }, [load, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return {data: state.data, error: state.error, isLoading: state.load !== load, reload};
}
