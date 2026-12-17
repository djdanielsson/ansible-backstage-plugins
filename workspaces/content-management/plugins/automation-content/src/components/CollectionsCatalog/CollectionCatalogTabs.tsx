import { useMemo, type ReactNode } from 'react';
import type { Entity } from '@backstage/catalog-model';
import { HeaderTabs } from '@backstage/core-components';
import { useApiHolder } from '@backstage/core-plugin-api';
import { routeResolutionApiRef } from '@backstage/frontend-plugin-api';
import { CONTENT_TYPES } from '@ansible/portal-extension-api';
import { useNativeCatalogTabs } from '@ansible/portal-extension-host/alpha';
import { Box } from '@material-ui/core';
import { useLocation, useSearchParams } from 'react-router-dom';
import { ExtensionTabContent } from '../../extensions/ExtensionRenderer';
import { collectionsRouteRef, COLLECTIONS_ROUTE_PATH } from '../../routes';

/** Render collection contributions within the host's catalog and repository views. */
export function CollectionCatalogTabs({
  repository,
  children,
}: Readonly<{ repository?: Entity; children: ReactNode }>) {
  const { pathname } = useLocation();
  const router = useApiHolder().get(routeResolutionApiRef);
  const context = useMemo(
    () => ({
      contentType: CONTENT_TYPES.COLLECTION,
      entity: repository,
      entityDetailPath(
        name: string,
        entryPointId?: string,
        filters?: Record<string, string>,
      ) {
        const params = new URLSearchParams(filters);
        if (entryPointId) params.set('tab', entryPointId);
        const query = params.toString();
        const path =
          router?.resolve(collectionsRouteRef, { sourcePath: pathname })?.() ??
          COLLECTIONS_ROUTE_PATH;
        return `${path}/${encodeURIComponent(name)}${query ? `?${query}` : ''}`;
      },
    }),
    [pathname, router, repository],
  );
  const tabs = useNativeCatalogTabs(context) ?? [];
  const [params, setParams] = useSearchParams();

  if (repository) {
    return (
      <>
        {tabs.map(tab => (
          <Box mb={3} key={tab.id}>
            <ExtensionTabContent contribution={tab} entity={repository} />
          </Box>
        ))}
        {children}
      </>
    );
  }

  if (tabs.length === 0) return <>{children}</>;
  const activeId = params.get('catalogTab');
  const activeIndex = tabs.findIndex(tab => tab.id === activeId);
  return (
    <>
      <HeaderTabs
        selectedIndex={activeIndex + 1}
        onChange={index => {
          const next = new URLSearchParams(params);
          if (index === 0) next.delete('catalogTab');
          else next.set('catalogTab', tabs[index - 1].id);
          setParams(next);
        }}
        tabs={[
          { id: 'catalog', label: 'Catalog' },
          ...tabs.map(tab => ({ id: tab.id, label: tab.label })),
        ]}
      />
      <Box mt={2}>
        {activeIndex === -1 ? (
          children
        ) : (
          <ExtensionTabContent
            key={activeId}
            contribution={tabs[activeIndex]}
          />
        )}
      </Box>
    </>
  );
}
