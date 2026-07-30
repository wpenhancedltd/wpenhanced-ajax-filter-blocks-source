import React from 'react';
import { createPortal } from 'react-dom';
import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogDescription,
  DialogTitle,
} from '@/common/components/dialog';
import { Button } from '@/common/components/button';
import { WizardStepIndicator } from './catalog-wizard-steps';

/**
 * Shared modal shell for catalog index setup wizards (Internal SQL, Typesense, ElasticPress).
 */
export function CatalogSetupWizardShell({
  open,
  onClose,
  title,
  description,
  steps,
  step,
  onStepBack,
  onStepNext,
  nextDisabled = false,
  isBusy = false,
  savePhase = null,
  activeAction = null,
  finalizeActions = [],
  children,
  loadingOptions = false,
  loadingMessage = 'Loading options…',
  emptyOptionsMessage = null,
}) {
  const stepMeta = steps.find((s) => s.id === step);
  const stepTitle = stepMeta?.title || '';
  const isFirstStep = step <= 1;
  const isLastStep = step >= steps.length;

  const labelForAction = (action) => {
    if (savePhase === 'saving' && activeAction === action.id) {
      return action.savingLabel || 'Saving...';
    }
    if (savePhase && action.phaseLabels?.[savePhase] && activeAction === action.id) {
      return action.phaseLabels[savePhase];
    }
    return action.label;
  };

  const dialog = (
    <Dialog open={open} onClose={onClose} size="2xl">
      <DialogTitle>{title}</DialogTitle>
      <DialogDescription>
        Step {step} of {steps.length}: {stepTitle}
        {description ? ` — ${description}` : ''}
      </DialogDescription>
      <DialogBody>
        <WizardStepIndicator steps={steps} currentStep={step} />

        {loadingOptions && isFirstStep && (
          <p className="text-sm text-neutral-500">{loadingMessage}</p>
        )}

        {!loadingOptions && emptyOptionsMessage && isFirstStep && (
          <p className="text-sm text-amber-700 dark:text-amber-200">{emptyOptionsMessage}</p>
        )}

        {children}
      </DialogBody>
      <DialogActions>
        <Button plain onClick={onClose} disabled={isBusy} className="cursor-pointer">
          Cancel
        </Button>
        {!isFirstStep && (
          <Button outline onClick={onStepBack} disabled={isBusy} className="cursor-pointer">
            Back
          </Button>
        )}
        {!isLastStep && (
          <Button
            type="button"
            color="indigo"
            className="cursor-pointer"
            onClick={onStepNext}
            disabled={isBusy || nextDisabled}
          >
            Next
          </Button>
        )}
        {isLastStep &&
          finalizeActions.map((action) => (
            <Button
              key={action.id}
              type="button"
              color={action.primary ? 'indigo' : undefined}
              outline={!action.primary}
              disabled={isBusy}
              className="cursor-pointer"
              onClick={action.onClick}
            >
              {labelForAction(action)}
            </Button>
          ))}
      </DialogActions>
    </Dialog>
  );

  if (typeof document === 'undefined') {
    return dialog;
  }

  return createPortal(dialog, document.body);
}
