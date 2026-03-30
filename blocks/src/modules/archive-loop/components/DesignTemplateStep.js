import React from 'react';
import { __ } from '@wordpress/i18n';
import TemplateCard from './TemplateCard';

export const DesignTemplateStep = ({
  templates,
  selectedTemplate,
  onSelectTemplate,
  onSkipToQuery,
  onBuildFromScratch
}) => {
  return (
    <div className="daf-design-template-step">
      <p className="daf-step-description">
        {__('Select a pre-designed layout for your archive loop, or start from scratch.', 'divi-ajax-filter')}
      </p>

      <div className="daf-template-grid">
        {templates.map((template) => (
          <TemplateCard
            key={template.metadata.id}
            template={template}
            isSelected={selectedTemplate?.metadata.id === template.metadata.id}
            onSelect={onSelectTemplate}
          />
        ))}
      </div>

      <div className="daf-step-alternative-actions">
        <button 
          className="daf-button daf-button-text" 
          onClick={onSkipToQuery}
        >
          {__('Skip to Query Templates ->', 'divi-ajax-filter')}
        </button>
        <button 
          className="daf-button daf-button-text" 
          onClick={onBuildFromScratch}
        >
          {__('Build from Scratch', 'divi-ajax-filter')}
        </button>
      </div>
    </div>
  );
};

export default DesignTemplateStep;
