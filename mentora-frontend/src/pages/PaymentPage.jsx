import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { razorpayService } from '../services/razorpay';
import '../styles/forms.css';

const PaymentPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [amount, setAmount] = useState(99900); // 999 INR by default

  const handlePayment = async () => {
    setError('');
    setLoading(true);

    try {
      // Load Razorpay script (for real payments, ignored for test mode)
      await razorpayService.loadRazorpayScript();

      // Initiate payment on backend
      const orderData = await razorpayService.initiatePayment(amount);

      // Open payment modal (real or mock)
      const paymentResponse = await razorpayService.openPaymentModal({
        key: orderData.razorpay_key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Mentora',
        description: 'Mentor Registration Fee',
        order_id: orderData.order_id,
        prefill: {
          name: '',
          email: '',
          contact: ''
        },
        theme: {
          color: '#0066CC'
        }
      });

      // Verify payment on backend
      const verifyResponse = await razorpayService.verifyPayment({
        razorpay_order_id: paymentResponse.razorpay_order_id,
        razorpay_payment_id: paymentResponse.razorpay_payment_id,
        razorpay_signature: paymentResponse.razorpay_signature
      });

      // Payment successful, redirect to profile setup
      setLoading(false);
      navigate('/mentor-profile-setup');
    } catch (err) {
      setLoading(false);
      setError(err.message || err.response?.data?.error || 'Payment failed. Please try again.');
    }
  };

  return (
    <div className="auth-container">
      <button className="back-btn" onClick={() => navigate(-1)} title="Go back">
        ← Back
      </button>
      <div className="auth-card">
        <h1>Complete Your Registration</h1>

        <div className="payment-info">
          <h2>Registration Fee</h2>
          <p className="amount">₹{(amount / 100).toFixed(2)}</p>
          <p>One-time payment to activate your mentor profile</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="payment-details">
          <h3>What You Get:</h3>
          <ul>
            <li>✓ Your profile goes live after approval</li>
            <li>✓ Students can find and contact you</li>
            <li>✓ Direct communication via social links</li>
            <li>✓ Lifetime access to the platform</li>
            <li>✓ Email notifications for inquiries</li>
          </ul>
        </div>

        <button
          onClick={handlePayment}
          className="btn btn-primary btn-block btn-lg"
          disabled={loading}
        >
          {loading ? 'Processing...' : 'Pay and Register'}
        </button>

        <p className="payment-note">
          <small>Secure payment powered by Razorpay. Your payment information is encrypted and safe.</small>
        </p>

        <div className="faq-section">
          <h3>Frequently Asked Questions</h3>
          <p><strong>Why is there a registration fee?</strong></p>
          <p>This helps us maintain the quality of our mentor community and provide better support.</p>

          <p><strong>Is this a one-time payment?</strong></p>
          <p>Yes! After your profile is approved, you can mentor students without any additional fees.</p>

          <p><strong>What if my application is rejected?</strong></p>
          <p>You can reapply after addressing the feedback. Payments are non-refundable.</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
