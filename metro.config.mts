import { getDefaultConfig, type MetroConfig } from 'expo/metro-config';

import { bundlesDevMenu, devMenuFile } from './bundling/devMenuGate.mts';
import { redirectedModule } from './bundling/nativeBundleRedirects.mts';

type Resolver = NonNullable<MetroConfig['resolver']['resolveRequest']>;

const defaults = getDefaultConfig(import.meta.dirname);
const resolveNormally = defaults.resolver.resolveRequest;

const resolveRequest: Resolver = (context, moduleName, platform) => {
  const filePath = redirectedModule({
    moduleName,
    platform,
    originModulePath: context.originModulePath,
  });
  if (filePath !== undefined) return { type: 'sourceFile', filePath };
  const resolved = (resolveNormally ?? context.resolveRequest)(context, moduleName, platform);
  return resolved.type === 'sourceFile'
    ? { ...resolved, filePath: devMenuFile(resolved.filePath, process.env) }
    : resolved;
};

bundlesDevMenu(process.env);

const config: MetroConfig = { ...defaults, resolver: { ...defaults.resolver, resolveRequest } };

export default config;
