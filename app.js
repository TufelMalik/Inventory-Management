/**
 * Inventory Management System - JavaScript
 * Handles interactivity, navigation, and form behaviors
 */

document.addEventListener('DOMContentLoaded', function () {
    initializeTabs();
    initializeToggles();
    initializeRadioCards();
    initializeSidebar();
    initializeSearch();
    initializeStockAdjustment();
});

/**
 * Tab Navigation
 */
function initializeTabs() {
    const tabContainers = document.querySelectorAll('[data-tabs]');

    tabContainers.forEach(container => {
        const tabs = container.querySelectorAll('.tab');
        const contents = container.querySelectorAll('.tab-content');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.dataset.tab;

                // Update active tab
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Update active content
                contents.forEach(content => {
                    content.classList.remove('active');
                    if (content.dataset.tabContent === tabId) {
                        content.classList.add('active');
                    }
                });
            });
        });
    });
}

/**
 * Toggle Switches
 */
function initializeToggles() {
    const toggles = document.querySelectorAll('.toggle-switch input');

    toggles.forEach(toggle => {
        toggle.addEventListener('change', function () {
            // Visual feedback is handled by CSS
            // Fire custom event for any listeners
            const event = new CustomEvent('toggleChange', {
                detail: { checked: this.checked, id: this.id }
            });
            this.dispatchEvent(event);
        });
    });
}

/**
 * Radio Card Selection
 */
function initializeRadioCards() {
    const radioCards = document.querySelectorAll('.radio-card');

    radioCards.forEach(card => {
        card.addEventListener('click', () => {
            const groupName = card.querySelector('input')?.name;
            if (!groupName) return;

            // Deselect all cards in the same group
            document.querySelectorAll(`.radio-card input[name="${groupName}"]`).forEach(input => {
                input.closest('.radio-card').classList.remove('selected');
            });

            // Select clicked card
            card.classList.add('selected');
            const input = card.querySelector('input');
            if (input) input.checked = true;

            // Update preview if stock adjustment
            updateStockPreview();
        });
    });
}

/**
 * Sidebar Mobile Toggle
 */
function initializeSidebar() {
    const menuToggle = document.querySelector('.menu-toggle');
    const sidebar = document.querySelector('.sidebar');

    if (menuToggle && sidebar) {
        menuToggle.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (sidebar.classList.contains('open') &&
                !sidebar.contains(e.target) &&
                !menuToggle.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        });
    }
}

/**
 * Search Functionality
 */
function initializeSearch() {
    const searchInputs = document.querySelectorAll('[data-search]');

    searchInputs.forEach(input => {
        input.addEventListener('input', debounce(function () {
            const query = this.value.toLowerCase().trim();
            const targetSelector = this.dataset.search;
            const items = document.querySelectorAll(targetSelector);

            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                const shouldShow = query === '' || text.includes(query);
                item.style.display = shouldShow ? '' : 'none';
            });
        }, 300));
    });
}

/**
 * Stock Adjustment Preview
 */
function initializeStockAdjustment() {
    const quantityInput = document.getElementById('adjustment-quantity');
    const adjustmentType = document.querySelectorAll('input[name="adjustment-type"]');

    if (quantityInput) {
        quantityInput.addEventListener('input', updateStockPreview);
    }

    adjustmentType.forEach(radio => {
        radio.addEventListener('change', updateStockPreview);
    });
}

function updateStockPreview() {
    const quantityInput = document.getElementById('adjustment-quantity');
    const typeInput = document.querySelector('input[name="adjustment-type"]:checked');
    const currentQty = parseInt(document.getElementById('current-quantity')?.textContent || '0');
    const changeDisplay = document.getElementById('quantity-change');
    const newQtyDisplay = document.getElementById('new-quantity');

    if (!quantityInput || !changeDisplay || !newQtyDisplay) return;

    const quantity = parseInt(quantityInput.value) || 0;
    const isIncrease = typeInput?.value === 'increase';

    const change = isIncrease ? quantity : -quantity;
    const newQty = currentQty + change;

    changeDisplay.textContent = (change >= 0 ? '+' : '') + change;
    changeDisplay.className = 'preview-value ' + (change >= 0 ? 'positive' : 'negative');

    newQtyDisplay.textContent = newQty;
    newQtyDisplay.className = 'preview-value ' + (newQty >= 0 ? '' : 'negative');
}

/**
 * Utility Functions
 */
function debounce(fn, delay) {
    let timeoutId;
    return function (...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

/**
 * Filter Panel
 */
function applyFilters() {
    const categories = Array.from(document.querySelectorAll('input[name="category"]:checked')).map(cb => cb.value);
    const suppliers = Array.from(document.querySelectorAll('input[name="supplier"]:checked')).map(cb => cb.value);
    const status = document.querySelector('input[name="status"]:checked')?.value;

    console.log('Applying filters:', { categories, suppliers, status });
    // In a real app, this would filter the table data
}

function clearFilters() {
    document.querySelectorAll('.filter-option input').forEach(input => {
        if (input.type === 'checkbox') input.checked = false;
        if (input.type === 'radio' && input.value === 'all') input.checked = true;
    });
}

/**
 * Bulk Actions
 */
function handleBulkAction(action) {
    const selectedItems = document.querySelectorAll('tbody input[type="checkbox"]:checked');
    const ids = Array.from(selectedItems).map(cb => cb.closest('tr').dataset.id);

    if (ids.length === 0) {
        alert('Please select at least one item');
        return;
    }

    console.log(`Performing ${action} on items:`, ids);
    // In a real app, this would perform the action via API
}

/**
 * Image Gallery
 */
function selectGalleryImage(thumb) {
    const gallery = thumb.closest('.image-gallery');
    const mainImage = gallery.querySelector('.gallery-main img');
    const thumbImg = thumb.querySelector('img');

    // Update active state
    gallery.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');

    // Swap images
    if (mainImage && thumbImg) {
        mainImage.src = thumbImg.src;
        mainImage.alt = thumbImg.alt;
    }
}

/**
 * Table Row Selection
 */
function initializeTableSelection() {
    const selectAllCheckbox = document.querySelector('thead input[type="checkbox"]');
    const rowCheckboxes = document.querySelectorAll('tbody input[type="checkbox"]');
    const bulkActionsContainer = document.querySelector('.bulk-actions');
    const selectedCountDisplay = document.querySelector('.selected-count');

    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', function () {
            rowCheckboxes.forEach(cb => cb.checked = this.checked);
            updateSelectionUI();
        });
    }

    rowCheckboxes.forEach(cb => {
        cb.addEventListener('change', updateSelectionUI);
    });

    function updateSelectionUI() {
        const checkedCount = document.querySelectorAll('tbody input[type="checkbox"]:checked').length;

        if (selectedCountDisplay) {
            selectedCountDisplay.textContent = `${checkedCount} items selected`;
        }

        if (bulkActionsContainer) {
            bulkActionsContainer.style.display = checkedCount > 0 ? 'flex' : 'none';
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.checked = checkedCount === rowCheckboxes.length;
            selectAllCheckbox.indeterminate = checkedCount > 0 && checkedCount < rowCheckboxes.length;
        }
    }
}

// Initialize table selection when DOM is ready
document.addEventListener('DOMContentLoaded', initializeTableSelection);
