import { useAvailableContributionActions } from './useAvailableContributionActions';
import { useState, type ReactNode } from 'react';
import { Button, Menu } from '@material-ui/core';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import type { useNativeEntityPage } from './useNativeEntityPage';
import { PortalContributionAction } from './PortalContributionAction';
import { ErrorBoundary } from '../ErrorBoundary';
import { stringifyEntityRef } from '@backstage/catalog-model';

type Contributions = NonNullable<ReturnType<typeof useNativeEntityPage>>;
type ActionItemsProps = Readonly<{
  contributions: Contributions;
  onSubjectRemoved?: () => void;
  onClose?: () => void;
}>;

/** Compose contributed items into a feature-owned menu without a second trigger. */
export function NativeEntityActionItems({
  contributions,
  onSubjectRemoved,
  onClose,
}: ActionItemsProps) {
  const actions = useAvailableContributionActions(contributions.actions);
  return (
    <>
      {actions.map(action => (
        <ErrorBoundary
          key={`${stringifyEntityRef(contributions.context.entity)}:${
            action.entryPointId
          }`}
          contributionId={action.entryPointId}
        >
          <PortalContributionAction
            action={action}
            context={contributions.context}
            eligibleTabs={contributions.eligibleTabs}
            onSelect={id => {
              contributions.onSelect(id);
              onClose?.();
            }}
            presentation="menu-item"
            onSubjectRemoved={() => {
              onClose?.();
              onSubjectRemoved?.();
            }}
          />
        </ErrorBoundary>
      ))}
    </>
  );
}

/** Render contributed actions and optional items supplied by the host page. */
export function NativeEntityActionMenu({
  contributions,
  onSubjectRemoved,
  children,
}: ActionItemsProps &
  Readonly<{ children?: (close: () => void) => ReactNode }>) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const actions = useAvailableContributionActions(contributions.actions);
  if (!actions.length && !children) return null;
  const close = () => setAnchor(null);
  return (
    <>
      <Button
        variant="outlined"
        color="primary"
        endIcon={<ArrowDropDownIcon />}
        onClick={event => setAnchor(event.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={Boolean(anchor)}
      >
        Actions
      </Button>
      <Menu
        anchorEl={anchor}
        getContentAnchorEl={null}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        open={Boolean(anchor)}
        onClose={close}
      >
        {children?.(close)}
        <NativeEntityActionItems
          contributions={contributions}
          onSubjectRemoved={onSubjectRemoved}
          onClose={close}
        />
      </Menu>
    </>
  );
}
