import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/ui/Typography';
import { minimumTouchTarget, sectionColors, spacing } from '@/ui/tokens';

const SORTS = ['Name', 'Change', 'Price'] as const;
export function MarketSort({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (value: string) => void;
}) {
  return (
    <View accessibilityRole="tablist" style={styles.row}>
      <AppText variant="caption" muted>
        Sort by
      </AppText>
      {SORTS.map((label) => (
        <Pressable
          key={label}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{ selected: selected === label }}
          style={styles.tab}
          onPress={() => onSelect(label)}
        >
          <AppText variant="label" muted style={selected === label ? styles.active : undefined}>
            {label}
          </AppText>
          {selected === label ? (
            <AppText variant="label" style={styles.active}>
              {label === 'Name' ? '↑' : '↓'}
            </AppText>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing.md },
  tab: {
    minHeight: minimumTouchTarget,
    minWidth: minimumTouchTarget,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
  },
  active: { color: sectionColors.markets },
});
