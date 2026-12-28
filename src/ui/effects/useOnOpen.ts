import { useEffect } from 'react';

export function useOnOpen(opened: () => void): void {
  useEffect(() => {
    opened();
  }, [opened]);
}
