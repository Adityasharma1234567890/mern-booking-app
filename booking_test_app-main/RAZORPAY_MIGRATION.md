# Stripe to Razorpay Migration

This document outlines the changes made to migrate from Stripe payment gateway to Razorpay payment gateway.

## Changes Made

### Backend Changes

1. **Package Dependencies** (`backend/package.json`):
   - Removed: `"stripe": "^14.8.0"`
   - Added: `"razorpay": "^2.9.2"`

2. **Payment Routes** (`backend/src/routes/hotels.ts`):
   - Replaced Stripe SDK with Razorpay SDK
   - Updated payment intent creation to use Razorpay orders
   - Modified booking confirmation to verify Razorpay payment signatures
   - Added crypto module for signature verification

3. **Types** (`backend/src/shared/types.ts`):
   - Added `orderId` field to `PaymentIntentResponse` type

### Frontend Changes

1. **Package Dependencies** (`frontend/package.json`):
   - Removed: `"@stripe/react-stripe-js": "^2.4.0"` and `"@stripe/stripe-js": "^2.2.1"`
   - Added: `"razorpay": "^2.9.2"`

2. **App Context** (`frontend/src/contexts/AppContext.tsx`):
   - Replaced Stripe configuration with Razorpay key ID
   - Removed Stripe promise initialization

3. **Booking Form** (`frontend/src/forms/BookingForm/BookingForm.tsx`):
   - Removed Stripe Elements and CardElement components
   - Added Razorpay script loading
   - Implemented Razorpay payment flow with proper handlers
   - Updated form data types to include Razorpay payment details

4. **Booking Page** (`frontend/src/pages/Booking.tsx`):
   - Removed Stripe Elements wrapper
   - Simplified component structure

## Environment Variables Required

### Backend (.env)
```
RAZORPAY_KEY_ID=your_razorpay_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here
```

### Frontend (.env)
```
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id_here
```

## Installation Steps

1. **Backend**:
   ```bash
   cd backend
   npm install
   ```

2. **Frontend**:
   ```bash
   cd frontend
   npm install
   ```

## Razorpay Setup

1. Create a Razorpay account at https://razorpay.com
2. Get your API keys from the Razorpay dashboard
3. Update the environment variables with your actual keys
4. Ensure your Razorpay account is activated for the required currency (GBP)

## Key Differences

- **Payment Flow**: Razorpay uses a different payment flow with order creation and payment verification
- **Frontend Integration**: Razorpay loads its checkout script dynamically instead of using React components
- **Signature Verification**: Razorpay requires server-side signature verification for security
- **Currency**: The implementation uses GBP currency (can be changed as needed)

## Testing

1. Use Razorpay test mode for development
2. Test with Razorpay test cards
3. Verify payment signature validation works correctly
4. Test the complete booking flow end-to-end

## Notes

- The implementation includes proper error handling and user feedback
- Payment amounts are converted to paise (smallest currency unit) for Razorpay
- The booking form now shows a "Pay with Razorpay" button instead of Stripe card elements
- All existing functionality remains intact, only the payment gateway has changed
