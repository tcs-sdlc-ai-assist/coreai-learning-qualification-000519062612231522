import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';

/**
 * Accessible tabbed interface with keyboard navigation (arrow keys),
 * aria-selected, role="tab" / role="tabpanel".
 */
export function Tabs({ tabs, defaultTab }) {
  const [activeTab, setActiveTab] = useState(
    defaultTab || (tabs.length > 0 ? tabs[0].id : '')
  );
  const tabRefs = useRef([]);

  function focusTab(index) {
    if (tabRefs.current[index]) {
      tabRefs.current[index].focus();
    }
  }

  function handleKeyDown(e, index) {
    let nextIndex = index;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      e.preventDefault();
      nextIndex = 0;
    } else if (e.key === 'End') {
      e.preventDefault();
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    setActiveTab(tabs[nextIndex].id);
    focusTab(nextIndex);
  }

  const activePanel = tabs.find((t) => t.id === activeTab);

  return (
    <div>
      {/* Tab list */}
      <div
        role="tablist"
        className="flex border-b border-neutral-200"
      >
        {tabs.map((tab, index) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              role="tab"
              type="button"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={clsx(
                'px-4 py-2.5 text-sm font-medium transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 rounded-t-lg',
                isActive
                  ? 'border-b-2 border-primary-600 text-primary-600'
                  : 'text-neutral-500 hover:text-neutral-700 hover:border-b-2 hover:border-neutral-300'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab panel */}
      {activePanel && (
        <div
          role="tabpanel"
          id={`tabpanel-${activePanel.id}`}
          aria-labelledby={`tab-${activePanel.id}`}
          tabIndex={0}
          className="py-4"
        >
          {activePanel.content}
        </div>
      )}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      content: PropTypes.node.isRequired,
    })
  ).isRequired,
  defaultTab: PropTypes.string,
};
