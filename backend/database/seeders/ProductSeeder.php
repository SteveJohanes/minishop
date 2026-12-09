<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'category' => 'electronics',
                'name' => 'Wireless Headphones',
                'description' => 'High-quality wireless headphones with clear sound.',
                'price' => 450000,
                'image' => 'https://placehold.co/600x400?text=Headphones',
                'stock' => 25,
            ],
            [
                'category' => 'electronics',
                'name' => 'Mechanical Keyboard',
                'description' => 'Mechanical keyboard with comfortable tactile switches.',
                'price' => 650000,
                'image' => 'https://placehold.co/600x400?text=Keyboard',
                'stock' => 15,
            ],
            [
                'category' => 'electronics',
                'name' => 'Wireless Mouse',
                'description' => 'Ergonomic wireless mouse for daily productivity.',
                'price' => 175000,
                'image' => 'https://placehold.co/600x400?text=Mouse',
                'stock' => 30,
            ],
            [
                'category' => 'electronics',
                'name' => 'USB-C Hub',
                'description' => 'Multiport USB-C hub for laptops and computers.',
                'price' => 250000,
                'image' => 'https://placehold.co/600x400?text=USB+Hub',
                'stock' => 20,
            ],
            [
                'category' => 'fashion',
                'name' => 'Classic T-Shirt',
                'description' => 'Comfortable cotton t-shirt for everyday wear.',
                'price' => 120000,
                'image' => 'https://placehold.co/600x400?text=T-Shirt',
                'stock' => 40,
            ],
            [
                'category' => 'fashion',
                'name' => 'Casual Hoodie',
                'description' => 'Soft and warm hoodie with a minimalist design.',
                'price' => 280000,
                'image' => 'https://placehold.co/600x400?text=Hoodie',
                'stock' => 18,
            ],
            [
                'category' => 'fashion',
                'name' => 'Running Sneakers',
                'description' => 'Lightweight sneakers suitable for daily activities.',
                'price' => 550000,
                'image' => 'https://placehold.co/600x400?text=Sneakers',
                'stock' => 12,
            ],
            [
                'category' => 'home-living',
                'name' => 'Desk Lamp',
                'description' => 'Modern LED desk lamp for your workspace.',
                'price' => 190000,
                'image' => 'https://placehold.co/600x400?text=Desk+Lamp',
                'stock' => 22,
            ],
            [
                'category' => 'home-living',
                'name' => 'Ceramic Mug',
                'description' => 'Minimalist ceramic mug for coffee and tea.',
                'price' => 75000,
                'image' => 'https://placehold.co/600x400?text=Mug',
                'stock' => 50,
            ],
            [
                'category' => 'accessories',
                'name' => 'Smart Watch',
                'description' => 'Smart watch with fitness tracking features.',
                'price' => 850000,
                'image' => 'https://placehold.co/600x400?text=Smart+Watch',
                'stock' => 10,
            ],
        ];

        foreach ($products as $item) {
            $category = Category::where('slug', $item['category'])->firstOrFail();

            Product::updateOrCreate(
                ['name' => $item['name']],
                [
                    'category_id' => $category->id,
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'image' => $item['image'],
                    'stock' => $item['stock'],
                ]
            );
        }
    }
}