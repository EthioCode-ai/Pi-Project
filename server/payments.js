const { db } = require('./database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_...');

// Payment service for handling Stripe operations
const paymentService = {
  async createCustomer(email, name, phone) {
    return await stripe.customers.create({
      email,
      name,
      phone,
      metadata: { platform: 'rideshare' }
    });
  },

  async createSetupIntent(customerId, paymentMethodTypes = ['card']) {
    return await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: paymentMethodTypes,
      usage: 'off_session'
    });
  },

  async createSetupIntentForWallet(customerId, walletType) {
    const paymentMethodTypes = [];
    
    switch (walletType) {
      case 'apple_pay':
        paymentMethodTypes.push('card'); // Apple Pay uses card tokens
        break;
      case 'google_pay':
        paymentMethodTypes.push('card'); // Google Pay uses card tokens
        break;
      default:
        paymentMethodTypes.push('card');
    }

    return await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: paymentMethodTypes,
      usage: 'off_session',
      metadata: { wallet_type: walletType }
    });
  },

  async attachPaymentMethod(paymentMethodId, customerId) {
    return await stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });
  },

  async getCustomerPaymentMethods(customerId) {
    const paymentMethods = await stripe.paymentMethods.list({
      customer: customerId,
      type: 'card',
    });

    return paymentMethods.data.map(pm => ({
      id: pm.id,
      type: pm.type,
      brand: pm.card.brand,
      last4: pm.card.last4,
      exp_month: pm.card.exp_month,
      exp_year: pm.card.exp_year
    }));
  },

  async processRidePayment(rideId, paymentMethodId, amount, customerId, driverId) {
    const amountCents = Math.round(amount * 100);
    const platformFee = Math.round(amountCents * 0.25); // 25% platform fee
    const driverEarnings = amountCents - platformFee;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      customer: customerId,
      payment_method: paymentMethodId,
      confirm: true,
      return_url: process.env.FRONTEND_URL || 'https://your-repl-name.replit.app',
      metadata: {
        rideId,
        driverId,
        type: 'ride_payment'
      }
    });

    return {
      paymentIntent,
      driverEarnings: driverEarnings / 100,
      platformFee: platformFee / 100
    };
  },

  async processTip(rideId, driverId, customerId, paymentMethodId, tipAmount) {
    const amountCents = Math.round(tipAmount * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: 'usd',
      customer: customerId,
      payment_method: paymentMethodId,
      confirm: true,
      return_url: process.env.FRONTEND_URL || 'https://your-repl-name.replit.app',
      metadata: {
        rideId,
        driverId,
        type: 'tip'
      }
    });

    return { paymentIntent };
  },

  async processRefund(paymentIntentId, amount, reason) {
    const amountCents = amount ? Math.round(amount * 100) : undefined;

    return await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amountCents,
      reason: reason || 'requested_by_customer'
    });
  },

  async handleWebhook(event) {
    switch (event.type) {
      case 'payment_intent.succeeded':
        console.log('💳 Payment succeeded:', event.data.object.id);
        break;
      case 'payment_intent.payment_failed':
        console.log('❌ Payment failed:', event.data.object.id);
        break;
      default:
        console.log('📝 Unhandled webhook event:', event.type);
    }
  }
};

module.exports = paymentService;