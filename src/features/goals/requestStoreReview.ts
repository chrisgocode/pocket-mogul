import { isAvailableAsync, requestReview } from 'expo-store-review';

export async function requestStoreReview(): Promise<void> {
  if (await isAvailableAsync()) await requestReview();
}
