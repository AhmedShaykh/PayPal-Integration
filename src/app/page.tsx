"use client";
import { PayPalButtons, PayPalScriptProvider } from "@paypal/react-paypal-js";

const Home = () => {

    const createOrder = async () => {

        const res = await fetch("/api/paypal/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ amount: "10.00" })
        });

        const order = await res.json();

        return order.id;

    };

    const onApprove = async (data: { orderID: string }) => {

        const res = await fetch("/api/paypal/capture-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderID: data.orderID })
        });

        const result = await res.json();

        if (result.success) {

            alert("Payment Successful!");

            console.log("Capture details:", result.capture);

        } else {

            alert("Payment Failed");

        }

    };

    const onError = (err: any) => {

        console.error("PayPal Error:", err);

        alert("Something Went Wrong With PayPal");

    };

    return (
        <div className="h-full w-full mx-auto my-4 px-4">
            <PayPalScriptProvider options={{
                clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!,
                currency: "USD",
                intent: "capture",
                "disable-funding": "paylater"
            }}>
                <div className="flex flex-col gap-2 max-w-[500px] mx-auto w-full">
                    <h1 className="text-3xl mb-4 text-center font-black">
                        Checkout with PayPal
                    </h1>

                    <PayPalButtons
                        style={{ layout: "vertical" }}
                        createOrder={createOrder}
                        onApprove={onApprove}
                        onError={onError}
                    />
                </div>
            </PayPalScriptProvider>
        </div>
    );
};

export default Home;