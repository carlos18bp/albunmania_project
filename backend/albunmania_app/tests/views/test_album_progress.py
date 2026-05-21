"""Album progress endpoint — per-team + overall ownership stats."""
import pytest
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status

from albunmania_app.models import Album, Sticker, UserSticker


@pytest.fixture
def album(db):
    return Album.objects.create(name='Mundial 26', slug='mundial-26', edition_year=2026)


@pytest.fixture
def stickers(db, album):
    """4 stickers split across 2 teams (Brasil x2, Argentina x2)."""
    return [
        Sticker.objects.create(album=album, number='1', name='Player A', team='Brasil'),
        Sticker.objects.create(album=album, number='2', name='Player B', team='Brasil'),
        Sticker.objects.create(album=album, number='3', name='Player C', team='Argentina'),
        Sticker.objects.create(album=album, number='4', name='Player D', team='Argentina'),
    ]


@pytest.fixture
def authed(db, api_client):
    user = get_user_model().objects.create_user(email='album@example.com', password='pass1234')
    api_client.force_authenticate(user=user)
    return api_client, user


@pytest.mark.django_db
def test_progress_requires_auth(api_client, album):
    response = api_client.get(reverse('album-progress', args=[album.slug]))
    assert response.status_code == status.HTTP_401_UNAUTHORIZED


@pytest.mark.django_db
def test_progress_returns_zero_when_user_has_no_stickers(authed, stickers, album):
    client, _ = authed

    response = client.get(reverse('album-progress', args=[album.slug]))

    assert response.status_code == status.HTTP_200_OK
    body = response.json()
    assert body['overall'] == {'owned': 0, 'total': 4, 'pct': 0.0}
    teams = {entry['team']: entry for entry in body['by_team']}
    assert teams['Brasil'] == {'team': 'Brasil', 'owned': 0, 'total': 2, 'pct': 0.0}
    assert teams['Argentina'] == {'team': 'Argentina', 'owned': 0, 'total': 2, 'pct': 0.0}


@pytest.mark.django_db
def test_progress_counts_owned_stickers_by_team(authed, stickers, album):
    client, user = authed
    UserSticker.objects.create(user=user, sticker=stickers[0], count=1)
    UserSticker.objects.create(user=user, sticker=stickers[2], count=3)

    response = client.get(reverse('album-progress', args=[album.slug]))

    assert response.status_code == status.HTTP_200_OK
    body = response.json()
    assert body['overall'] == {'owned': 2, 'total': 4, 'pct': 50.0}
    teams = {entry['team']: entry for entry in body['by_team']}
    assert teams['Brasil']['owned'] == 1
    assert teams['Brasil']['pct'] == 50.0
    assert teams['Argentina']['owned'] == 1
    assert teams['Argentina']['pct'] == 50.0


@pytest.mark.django_db
def test_progress_treats_count_zero_as_not_owned(authed, stickers, album):
    client, user = authed
    UserSticker.objects.create(user=user, sticker=stickers[0], count=0, wanted=True)

    response = client.get(reverse('album-progress', args=[album.slug]))

    assert response.status_code == status.HTTP_200_OK
    assert response.json()['overall']['owned'] == 0


@pytest.mark.django_db
def test_progress_returns_404_for_unknown_album(authed):
    client, _ = authed

    response = client.get(reverse('album-progress', args=['unknown-slug']))

    assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
def test_progress_isolates_users(authed, stickers, album):
    client, user = authed
    other = get_user_model().objects.create_user(email='other@example.com', password='pass1234')
    UserSticker.objects.create(user=other, sticker=stickers[0], count=1)

    response = client.get(reverse('album-progress', args=[album.slug]))

    assert response.status_code == status.HTTP_200_OK
    assert response.json()['overall']['owned'] == 0
