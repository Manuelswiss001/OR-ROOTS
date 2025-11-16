document.addEventListener('DOMContentLoaded', () => {

    // 1. Smooth Scrolling for Navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();

            const targetId = this.getAttribute('href');
            document.querySelector(targetId).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // 2. Subtle Fade-in Animations (Scroll Reveal)
    const scrollRevealElements = document.querySelectorAll('.scroll-reveal');

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1, // Element is visible by 10%
        rootMargin: '0px 0px -50px 0px' // Start revealing slightly before it hits the bottom
    });

    scrollRevealElements.forEach(el => {
        observer.observe(el);
    });

    // Initial load fade-in for Hero content
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.style.opacity = 1; // Animation is handled purely by CSS (see .fade-in keyframes)
    }
});



// collections
// 1. Initial Product Data
const products = [
    // Men's Products
    { id: 1, name: "Formal Shirt", category: "men", price: 45.99, image: "Images/1763216999024.jpg" },
    { id: 2, name: "Formal Suit", category: "men", price: 89.50, image: "Images/1763027721892.jpg" },
    { id: 3, name: "Leather Coat", category: "men", price: 30.00, image: "Images/IMG_20251115_152036.png" },
    
    // Women's Products
    { id: 4, name: "Summer Dress", category: "women", price: 55.00, image: "Images/IMG_20251116_062732.png" },
    { id: 6, name: "Designer Handbag", category: "women", price: 120.00, image: "Images/IMG_20251116_062759.jpg" },

    // More Products (Mixed)
    { id: 11, name: "Elegant Scarf", category: "women", price: 29.90, image: "Images/1763226236286.jpg" },
];

// 2. State Variables
let cart = []; // Array to hold products in the cart
let purchasedProductIds = new Set(); // To track which products have been purchased globally

const gallery = document.getElementById('gallery');
const cartCountSpan = document.getElementById('cart-count');
const cartItemsUl = document.getElementById('cart-items');
const cartTotalPriceSpan = document.getElementById('cart-total-price');
const cartModal = document.getElementById('cart-modal');
const navButtons = document.querySelectorAll('.nav-btn');

// --- Helper Functions ---

/**
 * Renders all product cards based on the provided list.
 * @param {Array} productList - The filtered list of products to display.
 */
function renderGallery(productList) {
    gallery.innerHTML = ''; // Clear previous cards

    productList.forEach(product => {
        const isPurchased = purchasedProductIds.has(product.id);
        
        const card = document.createElement('div');
        card.className = 'product-card';
        
        // Dynamically create the HTML structure for the card
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="card-body">
                <h3>${product.name}</h3>
                <p>Category: <strong>${product.category.toUpperCase()}</strong></p>
                <p class="price">$${product.price.toFixed(2)}</p>
                <button 
                    class="buy-btn ${isPurchased ? 'purchased' : ''}" 
                    data-id="${product.id}"
                    ${isPurchased ? 'disabled' : ''}
                >
                    ${isPurchased ? 'Purchased' : 'Buy'}
                </button>
            </div>
        `;
        gallery.appendChild(card);
    });

    // Attach event listeners to the new 'Buy' buttons
    document.querySelectorAll('.buy-btn:not(.purchased)').forEach(button => {
        button.addEventListener('click', handleBuy);
    });
}

/**
 * Filters and displays products based on the selected category.
 * @param {string} category - The category to filter by ('all', 'men', etc.).
 */
function filterProducts(category) {
    // 1. Filter the product list
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(p => p.category === category);
    
    // 2. Render the filtered products
    renderGallery(filteredProducts);

    // 3. Update active button styling
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.category === category) {
            btn.classList.add('active');
        }
    });
}

/**
 * Adds an item to the cart and updates the button/state.
 * @param {Event} event - The click event object.
 */
function handleBuy(event) {
    const button = event.target;
    const productId = parseInt(button.dataset.id);
    const product = products.find(p => p.id === productId);

    if (product && !purchasedProductIds.has(productId)) {
        // 1. Add to cart array
        cart.push(product);
        
        // 2. Mark as purchased in the set
        purchasedProductIds.add(productId);

        // 3. Update the button text and style (on the current page)
        button.textContent = 'Purchased';
        button.classList.add('purchased');
        button.disabled = true;

        // 4. Update cart count and modal
        updateCartDisplay();
        
        // alert(`Added "${product.name}" to your cart!`); // Optional alert
    }
}

/**
 * Removes an item from the cart and reverts the product card's button.
 * @param {number} productIdToRemove - The ID of the product to remove.
 */
function removeItemFromCart(productIdToRemove) {
    const productIndex = cart.findIndex(item => item.id === productIdToRemove);
    if (productIndex > -1) {
        // Remove from cart array
        cart.splice(productIndex, 1);
        
        // Remove from purchased set
        purchasedProductIds.delete(productIdToRemove);

        // Find the product card button and revert its state
        const buyButton = document.querySelector(`.buy-btn[data-id="${productIdToRemove}"]`);
        if (buyButton) {
            buyButton.textContent = 'Buy';
            buyButton.classList.remove('purchased');
            buyButton.disabled = false;
        }
        
        updateCartDisplay();
    }
}

/**
 * Updates the cart count in the header and the items/total in the cart modal.
 */
function updateCartDisplay() {
    // Update Header Count
    cartCountSpan.textContent = cart.length;

    // Update Modal Items List
    cartItemsUl.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${item.name} - $${item.price.toFixed(2)}</span>
            <button class="remove-item-btn" data-id="${item.id}">Remove</button>
        `;
        cartItemsUl.appendChild(li);
        total += item.price;
    });

    // Attach event listeners to the new 'Remove' buttons
    document.querySelectorAll('.remove-item-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = parseInt(e.target.dataset.id);
            removeItemFromCart(productId);
        });
    });

    // Update Total Price
    cartTotalPriceSpan.textContent = total.toFixed(2);
}

