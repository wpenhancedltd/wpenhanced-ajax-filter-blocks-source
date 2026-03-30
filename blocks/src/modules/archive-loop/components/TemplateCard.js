import React from 'react';
import { __ } from '@wordpress/i18n';
import { isPro } from '../../shared/isPro';

export const TemplateCard = ({ template, isSelected, onSelect }) => {
  const { metadata } = template;
  
  const handleClick = () => {
    onSelect(template);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(template);
    }
  };

  return (
    <div
      className={`daf-template-card ${isSelected ? 'selected' : ''}`}
      onClick={handleClick}
      onKeyPress={handleKeyPress}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
    >
      <div className="daf-template-preview">
        {metadata.previewImage ? (
          <img 
            src={metadata.previewImage} 
            alt={metadata.name}
            loading="lazy"
          />
        ) : (
          <div className="daf-template-preview-placeholder">
            <span className="daf-template-icon">
              {metadata.type === 'design' ? '🎨' : '🔍'}
            </span>
          </div>
        )}
        {metadata.requiresPro && !isPro() && (
          <div className="daf-template-pro-badge">
            {__('PRO', 'divi-ajax-filter')}
          </div>
        )}
        {isSelected && (
          <div className="daf-template-selected-indicator">
            <span className="daf-checkmark">✓</span>
          </div>
        )}
      </div>
      
      <div className="daf-template-info">
        <div className="daf-template-header">
          <h3 className="daf-template-name">{metadata.name}</h3>
          <span className={`daf-template-badge daf-template-badge-${metadata.type}`}>
            {metadata.type === 'design' ? __('Design', 'divi-ajax-filter') : __('Query', 'divi-ajax-filter')}
          </span>
        </div>
        <p className="daf-template-description">{metadata.description}</p>
      </div>
    </div>
  );
};

export default TemplateCard;
