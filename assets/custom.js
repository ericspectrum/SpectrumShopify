/**
 * DEVELOPER DOCUMENTATION
 *
 * Include your custom JavaScript here.
 *
 * The theme Focal has been developed to be easily extensible through the usage of a lot of different JavaScript
 * events, as well as the usage of custom elements (https://developers.google.com/web/fundamentals/web-components/customelements)
 * to easily extend the theme and re-use the theme infrastructure for your own code.
 *
 * The technical documentation is summarized here.
 *
 * ------------------------------------------------------------------------------------------------------------
 * BEING NOTIFIED WHEN A VARIANT HAS CHANGED
 * ------------------------------------------------------------------------------------------------------------
 *
 * This event is fired whenever a the user has changed the variant in a selector. The target get you the form
 * that triggered this event.
 *
 * Example:
 *
 * document.addEventListener('variant:changed', function(event) {
 *   let variant = event.detail.variant; // Gives you access to the whole variant details
 *   let form = event.target;
 * });
 *
 * ------------------------------------------------------------------------------------------------------------
 * MANUALLY CHANGE A VARIANT
 * ------------------------------------------------------------------------------------------------------------
 *
 * You may want to manually change the variant, and let the theme automatically adjust all the selectors. To do
 * that, you can get the DOM element of type "<product-variants>", and call the selectVariant method on it with
 * the variant ID.
 *
 * Example:
 *
 * const productVariantElement = document.querySelector('product-variants');
 * productVariantElement.selectVariant(12345);
 *
 * ------------------------------------------------------------------------------------------------------------
 * BEING NOTIFIED WHEN A NEW VARIANT IS ADDED TO THE CART
 * ------------------------------------------------------------------------------------------------------------
 *
 * This event is fired whenever a variant is added to the cart through a form selector (product page, quick
 * view...). This event DOES NOT include any change done through the cart on an existing variant. For that,
 * please refer to the "cart:updated" event.
 *
 * Example:
 *
 * document.addEventListener('variant:added', function(event) {
 *   var variant = event.detail.variant; // Get the variant that was added
 * });
 *
 * ------------------------------------------------------------------------------------------------------------
 * BEING NOTIFIED WHEN THE CART CONTENT HAS CHANGED
 * ------------------------------------------------------------------------------------------------------------
 *
 * This event is fired whenever the cart content has changed (if the quantity of a variant has changed, if a variant
 * has been removed, if the note has changed...). This event will also be emitted when a new variant has been
 * added (so you will receive both "variant:added" and "cart:updated"). Contrary to the variant:added event,
 * this event will give you the complete details of the cart.
 *
 * Example:
 *
 * document.addEventListener('cart:updated', function(event) {
 *   var cart = event.detail.cart; // Get the updated content of the cart
 * });
 *
 * ------------------------------------------------------------------------------------------------------------
 * REFRESH THE CART/MINI-CART
 * ------------------------------------------------------------------------------------------------------------
 *
 * If you are adding variants to the cart and would like to instruct the theme to re-render the cart, you cart
 * send the cart:refresh event, as shown below:
 *
 * document.documentElement.dispatchEvent(new CustomEvent('cart:refresh', {
 *   bubbles: true
 * }));
 *
 * ------------------------------------------------------------------------------------------------------------
 * USAGE OF CUSTOM ELEMENTS
 * ------------------------------------------------------------------------------------------------------------
 *
 * Our theme makes extensive use of HTML custom elements. Custom elements are an awesome way to extend HTML
 * by creating new elements that carry their own JavaScript for adding new behavior. The theme uses a large
 * number of custom elements, but the two most useful are drawer and popover. Each of those components add
 * a "open" attribute that you can toggle on and off. For instance, let's say you would like to open the cart
 * drawer, whose id is "mini-cart", you simply need to retrieve it and set its "open" attribute to true (or
 * false to close it):
 *
 * document.getElementById('mini-cart').open = true;
 *
 * Thanks to the power of custom elements, the theme will take care automagically of trapping focus, maintaining
 * proper accessibility attributes...
 *
 * If you would like to create your own drawer, you can re-use the <drawer-content> content. Here is a simple
 * example:
 *
 * // Make sure you add "aria-controls", "aria-expanded" and "is" HTML attributes to your button:
 * <button type="button" is="toggle-button" aria-controls="id-of-drawer" aria-expanded="false">Open drawer</button>
 *
 * <drawer-content id="id-of-drawer">
 *   Your content
 * </drawer-content>
 *
 * The nice thing with custom elements is that you do not actually need to instantiate JavaScript yourself: this
 * is done automatically as soon as the element is inserted to the DOM.
 *
 * ------------------------------------------------------------------------------------------------------------
 * THEME DEPENDENCIES
 * ------------------------------------------------------------------------------------------------------------
 *
 * While the theme tries to keep outside dependencies as small as possible, the theme still uses third-party code
 * to power some of its features. Here is the list of all dependencies:
 *
 * "vendor.js":
 *
 * The vendor.js contains required dependencies. This file is loaded in parallel of the theme file.
 *
 * - custom-elements polyfill (used for built-in elements on Safari - v1.0.0): https://github.com/ungap/custom-elements
 * - web-animations-polyfill (used for polyfilling WebAnimations on Safari 12, this polyfill will be removed in 1 year - v2.3.2): https://github.com/web-animations/web-animations-js
 * - instant-page (v5.1.0): https://github.com/instantpage/instant.page
 * - tocca (v2.0.9); https://github.com/GianlucaGuarini/Tocca.js/
 * - seamless-scroll-polyfill (v2.0.0): https://github.com/magic-akari/seamless-scroll-polyfill
 *
 * "flickity.js": v2.2.0 (with the "fade" package). Flickity is only loaded on demand if there is a product image
 * carousel on the page. Otherwise it is not loaded.
 *
 * "photoswipe": v4.1.3. PhotoSwipe is only loaded on demand to power the zoom feature on product page. If the zoom
 * feature is disabled, then this script is never loaded.
 */




