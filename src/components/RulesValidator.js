import React from 'react';

const RulesValidator = ({ validation, onClose }) => {
  if (!validation || (validation.errors.length === 0 && validation.warnings.length === 0 && validation.info.length === 0)) {
    return null;
  }

  const hasErrors = validation.errors.length > 0;
  const hasWarnings = validation.warnings.length > 0;
  const hasInfo = validation.info.length > 0;

  return (
    <>
      <div className="rules-overlay" onClick={onClose} />
      <div className={`rules-validator ${!validation.valid ? 'has-errors' : ''}`}>
        <div className="rules-header">
          <h3>Workflow Validation</h3>
          <button className="rules-close" onClick={onClose}>×</button>
        </div>
        
        <div className="rules-content">
          {/* Errors */}
          {hasErrors && (
            <div className="rules-section errors">
              <h4 className="rules-section-title">
                🚫 Errors ({validation.errors.length})
              </h4>
              {validation.errors.map((error, index) => (
                <div key={index} className="rule-item error">
                  <div className="rule-name">{error.name}</div>
                  <div className="rule-message">{error.message}</div>
                  <div className="rule-description">{error.description}</div>
                </div>
              ))}
            </div>
          )}

          {/* Warnings */}
          {hasWarnings && (
            <div className="rules-section warnings">
              <h4 className="rules-section-title">
                ⚠️ Warnings ({validation.warnings.length})
              </h4>
              {validation.warnings.map((warning, index) => (
                <div key={index} className="rule-item warning">
                  <div className="rule-name">{warning.name}</div>
                  <div className="rule-message">{warning.message}</div>
                  <div className="rule-description">{warning.description}</div>
                </div>
              ))}
            </div>
          )}

          {/* Info */}
          {hasInfo && (
            <div className="rules-section info">
              <h4 className="rules-section-title">
                ℹ️ Info ({validation.info.length})
              </h4>
              {validation.info.map((info, index) => (
                <div key={index} className="rule-item info">
                  <div className="rule-name">{info.name}</div>
                  <div className="rule-message">{info.message}</div>
                  <div className="rule-description">{info.description}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rules-footer">
          {!validation.valid ? (
            <div className="rules-status error">
              ❌ Workflow cannot execute - fix errors above
            </div>
          ) : hasWarnings ? (
            <div className="rules-status warning">
              ⚠️ Workflow can execute but has warnings
            </div>
          ) : (
            <div className="rules-status success">
              ✅ Workflow is valid and ready to execute
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default RulesValidator;