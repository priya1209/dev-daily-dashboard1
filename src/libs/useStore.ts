'use client';

import { useEffect, useRef, useState } from 'react';
import { loadFromIndexedDB, saveToIndexedDB } from './indexdb';

export function useStore<T>(key: string, initial: T) {
    const [value, setValue] = useState<T>(initial);
    const [hydrated, setHydrated] = useState(false);
    const isFirst = useRef(true);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const saved = await loadFromIndexedDB(key);
                if (!cancelled && saved !== undefined && saved !== null) {
                    setValue(saved as T);
                }
            } finally {
                if (!cancelled) setHydrated(true);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [key]);

    useEffect(() => {
        if (!hydrated) return;
        if (isFirst.current) {
            isFirst.current = false;
            return;
        }
        saveToIndexedDB(key, value);
    }, [key, value, hydrated]);

    return [value, setValue, hydrated] as const;
}
