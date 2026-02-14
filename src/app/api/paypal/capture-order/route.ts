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

        const { orderID } = await req.json();

        const accessToken = await getAccessToken();

        const res = await fetch(`${PAYPAL_API}/v2/checkout/orders/${orderID}/capture`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`
            }
        });

        const capture = await res.json();

        if (capture.status === "COMPLETED") {

            return NextResponse.json({ success: true, capture });

        }

        return NextResponse.json({ error: "Capture Failed", details: capture }, { status: 400 });

    } catch (err) {

        return NextResponse.json({ error: "Failed To Capture Order" }, { status: 500 });

    }

};