import React from 'react';
import { __ } from '@wordpress/i18n';
import TemplateCard from './TemplateCard';

export const QueryTemplateStep = ({
  templates,
  selectedTemplate,
  onSelectTemplate,
  onNoQueryTemplate
}) => {
  return (
    <div className="daf-query-template-step">
      <p className="daf-step-description">
        {__('Choose how to filter and display your content, or use default settings.', 'divi-ajax-filter')}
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
          onClick={onNoQueryTemplate}
        >
          {__('No Query Template (Use Defaults)', 'divi-ajax-filter')}
        </button>
      </div>
    </div>
  );
};

export default QueryTemplateStep;
