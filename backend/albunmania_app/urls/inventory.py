from django.urls import path

from albunmania_app.views.inventory import (
    inventory_bulk_sync,
    inventory_list,
    inventory_tap,
    inventory_wishlist,
    inventory_wishlist_toggle,
)

urlpatterns = [
    path('inventory/', inventory_list, name='inventory-list'),
    path('inventory/bulk/', inventory_bulk_sync, name='inventory-bulk-sync'),
    path('inventory/tap/', inventory_tap, name='inventory-tap'),
    path('inventory/wishlist/', inventory_wishlist, name='inventory-wishlist'),
    path('inventory/wishlist/toggle/', inventory_wishlist_toggle, name='inventory-wishlist-toggle'),
]