/**
 * Toggles the visibility of the cart modal.
 */
function toggleCart() {
    if (cartModal.style.display === 'block') {
        cartModal.style.display = 'none';
    } else {
        cartModal.style.display = 'block';
    }
}

// --- Initialization ---

// 1. Event Listeners for Navigation
navButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const category = e.target.dataset.category;
        filterProducts(category);
    });
});

// 2. Close modal when clicking outside
window.addEventListener('click', (event) => {
    if (event.target == cartModal) {
        cartModal.style.display = "none";
    }
});

// 3. Initial load: Display all products
document.addEventListener('DOMContentLoaded', () => {
    filterProducts('all');
});











// contacts






document.addEventListener('DOMContentLoaded', () => {
    const deliveryCheckbox = document.getElementById('request-delivery');
    const deliveryDetails = document.getElementById('delivery-details');
    const form = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');

    // Function to handle the delivery option visibility
    deliveryCheckbox.addEventListener('change', function() {
        if (this.checked) {
            deliveryDetails.classList.remove('hidden');
            submitBtn.textContent = 'Request Delivery';
            // Set Delivery fields as required when checked
            document.getElementById('order-id').setAttribute('required', 'required');
            document.getElementById('address').setAttribute('required', 'required');
            document.getElementById('phone').setAttribute('required', 'required');
        } else {
            deliveryDetails.classList.add('hidden');
            submitBtn.textContent = 'Send Message';
            // Remove required attribute when unchecked
            document.getElementById('order-id').removeAttribute('required');
            document.getElementById('address').removeAttribute('required');
            document.getElementById('phone').removeAttribute('required');
        }
    });

    // Form Submission Handling
    form.addEventListener('submit', function(e) {
        e.preventDefault(); // Stop default form submission
        
        const isDelivery = deliveryCheckbox.checked;
        const formData = new FormData(form);
        let outputMessage = '';

        if (isDelivery) {
            // Processing Delivery Request
            const orderId = formData.get('order-id');
            const address = formData.get('address');
            const phone = formData.get('phone');
            
            outputMessage = `✅ Delivery Request Received! Order ID: ${orderId} to ${address}. Our logistics team will call ${phone} shortly.`;
        } else {
            // Processing Standard Contact Form
            const name = formData.get('name');
            const subject = formData.get('subject');
            
            outputMessage = `👍 Message Sent! Thank you, ${name}. We received your inquiry about "${subject}" and will respond via email soon.`;
        }
        
        // Display status and clear form
        formStatus.textContent = outputMessage;
        formStatus.style.backgroundColor = isDelivery ? '#d4edda' : '#fff3cd'; // Success/Info color
        formStatus.style.color = isDelivery ? '#155724' : '#856404'; 
        
        form.reset();
        
        // Re-hide delivery details after successful submission
        if (isDelivery) {
            deliveryDetails.classList.add('hidden');
            deliveryCheckbox.checked = false;
            submitBtn.textContent = 'Send Message';
        }
    });

    // Initial check to set the button text correctly on load
    if (deliveryCheckbox.checked) {
        submitBtn.textContent = 'Request Delivery';
    }
});
