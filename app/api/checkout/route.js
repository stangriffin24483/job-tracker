import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export async function POST(request) {
  try {
    const origin = new URL(request.url).origin

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Job Tracker Pro',
              description: 'Unlimited job tracking plus AI resume tools',
            },
            recurring: { interval: 'month' },
            unit_amount: 500,
          },
          quantity: 1,
        },
      ],
      allow_promotion_codes: true,
      success_url: `${origin}/?success=true`,
      cancel_url: `${origin}/?canceled=true`,
    })

    return new Response(JSON.stringify({ url: session.url }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Stripe checkout error:', error)
    return new Response(JSON.stringify({ error: error.message || 'Checkout session creation failed' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
