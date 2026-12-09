<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;

class OrderController extends Controller
{
    // GET /api/orders
    public function index()
    {
        $orders = Order::with('items')
            ->latest()
            ->get();

        return response()->json([
            'success' => true,
            'data' => $orders,
        ]);
    }

    // GET /api/orders/{id}
    public function show(Order $order)
    {
        return response()->json([
            'success' => true,
            'data' => $order->load('items'),
        ]);
    }
}
