// Test script for shop functionality fix
console.log('=== Shop Fix Test Script ===');

// Test 1: Check if shop items are rendered
function testShopRendering() {
  console.log('Test 1: Checking shop item rendering...');
  
  const shopContainer = document.getElementById('shop-items');
  if (!shopContainer) {
    console.error('FAIL: Shop items container not found');
    return false;
  }
  
  const shopItems = shopContainer.children;
  console.log(`Shop container has ${shopItems.length} items`);
  
  if (shopItems.length === 0) {
    console.error('FAIL: No shop items rendered');
    return false;
  }
  
  // Check if each item has event listeners
  for (let i = 0; i < shopItems.length; i++) {
    const item = shopItems[i];
    console.log(`Shop item ${i}:`, item);
    
    // Try to get event listeners (this is a bit tricky in browser JS)
    // We'll just try to click it and see what happens
  }
  
  console.log('PASS: Shop items rendered correctly');
  return true;
}

// Test 2: Try to click a shop item
function testShopClick() {
  console.log('Test 2: Testing shop item click...');
  
  const shopContainer = document.getElementById('shop-items');
  if (!shopContainer || shopContainer.children.length === 0) {
    console.error('FAIL: No shop items to click');
    return false;
  }
  
  // Get the first shop item
  const firstItem = shopContainer.children[0];
  console.log('Clicking first shop item:', firstItem);
  
  // Add a temporary event listener to see if our click handler fires
  let clickHandlerFired = false;
  const originalLog = console.log;
  console.log = function() {
    // Check if this is our shop click log message
    if (arguments[0] === '=== SHOP ITEM CLICKED ===') {
      clickHandlerFired = true;
    }
    originalLog.apply(console, arguments);
  };
  
  // Click the item
  firstItem.click();
  
  // Restore original console.log
  console.log = originalLog;
  
  // Wait a bit to see if the click handler fired
  setTimeout(() => {
    if (clickHandlerFired) {
      console.log('PASS: Shop item click handler fired');
    } else {
      console.error('FAIL: Shop item click handler did not fire');
    }
  }, 100);
  
  return true;
}

// Run tests
document.addEventListener('DOMContentLoaded', () => {
  console.log('Running shop functionality tests...');
  
  // Wait a bit for everything to initialize
  setTimeout(() => {
    testShopRendering();
    testShopClick();
  }, 2000);
});

// Export for manual testing
window.runShopTests = function() {
  testShopRendering();
  testShopClick();
};