var links = document.links;
for (let i = 0, linksLength = links.length ; i < linksLength ; i++) {
  if (links[i].hostname !== window.location.hostname) {
    links[i].target = '_blank';
    links[i].rel = 'noreferrer noopener';
  }
}

/**
 * Desktop catalog menu (Rozetka-style)
 * Collections button → panel under header, blur backdrop,
 * left parents / right submenu on hover.
 */
(function initCatalogMenu() {
  const MQ = window.matchMedia('(min-width: 1000px)');
  let lastFocused = null;

  function getParts() {
    const trigger = document.querySelector('[data-catalog-trigger]');
    const drawer = document.querySelector('[data-catalog-drawer]');
    if (!trigger || !drawer) return null;
    return {
      trigger,
      drawer,
      backdrop: drawer.querySelector('[data-catalog-close]'),
      parents: [...drawer.querySelectorAll('[data-catalog-parent]')],
      panes: [...drawer.querySelectorAll('[data-catalog-pane]')],
    };
  }

  function setActiveParent(parts, id) {
    parts.parents.forEach((parent) => {
      const active = parent.getAttribute('data-catalog-parent') === String(id);
      parent.classList.toggle('is-active', active);
    });

    parts.panes.forEach((pane) => {
      const active = pane.getAttribute('data-catalog-pane') === String(id);
      pane.classList.toggle('is-active', active);
      if (active) pane.removeAttribute('hidden');
      else pane.setAttribute('hidden', '');
    });
  }

  function syncDrawerTop(parts) {
    const header = document.querySelector('store-header.header');
    if (!header) return;
    const top = Math.round(header.getBoundingClientRect().bottom);
    parts.drawer.style.setProperty('--catalog-menu-top', `${Math.max(top, 0)}px`);
  }

  const ANIM_MS = 340;

  function open(parts) {
    if (!MQ.matches) return;
    if (parts.drawer.classList.contains('is-open')) return;

    // Close any open mega-menu panels in the top nav before opening Collections
    document.querySelectorAll('.header__linklist-item.has-dropdown[aria-expanded="true"], .header__linklist-link[aria-expanded="true"]').forEach((el) => {
      el.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.mega-menu:not([hidden])').forEach((panel) => {
      panel.setAttribute('hidden', '');
    });

    lastFocused = document.activeElement;
    parts.drawer.hidden = false;
    syncDrawerTop(parts);
    // Force reflow so open transitions run from the closed state
    void parts.drawer.offsetWidth;
    parts.drawer.classList.add('is-open');
    parts.trigger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('catalog-menu-open');

    const active = parts.parents.find((p) => p.classList.contains('is-active')) || parts.parents[0];
    if (active) setActiveParent(parts, active.getAttribute('data-catalog-parent'));

    const header = document.querySelector('store-header.header');
    if (header && typeof header.lockTransparency !== 'undefined') {
      try { header.lockTransparency = true; } catch (e) {}
    }
  }

  function close(parts) {
    if (!parts.drawer.classList.contains('is-open')) return;

    parts.drawer.classList.remove('is-open');
    parts.trigger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('catalog-menu-open');

    const header = document.querySelector('store-header.header');
    if (header && typeof header.lockTransparency !== 'undefined') {
      try { header.lockTransparency = false; } catch (e) {}
    }

    window.setTimeout(() => {
      if (!parts.drawer.classList.contains('is-open')) {
        parts.drawer.hidden = true;
      }
    }, ANIM_MS);

    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function toggle(parts) {
    if (parts.drawer.classList.contains('is-open')) close(parts);
    else open(parts);
  }

  function isOutsideMenu(target) {
    if (!(target instanceof Element)) return true;
    if (target.closest('[data-catalog-trigger]')) return false;
    if (target.closest('.catalog-menu__shell')) return false;
    return true;
  }

  function bind() {
    const parts = getParts();
    if (!parts || parts.trigger.dataset.catalogBound === 'true') return;
    parts.trigger.dataset.catalogBound = 'true';

    parts.trigger.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      toggle(parts);
    });

    // Backdrop / empty drawer area
    parts.drawer.addEventListener('click', (event) => {
      if (!isOutsideMenu(event.target)) return;
      close(parts);
    });

    if (parts.backdrop) {
      parts.backdrop.addEventListener('click', (event) => {
        event.preventDefault();
        close(parts);
      });
    }

    // Capture-phase document listener: reliable outside click even if
    // the fixed drawer doesn't receive the event for some reason
    document.addEventListener('click', (event) => {
      if (!parts.drawer.classList.contains('is-open')) return;
      if (!isOutsideMenu(event.target)) return;
      close(parts);
    }, true);

    parts.parents.forEach((parent) => {
      const activate = () => setActiveParent(parts, parent.getAttribute('data-catalog-parent'));
      parent.addEventListener('mouseenter', activate);
      parent.addEventListener('focus', activate);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') close(parts);
    });

    window.addEventListener('resize', () => {
      if (parts.drawer.classList.contains('is-open')) syncDrawerTop(parts);
    });

    MQ.addEventListener('change', () => {
      if (!MQ.matches) close(parts);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bind);
  } else {
    bind();
  }
})();
