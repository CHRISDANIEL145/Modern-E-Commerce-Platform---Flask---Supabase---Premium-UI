/**
 * ═══════════════════════════════════════════════════════════════════
 * MOBILE STORE - COMPLETE JAVASCRIPT
 * Version: 7.2 FINAL - Cart Error Fixed
 * Date: October 16, 2025
 * ═══════════════════════════════════════════════════════════════════
 */

console.log('%c📱 Mobile Store v7.2', 'color: #007bff; font-size: 20px; font-weight: bold;');

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initializing Mobile Store...');
    initializeAddToCart();
    initializeCartFunctions();
    initializeFlashMessages();
    console.log('✅ All features initialized!');
});

// ═══════════════════════════════════════════════════════════════════
// FLASH MESSAGES
// ═══════════════════════════════════════════════════════════════════

function initializeFlashMessages() {
    const flashMessages = document.querySelector('.flash-messages');
    if (flashMessages) {
        setTimeout(() => {
            flashMessages.style.opacity = '0';
            flashMessages.style.transition = 'opacity 0.5s';
            setTimeout(() => flashMessages.remove(), 500);
        }, 5000);
    }

    document.querySelectorAll('.alert-close').forEach(button => {
        button.addEventListener('click', function() {
            this.parentElement.style.opacity = '0';
            setTimeout(() => this.parentElement.remove(), 300);
        });
    });
}

// ═══════════════════════════════════════════════════════════════════
// ADD TO CART FUNCTIONALITY
// ═══════════════════════════════════════════════════════════════════

function initializeAddToCart() {
    const buttons = document.querySelectorAll('.add-to-cart-btn:not(.disabled)');
    
    if (buttons.length === 0) {
        console.log('ℹ️ No add to cart buttons found');
        return;
    }
    
    console.log(`🛒 Initialized ${buttons.length} add to cart buttons`);
    
    buttons.forEach(button => {
        button.addEventListener('click', async function(e) {
            e.preventDefault();
            
            const productId = this.getAttribute('data-product-id');
            
            if (!productId) {
                console.error('❌ No product ID found');
                showToast('❌ Product ID missing', 'error');
                return;
            }
            
            const originalText = this.innerHTML;
            const originalBg = this.style.backgroundColor;
            
            this.disabled = true;
            this.innerHTML = '⏳ Adding...';
            this.style.cursor = 'wait';
            
            console.log(`🛒 Adding product ${productId} to cart`);
            
            try {
                const response = await fetch('/add_to_cart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({ 
                        product_id: parseInt(productId) 
                    })
                });
                
                console.log('📡 Response status:', response.status);
                
                if (!response.ok) {
                    const errorText = await response.text();
                    console.error('❌ Server error:', errorText);
                    throw new Error(`Server error: ${response.status}`);
                }
                
                const result = await response.json();
                console.log('✅ Response:', result);
                
                if (result.success) {
                    this.innerHTML = '✅ Added!';
                    this.style.backgroundColor = '#28a745';
                    this.style.transform = 'scale(1.05)';
                    
                    showToast('✅ Product added to cart!', 'success');
                    
                    setTimeout(() => {
                        this.innerHTML = originalText;
                        this.style.backgroundColor = originalBg;
                        this.style.transform = '';
                        this.disabled = false;
                        this.style.cursor = 'pointer';
                        location.reload();
                    }, 1500);
                    
                } else {
                    throw new Error(result.message || 'Failed to add to cart');
                }
                
            } catch (error) {
                console.error('❌ Add to cart error:', error);
                
                let errorMessage = '❌ Failed to add to cart';
                if (error.message.includes('401') || error.message.includes('403')) {
                    errorMessage = '❌ Please login again';
                } else if (error.message.includes('500')) {
                    errorMessage = '❌ Server error. Please try again';
                }
                
                showToast(errorMessage, 'error');
                
                this.innerHTML = originalText;
                this.style.backgroundColor = originalBg;
                this.disabled = false;
                this.style.cursor = 'pointer';
            }
        });
    });
}

// ═══════════════════════════════════════════════════════════════════
// CART PAGE FUNCTIONALITY
// ═══════════════════════════════════════════════════════════════════

