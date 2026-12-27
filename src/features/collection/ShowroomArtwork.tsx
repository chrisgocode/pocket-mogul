import { StyleSheet, View } from 'react-native';

import type { ShowroomCover } from '@/application/showroomView';

import { CollectibleArtwork } from './CollectibleArtwork';

const MISSING_OPACITY = 0.35;

export function ShowroomArtwork({
  cover,
  label,
}: {
  cover: ShowroomCover | undefined;
  label: string;
}) {
  if (cover === undefined) return null;
  return (
    <View style={[styles.frame, cover.status === 'missing' && styles.missing]}>
      <CollectibleArtwork pieceId={cover.pieceId} categoryName={label} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { alignSelf: 'stretch' },
  missing: { opacity: MISSING_OPACITY },
});
