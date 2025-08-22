// DOM Utility Functions

/**
 * Creates a DOM element with optional attributes and children
 * @param {string} tag - The HTML tag name
 * @param {Object} options - Element attributes and properties
 * @param {Array|HTMLElement|string} children - Child elements or text content
 * @returns {HTMLElement} - The created DOM element
 */
export const createElement = (tag, options = {}, children = []) => {
  const element = document.createElement(tag);

  // Set attributes
  Object.entries(options.attrs || {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      element.setAttribute(key, value);
    }
  });

  // Set properties
  Object.entries(options.props || {}).forEach(([key, value]) => {
    element[key] = value;
  });

  // Set styles
  if (options.styles) {
    Object.assign(element.style, options.styles);
  }

  // Add event listeners
  if (options.events) {
    Object.entries(options.events).forEach(([event, handler]) => {
      element.addEventListener(event, handler);
    });
  }

  // Add children
  if (Array.isArray(children)) {
    children.forEach(child => {
      if (child) {
        element.appendChild(
          typeof child === 'string' ? document.createTextNode(child) : child
        );
      }
    });
  } else if (children) {
    element.appendChild(
      typeof children === 'string' ? document.createTextNode(children) : children
    );
  }

  return element;
};

/**
 * Toggles the visibility of an element
 * @param {HTMLElement} element - The element to toggle
 * @param {boolean} [show] - Force show/hide, otherwise toggles current state
 */
export const toggleElement = (element, show) => {
  if (!element) return;
  
  if (show === undefined) {
    element.classList.toggle('hidden');
  } else if (show) {
    element.classList.remove('hidden');
  } else {
    element.classList.add('hidden');
  }
};

/**
 * Populates a dropdown with options
 * @param {string} selectId - ID of the select element
 * @param {Array} options - Array of {value, text} objects
 * @param {string} defaultText - Default option text
 */
export const populateDropdown = (selectId, options, defaultText = 'Select an option') => {
  const select = document.getElementById(selectId);
  if (!select) return;

  // Clear existing options
  select.innerHTML = '';

  // Add default option
  const defaultOption = createElement('option', {
    attrs: {
      value: '',
      disabled: true,
      selected: true
    }
  }, defaultText);
  
  select.appendChild(defaultOption);

  // Add options
  options.forEach(option => {
    const optionElement = createElement('option', {
      attrs: {
        value: option.value || option.text
      }
    }, option.text);
    
    select.appendChild(optionElement);
  });
};

/**
 * Shows a toast notification
 * @param {string} message - The message to display
 * @param {string} type - 'success', 'error', 'info', or 'warning'
 * @param {number} [duration=3000] - How long to show the toast in ms
 */
export const showToast = (message, type = 'info', duration = 3000) => {
  const toast = createElement('div', {
    attrs: {
      class: `toast toast-${type}`
    },
    styles: {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '12px 20px',
      borderRadius: '4px',
      color: 'white',
      zIndex: '1000',
      opacity: '0',
      transform: 'translateX(100%)',
      transition: 'all 0.3s ease-in-out'
    }
  }, message);

  // Set background color based on type
  const colors = {
    success: '#10b981',
    error: '#ef4444',
    warning: '#f59e0b',
    info: '#3b82f6'
  };

  toast.style.backgroundColor = colors[type] || colors.info;

  document.body.appendChild(toast);

  // Trigger reflow
  toast.offsetHeight;
  
  // Animate in
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(0)';

  // Remove after duration
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    
    // Remove from DOM after animation
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, duration);
};
