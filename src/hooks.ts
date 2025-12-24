import type { ChangeEvent } from 'react';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  debounceTime,
  distinctUntilChanged,
  EMPTY,
  map,
  of,
  scan,
  shareReplay,
  skip,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';

const LOCAL_STORAGE_KEY = 'LOCAL_STORAGE_KEY';

function getLocalStorage() {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  const map = new Map<string, string>();
  if (data) {
    const list = JSON.parse(data) as [string, string][];
    list.forEach(([key, value]) => map.set(key, value));
  }
  return map;
}

export function useStorage() {
  const [subject] = useState(() => new Subject<[string, string]>());

  const cache$ = useMemo(() => {
    return subject.pipe(
      startWith(null),
      scan((acc, x) => {
        if (x !== null) {
          acc.set(x[0], x[1]);
        }
        return acc;
      }, getLocalStorage()),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  }, [subject]);

  useEffect(() => {
    const subscription = cache$.pipe(skip(1), debounceTime(3_000)).subscribe((map) => {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(Array.from(map.entries())));
    });
    return () => subscription.unsubscribe();
  }, [cache$]);

  return function useInput(key: string) {
    const [value, setValue] = useState('');

    const subscription = useMemo(() => {
      return cache$
        .pipe(
          map((v) => v.get(key)),
          switchMap((v) => (typeof v === 'undefined' ? EMPTY : of(v))),
          distinctUntilChanged(),
        )
        .subscribe(setValue);
    }, [key]);
    useEffect(() => () => subscription.unsubscribe(), [subscription]);

    const handleInputChange = useCallback(
      (e: ChangeEvent<HTMLInputElement>) => {
        subject.next([key, e.target.value.trim()]);
      },
      [key],
    );

    return [value, handleInputChange] as const;
  };
}
