"""Inventory wishlist endpoints — list + toggle."""
import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status

from albunmania_app.models import Album, Sticker, UserSticker


@pytest.fixture
def album(db):
    return Album.objects.create(name='Mundial 26', slug='mundial-26', edition_year=2026)


@pytest.fixture
def sticker_a(db, album):
    return Sticker.objects.create(album=album, number='1', name='A')


@pytest.fixture
def sticker_b(db, album):
    return Sticker.objects.create(album=album, number='2', name='B')


@pytest.fixture
def authed(db, api_client):
    user = get_user_model().objects.create_user(email='wish@example.com', password='pass1234')
    api_client.force_authenticate(user=user)
    return api_client, user


@pytest.mark.django_db
def test_wishlist_list_requires_auth(api_client):
    response = api_client.get(reverse('inventory-wishlist'))
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
def test_wishlist_toggle_requires_auth(api_client):
    response = api_client.post(reverse('inventory-wishlist-toggle'), {'sticker': 1, 'wanted': True}, format='json')
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
def test_wishlist_list_returns_only_wanted_rows(authed, sticker_a, sticker_b):
    client, user = authed
    UserSticker.objects.create(user=user, sticker=sticker_a, count=0, wanted=True)
    UserSticker.objects.create(user=user, sticker=sticker_b, count=1, wanted=False)

    response = client.get(reverse('inventory-wishlist'))

    assert response.status_code == status.HTTP_200_OK
    body = response.json()
    assert len(body) == 1
    assert body[0]['sticker'] == sticker_a.id
    assert body[0]['wanted'] is True


@pytest.mark.django_db
def test_wishlist_toggle_creates_row_marked_wanted(authed, sticker_a):
    client, user = authed

    response = client.post(
        reverse('inventory-wishlist-toggle'),
        {'sticker': sticker_a.id, 'wanted': True},
        format='json',
    )

    assert response.status_code == status.HTTP_200_OK
    entry = UserSticker.objects.get(user=user, sticker=sticker_a)
    assert entry.wanted is True
    assert entry.count == 0


@pytest.mark.django_db
def test_wishlist_toggle_unmarks_existing_row_preserving_count(authed, sticker_a):
    client, user = authed
    UserSticker.objects.create(user=user, sticker=sticker_a, count=2, wanted=True)

    response = client.post(
        reverse('inventory-wishlist-toggle'),
        {'sticker': sticker_a.id, 'wanted': False},
        format='json',
    )

    assert response.status_code == status.HTTP_200_OK
    entry = UserSticker.objects.get(user=user, sticker=sticker_a)
    assert entry.wanted is False
    assert entry.count == 2


@pytest.mark.django_db
def test_wishlist_toggle_rejects_unknown_sticker(authed):
    client, _ = authed

    response = client.post(
        reverse('inventory-wishlist-toggle'),
        {'sticker': 9999, 'wanted': True},
        format='json',
    )

    assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
def test_wishlist_isolates_users(api_client, sticker_a):
    User = get_user_model()
    owner = User.objects.create_user(email='owner@example.com', password='pass1234')
    other = User.objects.create_user(email='other@example.com', password='pass1234')
    UserSticker.objects.create(user=owner, sticker=sticker_a, wanted=True)

    api_client.force_authenticate(user=other)
    response = api_client.get(reverse('inventory-wishlist'))

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == []
