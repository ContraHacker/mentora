import api from './api';

const RAZORPAY_KEY_ID = process.env.REACT_APP_RAZORPAY_KEY_ID;

export const razorpayService = {
  loadRazorpayScript: () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  },

  initiatePayment: async (amount) => {
    try {
      const response = await api.post('/mentors/initiate-payment', { amount });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  openPaymentModal: (options) => {
    return new Promise((resolve, reject) => {
      // Check if using test mode (dummy key)
      if (options.key === 'rzp_test_dummy' || !options.key || options.key.includes('test')) {
        // Open mock payment dialog for testing
        return razorpayService.openMockPaymentModal(options, resolve, reject);
      }

      // Use real Razorpay for production
      const razorpay = new window.Razorpay(options);
      razorpay.open();
      razorpay.on('payment.failed', (response) => {
        reject(response.error);
      });
    });
  },

  openMockPaymentModal: (options, resolve, reject) => {
    // Create a mock payment modal for testing
    const mockModal = document.createElement('div');
    mockModal.id = 'mock-payment-modal';
    mockModal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 9999;
    `;

    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
      background: white;
      padding: 30px;
      border-radius: 8px;
      text-align: center;
      max-width: 400px;
    `;

    modalContent.innerHTML = `
      <h2>Test Payment Modal</h2>
      <p>Amount: ₹${(options.amount / 100).toFixed(2)}</p>
      <p style="color: #666; font-size: 14px;">This is a test payment. Click "Complete Payment" to simulate a successful payment.</p>
      <div style="margin-top: 20px; display: flex; gap: 10px; justify-content: center;">
        <button id="mock-complete-btn" style="padding: 10px 20px; background: #0066CC; color: white; border: none; border-radius: 4px; cursor: pointer;">
          Complete Payment
        </button>
        <button id="mock-cancel-btn" style="padding: 10px 20px; background: #ccc; color: #333; border: none; border-radius: 4px; cursor: pointer;">
          Cancel
        </button>
      </div>
    `;

    mockModal.appendChild(modalContent);
    document.body.appendChild(mockModal);

    // Handle complete button
    document.getElementById('mock-complete-btn').addEventListener('click', () => {
      mockModal.remove();
      // Simulate Razorpay response
      const mockResponse = {
        razorpay_order_id: options.order_id,
        razorpay_payment_id: `pay_${Math.random().toString(36).substr(2, 14)}`,
        razorpay_signature: `sig_${Math.random().toString(36).substr(2, 14)}`
      };
      // Resolve with success
      resolve(mockResponse);
    });

    // Handle cancel button
    document.getElementById('mock-cancel-btn').addEventListener('click', () => {
      mockModal.remove();
      reject({ code: 'CANCELLED', description: 'Payment cancelled' });
    });
  },

  verifyPayment: async (paymentData) => {
    try {
      const response = await api.post('/mentors/verify-payment', paymentData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  handlePaymentSuccess: async (response, onSuccess) => {
    try {
      const verifyResponse = await razorpayService.verifyPayment({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature
      });
      onSuccess(verifyResponse);
    } catch (error) {
      throw error;
    }
  }
};
