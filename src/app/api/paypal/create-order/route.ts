import { NextResponse } from "next/server";

const PAYPAL_API = "https://api-m.sandbox.paypal.com";

async function getAccessToken() {

    const auth = Buffer.from(`${process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64");

    const res = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
        method: "POST",
        headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: "grant_type=client_credentials"
    });

    const data = await res.json();

    return data.access_token;

};

export async function POST(req: Request) {

    try {

        const { amount } = await req.json();

        const accessToken = await getAccessToken();

        const res = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            },
            body: JSON.stringify({
                intent: "CAPTURE",
                purchase_units: [{
                    amount: {
                        currency_code: "USD",
                        value: amount || "10.00"
                    }
                }],
                application_context: {
                    brand_name: "Your Brand",
                    landing_page: "BILLING",
                    user_action: "PAY_NOW"
                }
            })
        });

        const order = await res.json();

        return NextResponse.json({ id: order.id });

    } catch (err) {

        return NextResponse.json({ error: "Failed To Create Order" }, { status: 500 });

    }

};