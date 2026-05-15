<?php

namespace App\Http\Controllers;

use App\Http\Resources\CategoryResource;
use App\Models\Category;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CategoryController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        // Hanya hitung quote dengan status 'approved'
        $categories = Category::withCount(['quotes' => function($query) {
            $query->where('status', 'approved');
        }])->orderBy('name')->get();

        return CategoryResource::collection($categories);
    }
}