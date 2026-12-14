import { useRootNavigationState } from 'expo-router';
import type { ReactNode } from 'react';
import { Freeze } from 'react-freeze';

const TABS_ROUTE = '(tabs)';

type RouteTree = {
  readonly index?: number;
  readonly routes: readonly { readonly name: string; readonly state?: RouteTree }[];
};

function selectedTab(tree: RouteTree | undefined): string | undefined {
  if (tree === undefined) return undefined;
  const tabs = tree.routes.find((route) => route.name === TABS_ROUTE);
  if (tabs === undefined) return tree.routes.map((route) => selectedTab(route.state)).find(Boolean);
  const index = tabs.state?.index ?? 0;
  return tabs.state?.routes[index]?.name;
}

export function FrozenWhenHidden({ tab, children }: { tab: string; children: ReactNode }) {
  const selected = selectedTab(useRootNavigationState());
  return <Freeze freeze={selected !== undefined && selected !== tab}>{children}</Freeze>;
}