function initializeCartFunctions() {
    if (!document.querySelector('.cart-container')) {
        return;
    }
    
    console.log('🛒 Initializing cart functions');
    
    document.querySelectorAll('.qty-decrease').forEach(button => {
        button.addEventListener('click', function() {
            const cartId = this.getAttribute('data-cart-id');
            const input = document.querySelector(`.qty-input[data-cart-id="${cartId}"]`);
            let quantity = parseInt(input.value);
            
            if (quantity > 1) {
                quantity--;
                input.value = quantity;
                updateCartItemQuantity(cartId, quantity);
            } else {
                showToast('⚠️ Minimum quantity is 1', 'warning');
            }
        });
    });
    
    document.querySelectorAll('.qty-increase').forEach(button => {
        button.addEventListener('click', function() {
            const cartId = this.getAttribute('data-cart-id');
            const input = document.querySelector(`.qty-input[data-cart-id="${cartId}"]`);
            let quantity = parseInt(input.value);
            
            if (quantity < 99) {
                quantity++;
                input.value = quantity;
                updateCartItemQuantity(cartId, quantity);
            } else {
                showToast('⚠️ Maximum quantity is 99', 'warning');
            }
        });
    });
    
    document.querySelectorAll('.qty-input').forEach(input => {
        input.addEventListener('change', function() {
            const cartId = this.getAttribute('data-cart-id');
            let quantity = parseInt(this.value);
            
            if (isNaN(quantity) || quantity < 1) {
                quantity = 1;
                this.value = 1;
                showToast('⚠️ Invalid quantity, set to 1', 'warning');
            } else if (quantity > 99) {
                quantity = 99;
                this.value = 99;
                showToast('⚠️ Maximum quantity is 99', 'warning');
            }
            
            updateCartItemQuantity(cartId, quantity);
        });
    });
    
    document.querySelectorAll('.cart-item-remove').forEach(button => {
        button.addEventListener('click', async function() {
            const cartId = this.getAttribute('data-cart-id');
            const cartItem = this.closest('.cart-item');
            
            if (!confirm('❓ Remove this item from cart?')) {
                return;
            }
            
            try {
                const response = await fetch('/remove_from_cart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({ cart_id: parseInt(cartId) })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    cartItem.style.opacity = '0';
                    cartItem.style.transition = 'opacity 0.3s';
                    setTimeout(() => {
                        cartItem.remove();
                        
                        if (document.querySelectorAll('.cart-item').length === 0) {
                            location.reload();
                        } else {
                            recalculateCartTotal();
                        }
                    }, 300);
                    
                    showToast('✅ Item removed', 'success');
                } else {
                    throw new Error('Failed to remove item');
                }
                
            } catch (error) {
                console.error('❌ Remove error:', error);
                showToast('❌ Failed to remove item', 'error');
            }
        });
    });
}

async function updateCartItemQuantity(cartId, quantity) {
    try {
        const response = await fetch('/update_cart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                cart_id: parseInt(cartId),
                quantity: quantity
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            recalculateCartTotal();
            showToast('✅ Cart updated', 'success');
        } else {
            throw new Error('Failed to update cart');
        }
        
    } catch (error) {
        console.error('❌ Update error:', error);
        showToast('❌ Failed to update cart', 'error');
    }
}

function recalculateCartTotal() {
    let subtotal = 0;
    
    document.querySelectorAll('.cart-item').forEach(item => {
        const subtotalElement = item.querySelector('.subtotal-amount');
        const price = parseFloat(subtotalElement.getAttribute('data-price'));
        const quantity = parseInt(item.querySelector('.qty-input').value);
        const itemSubtotal = price * quantity;
        
        subtotalElement.textContent = '$' + itemSubtotal.toFixed(2);
        subtotal += itemSubtotal;
    });
    
    const tax = subtotal * 0.1;
    const total = subtotal + tax;
    
    const subtotalEl = document.getElementById('cart-subtotal');
    const taxEl = document.getElementById('cart-tax');
    const totalEl = document.getElementById('cart-total');
    
    if (subtotalEl) subtotalEl.textContent = '$' + subtotal.toFixed(2);
    if (taxEl) taxEl.textContent = '$' + tax.toFixed(2);
    if (totalEl) totalEl.innerHTML = '<strong>$' + total.toFixed(2) + '</strong>';
    
    console.log(`💰 Cart updated - Subtotal: $${subtotal.toFixed(2)}, Total: $${total.toFixed(2)}`);
}

// ═══════════════════════════════════════════════════════════════════
// TOAST NOTIFICATIONS
// ═══════════════════════════════════════════════════════════════════

function showToast(message, type = 'info') {
    const colors = {
        'success': '#28a745',
        'error': '#dc3545',
        'warning': '#ffc107',
        'info': '#17a2b8'
    };
    
    document.querySelectorAll('.custom-toast').forEach(t => t.remove());
    
    const toast = document.createElement('div');
    toast.className = 'custom-toast';
    toast.textContent = message;
    toast.style.cssText = `
        position: fixed;
        top: 80px;
        right: 20px;
        background: ${colors[type] || colors.info};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        font-weight: 500;
        font-size: 0.95rem;
        animation: slideInRight 0.3s ease;
        max-width: 350px;
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

console.log('%c🎉 Mobile Store Ready!', 'color: #28a745; font-size: 16px; font-weight: bold;');
