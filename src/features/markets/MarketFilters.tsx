import { StyleSheet, View, TextInput, Pressable } from 'react-native';
import { Icon } from '@/ui/Icons';
import { AppText } from '@/ui/Typography';
import {
  colors,
  minimumTouchTarget,
  radius,
  sectionColors,
  size,
  spacing,
  type,
} from '@/ui/tokens';
import { MarketSort } from './MarketSort';

type Selection = { selected: string; select: (value: string) => void };

export function MarketFilters({ search, sort }: { search: Selection; sort: Selection }) {
  return (
    <View>
      <View style={styles.search}>
        <Icon name="search" color={colors.textMuted} size={size.iconMedium} />
        <TextInput
          accessibilityLabel="Search markets"
          value={search.selected}
          onChangeText={search.select}
          placeholder="Search by name or ticker"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.input}
        />
        {search.selected.length === 0 ? null : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            onPress={() => search.select('')}
            style={styles.clear}
          >
            <AppText variant="label" style={styles.label}>
              Clear
            </AppText>
          </Pressable>
        )}
      </View>
      <MarketSort selected={sort.selected} onSelect={sort.select} />
      <AppText variant="caption" muted>
        Price and change this market hour
      </AppText>
    </View>
  );
}
const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, minHeight: minimumTouchTarget, color: colors.text, ...type.body },
  clear: {
    minWidth: minimumTouchTarget,
    minHeight: minimumTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { color: sectionColors.markets },
});
