import React, { useState, useEffect } from 'react';
import { __ } from '@wordpress/i18n';
import DesignTemplateStep from './DesignTemplateStep';
import QueryTemplateStep from './QueryTemplateStep';
import AjaxFilterStorage from '../../../../../includes/shared/helpers/ajax-filter-storage';
import '../../../../../css/template-picker-modal.min.css';

const STORAGE_KEY = 'divi-ajax-filter-template-picker-dismissed-forever';

export const TemplatePickerModal = ({
  isOpen,
  onClose,
  onSelectTemplates,
  onDismissForever,
  designTemplates,
  queryTemplates,
  isWooCommerceActive
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDesignTemplate, setSelectedDesignTemplate] = useState(null);
  const [selectedQueryTemplate, setSelectedQueryTemplate] = useState(null);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const filteredDesignTemplates = designTemplates.filter(
    template => !template.metadata.requiresWooCommerce || isWooCommerceActive
  );
  const filteredQueryTemplates = queryTemplates.filter(
    template => !template.metadata.requiresWooCommerce || isWooCommerceActive
  );

  const handleDesignSelect = (template) => {
    setSelectedDesignTemplate(template);
  };

  const handleQuerySelect = (template) => {
    setSelectedQueryTemplate(template);
  };

  const handleSkipToQuery = () => {
    setSelectedDesignTemplate(null);
    setCurrentStep(2);
  };

  const handleBuildFromScratch = () => {
    handleClose();
  };

  const handleNoQueryTemplate = () => {
    finishSelection(selectedDesignTemplate, null);
  };

  const handleBack = () => {
    setCurrentStep(1);
    setSelectedQueryTemplate(null);
  };

  const handleContinue = () => {
    if (currentStep === 1 && selectedDesignTemplate) {
      setCurrentStep(2);
    } else if (currentStep === 2 && selectedQueryTemplate) {
      finishSelection(selectedDesignTemplate, selectedQueryTemplate);
    }
  };

  const finishSelection = (designTemplate, queryTemplate) => {
    onSelectTemplates(designTemplate, queryTemplate);
    
    if (dontShowAgain) {
      const storage = new AjaxFilterStorage(STORAGE_KEY, 365 * 24 * 60 * 60);
      storage.setData(true);
      if (onDismissForever) {
        onDismissForever();
      }
    }
    
    handleClose();
  };

  const handleClose = () => {
    setCurrentStep(1);
    setSelectedDesignTemplate(null);
    setSelectedQueryTemplate(null);
    setDontShowAgain(false);
    onClose();
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      if (currentStep === 2) {
        if (window.confirm(__('Are you sure you want to close? Your selection will be lost.', 'divi-ajax-filter'))) {
          handleClose();
        }
      } else {
        handleClose();
      }
    }
  };

  const handleEscapeKey = (e) => {
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleEscapeKey);
      const mainContent = document.querySelector('#main-content');
      if (mainContent) {
        mainContent.classList.add('daf-modal-open');
      }
      document.body.classList.add('daf-template-modal-active');
    }
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      const mainContent = document.querySelector('#main-content');
      if (mainContent) {
        mainContent.classList.remove('daf-modal-open');
      }
      document.body.classList.remove('daf-template-modal-active');
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="daf-template-picker-modal-backdrop" onClick={handleBackdropClick}>
      <div className="daf-template-picker-modal">
        <div className="daf-modal-header">
          <h2 className="daf-modal-title">
            {currentStep === 1 
              ? __('Choose a Design Template', 'divi-ajax-filter')
              : __('Choose a Query Template', 'divi-ajax-filter')}
          </h2>
          <button 
            className="daf-modal-close" 
            onClick={handleClose}
            aria-label={__('Close', 'divi-ajax-filter')}
          >
            ×
          </button>
        </div>

        <div className="daf-modal-step-indicator">
          <div className={`daf-step ${currentStep === 1 ? 'active' : 'completed'}`}>
            <span className="daf-step-number">1</span>
            <span className="daf-step-label">{__('Design', 'divi-ajax-filter')}</span>
          </div>
          <div className="daf-step-connector"></div>
          <div className={`daf-step ${currentStep === 2 ? 'active' : ''}`}>
            <span className="daf-step-number">2</span>
            <span className="daf-step-label">{__('Query', 'divi-ajax-filter')}</span>
          </div>
        </div>

        <div className="daf-modal-content">
          {currentStep === 1 ? (
            <DesignTemplateStep
              templates={filteredDesignTemplates}
              selectedTemplate={selectedDesignTemplate}
              onSelectTemplate={handleDesignSelect}
              onSkipToQuery={handleSkipToQuery}
              onBuildFromScratch={handleBuildFromScratch}
            />
          ) : (
            <QueryTemplateStep
              templates={filteredQueryTemplates}
              selectedTemplate={selectedQueryTemplate}
              onSelectTemplate={handleQuerySelect}
              onNoQueryTemplate={handleNoQueryTemplate}
            />
          )}
        </div>

        <div className="daf-modal-footer">
          {currentStep === 1 && (
            <label className="daf-dont-show-again">
              <input
                type="checkbox"
                checked={dontShowAgain}
                onChange={(e) => setDontShowAgain(e.target.checked)}
              />
              {__("Don't show this again", 'divi-ajax-filter')}
            </label>
          )}
          
          <div className="daf-modal-actions">
            {currentStep === 2 && (
              <button 
                className="daf-button daf-button-secondary" 
                onClick={handleBack}
              >
                {__('Back', 'divi-ajax-filter')}
              </button>
            )}
            {currentStep === 1 && !selectedDesignTemplate && (
              <button 
                className="daf-button daf-button-secondary" 
                onClick={handleSkipToQuery}
              >
                {__('Skip', 'divi-ajax-filter')}
              </button>
            )}
            {currentStep === 1 && selectedDesignTemplate && (
              <button 
                className="daf-button daf-button-primary" 
                onClick={handleContinue}
              >
                {__('Continue', 'divi-ajax-filter')}
              </button>
            )}
            {currentStep === 2 && selectedQueryTemplate && (
              <button 
                className="daf-button daf-button-primary" 
                onClick={handleContinue}
              >
                {__('Apply Templates', 'divi-ajax-filter')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TemplatePickerModal;
