import {
  createExtensionBlueprint,
  createExtensionDataRef,
} from '@backstage/frontend-plugin-api';
import type { Entity } from '@backstage/catalog-model';
import type { PluginManifest } from '@ansible/portal-extension-common';
import { PORTAL_CONTRIBUTIONS_ATTACHMENT } from './contributions';

export interface CatalogContributionContext {
  contentType: string;
  /** Repository whose Collections tab is hosting this contribution, if any. */
  entity?: Entity;
  /** Host-owned entity navigation; a contribution never supplies a route. */
  entityDetailPath: (
    entityName: string,
    entryPointId?: string,
    filters?: Record<string, string>,
  ) => string;
}
export interface CatalogTabDescriptor {
  manifest: PluginManifest;
  capabilityId: string;
  entryPointId: string;
  attachment: 'catalog.tabs';
  enabledByConfig?: string;
  /** Also render the contribution inside a repository's Collections tab. */
  supportsRepositoryScope?: boolean;
  loader: (context: CatalogContributionContext) => Promise<JSX.Element>;
}
export const catalogTabDataRef =
  createExtensionDataRef<CatalogTabDescriptor>().with({
    id: 'ansible.portal.catalog-tab.v1',
  });
export const CatalogTabBlueprint = createExtensionBlueprint({
  kind: 'catalog-tab',
  attachTo: { id: PORTAL_CONTRIBUTIONS_ATTACHMENT, input: 'catalogTabs' },
  output: [catalogTabDataRef],
  factory(params: CatalogTabDescriptor, { node }) {
    return [
      catalogTabDataRef({
        ...params,
        manifest: { ...params.manifest, id: node.spec.plugin.id },
      }),
    ];
  },
});
