
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_...');
const { db } = require('./database');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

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

  async createSetupIntent(customerId) {
    return await stripe.setupIntents.create({
      customer: customerId,
      payment_method_types: ['card'],
      usage: 'off_session'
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

class PaymentService {
  
  // Create a payment intent for ride fare
  async createPaymentIntent(amount, currency = 'usd', customerId, metadata = {}) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency,
        customer: customerId,
        metadata: {
          type: 'ride_fare',
          ...metadata
        },
        automatic_payment_methods: {
          enabled: true,
        },
      });

      return paymentIntent;
    } catch (error) {
      console.error('Error creating payment intent:', error);
      throw error;
    }
  }

  // Create Stripe customer
  async createCustomer(email, name, phone) {
    try {
      const customer = await stripe.customers.create({
        email,
        name,
        phone,
        metadata: {
          platform: 'rideshare_app'
        }
      });

      return customer;
    } catch (error) {
      console.error('Error creating customer:', error);
      throw error;
    }
  }

  // Add payment method to customer
  async attachPaymentMethod(paymentMethodId, customerId) {
    try {
      await stripe.paymentMethods.attach(paymentMethodId, {
        customer: customerId,
      });

      return await stripe.paymentMethods.retrieve(paymentMethodId);
    } catch (error) {
      console.error('Error attaching payment method:', error);
      throw error;
    }
  }

  // Process ride payment
  async processRidePayment(rideId, paymentMethodId, amount, customerId, driverId) {
    try {
      // Create payment intent
      const paymentIntent = await this.createPaymentIntent(amount, 'usd', customerId, {
        ride_id: rideId,
        driver_id: driverId
      });

      // Confirm payment
      const confirmedPayment = await stripe.paymentIntents.confirm(paymentIntent.id, {
        payment_method: paymentMethodId,
      });

      if (confirmedPayment.status === 'succeeded') {
        // Calculate platform fee and driver payout
        const platformFeeRate = 0.25; // 25% platform fee
        const platformFee = amount * platformFeeRate;
        const driverEarnings = amount - platformFee;

        // Record driver earning
        await db.recordDriverEarning({
          driver_id: driverId,
          ride_id: rideId,
          base_fare: amount * 0.7, // Base fare component
          tip_amount: 0, // Tips handled separately
          bonus_amount: 0,
          platform_fee: platformFee,
          surge_multiplier: 1.0, // Get from ride data
          total_earned: driverEarnings
        });

        // Update ride with payment info
        await db.updateRideStatus(rideId, 'paid', {
          final_fare: amount,
          payment_intent_id: paymentIntent.id,
          payment_status: 'succeeded'
        });

        return {
          success: true,
          paymentIntent: confirmedPayment,
          driverEarnings,
          platformFee
        };
      } else {
        throw new Error(`Payment failed: ${confirmedPayment.status}`);
      }

    } catch (error) {
      console.error('Error processing ride payment:', error);
      
      // Update ride with payment failure
      await db.updateRideStatus(rideId, 'payment_failed', {
        payment_error: error.message
      });

      throw error;
    }
  }

  // Process tip payment
  async processTip(rideId, driverId, customerId, paymentMethodId, tipAmount) {
    try {
      const paymentIntent = await this.createPaymentIntent(tipAmount, 'usd', customerId, {
        type: 'tip',
        ride_id: rideId,
        driver_id: driverId
      });

      const confirmedPayment = await stripe.paymentIntents.confirm(paymentIntent.id, {
        payment_method: paymentMethodId,
      });

      if (confirmedPayment.status === 'succeeded') {
        // Add tip to driver earnings (100% to driver, no platform fee on tips)
        await db.query(
          'UPDATE driver_earnings SET tip_amount = tip_amount + $1, total_earned = total_earned + $1 WHERE ride_id = $2',
          [tipAmount, rideId]
        );

        return {
          success: true,
          paymentIntent: confirmedPayment
        };
      }
    } catch (error) {
      console.error('Error processing tip:', error);
      throw error;
    }
  }

  // Process refund
  async processRefund(paymentIntentId, amount, reason) {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: paymentIntentId,
        amount: amount ? Math.round(amount * 100) : undefined, // Convert to cents, undefined for full refund
        reason: reason || 'requested_by_customer'
      });

      return refund;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw error;
    }
  }

  // Get payment methods for customer
  async getCustomerPaymentMethods(customerId) {
    try {
      const paymentMethods = await stripe.paymentMethods.list({
        customer: customerId,
        type: 'card',
      });

      return paymentMethods.data.map(pm => ({
        id: pm.id,
        type: pm.type,
        card: {
          brand: pm.card.brand,
          last4: pm.card.last4,
          exp_month: pm.card.exp_month,
          exp_year: pm.card.exp_year,
        },
        billing_details: pm.billing_details
      }));
    } catch (error) {
      console.error('Error getting payment methods:', error);
      throw error;
    }
  }

  // Create setup intent for saving payment method
  async createSetupIntent(customerId) {
    try {
      const setupIntent = await stripe.setupIntents.create({
        customer: customerId,
        payment_method_types: ['card'],
      });

      return setupIntent;
    } catch (error) {
      console.error('Error creating setup intent:', error);
      throw error;
    }
  }

  // Transfer funds to driver (for driver payouts)
  async createDriverTransfer(driverId, amount, accountId) {
    try {
      const transfer = await stripe.transfers.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: 'usd',
        destination: accountId,
        metadata: {
          driver_id: driverId,
          type: 'driver_payout'
        }
      });

      return transfer;
    } catch (error) {
      console.error('Error creating driver transfer:', error);
      throw error;
    }
  }

  // Handle webhook events
  async handleWebhook(event) {
    try {
      switch (event.type) {
        case 'payment_intent.succeeded':
          await this.handlePaymentSuccess(event.data.object);
          break;
        
        case 'payment_intent.payment_failed':
          await this.handlePaymentFailure(event.data.object);
          break;
        
        case 'refund.created':
          await this.handleRefundCreated(event.data.object);
          break;
        
        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (error) {
      console.error('Webhook handling error:', error);
      throw error;
    }
  }

  async handlePaymentSuccess(paymentIntent) {
    const rideId = paymentIntent.metadata.ride_id;
    if (rideId) {
      await db.updateRideStatus(rideId, 'paid', {
        payment_status: 'succeeded',
        payment_intent_id: paymentIntent.id
      });
    }
  }

  async handlePaymentFailure(paymentIntent) {
    const rideId = paymentIntent.metadata.ride_id;
    if (rideId) {
      await db.updateRideStatus(rideId, 'payment_failed', {
        payment_status: 'failed',
        payment_error: paymentIntent.last_payment_error?.message
      });
    }
  }

  async handleRefundCreated(refund) {
    // Handle refund logic
    console.log('Refund created:', refund.id);
  }
}

module.exports = new PaymentService();
