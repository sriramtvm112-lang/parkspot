import random
import re
from decimal import Decimal
from io import BytesIO
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand
from PIL import Image, ImageDraw

from parking.models import ParkingSpot


User = get_user_model()


CITY_COORDINATES = {
    "Chennai": (13.0827, 80.2707),
    "Coimbatore": (11.0168, 76.9558),
    "Madurai": (9.9252, 78.1198),
    "Trichy": (10.7905, 78.7047),
    "Salem": (11.6643, 78.1460),
    "Tirunelveli": (8.7139, 77.7567),
    "Erode": (11.3410, 77.7172),
    "Vellore": (12.9165, 79.1325),
    "Thanjavur": (10.7867, 79.1378),
    "Hosur": (12.7409, 77.8253),
}


class Command(BaseCommand):
    help = "Seed dummy parking packages with minimum N records per city."

    def add_arguments(self, parser):
        parser.add_argument(
            "--per-city",
            type=int,
            default=15,
            help="Number of parking spots to create per city (default: 15).",
        )

    def handle(self, *args, **options):
        per_city = max(1, options["per_city"])
        owner = self._get_or_create_owner()
        removed = self._cleanup_non_tn_dummy_spots(owner)
        image_pool = self._get_image_pool()
        if not image_pool:
            image_pool = [self._ensure_seed_image()]

        created = 0
        updated_images = 0
        image_index = 0
        for city, (lat, lng) in CITY_COORDINATES.items():
            for index in range(1, per_city + 1):
                name = f"{city} Smart Parking Package {index:02d}"
                selected_image = image_pool[image_index % len(image_pool)]
                image_index += 1

                spot, was_created = ParkingSpot.objects.get_or_create(
                    name=name,
                    defaults={
                        "owner": owner,
                        "description": (
                            f"Secure parking package in {city} with instant booking, "
                            "CCTV monitoring, and easy access."
                        ),
                        "address": f"{100 + index}, Main Road, {city}",
                        "city": city,
                        "state": "Tamil Nadu",
                        "country": "India",
                        "pincode": f"{random.randint(100000, 999999)}",
                        "latitude": Decimal(str(round(lat + random.uniform(-0.03, 0.03), 8))),
                        "longitude": Decimal(str(round(lng + random.uniform(-0.03, 0.03), 8))),
                        "parking_type": random.choice(["covered", "outdoor", "underground", "indoor"]),
                        "is_paid": True,
                        "price_per_hour": Decimal(str(random.randint(40, 180))),
                        "price_per_day": Decimal(str(random.randint(350, 1400))),
                        "capacity": random.randint(10, 120),
                        "has_cctv": True,
                        "has_security": random.choice([True, True, False]),
                        "has_electric_charging": random.choice([True, False]),
                        "is_24_7": random.choice([True, True, False]),
                        "has_handicap_access": random.choice([True, False]),
                        "status": "approved",
                        "is_active": True,
                        "main_image": selected_image,
                    },
                )

                if was_created:
                    created += 1
                elif spot.main_image.name != selected_image:
                    spot.main_image = selected_image
                    spot.save(update_fields=["main_image"])
                    updated_images += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Removed {removed} non-Tamil Nadu dummy spots. "
                f"Dummy parking seed complete. Created {created} spots "
                f"({per_city} target per city across {len(CITY_COORDINATES)} cities). "
                f"Updated images for {updated_images} existing spots."
            )
        )

    def _get_or_create_owner(self):
        owner, created = User.objects.get_or_create(
            email="demo-owner@parkspotshare.local",
            defaults={
                "username": "demo_owner",
                "role": "owner",
                "first_name": "Demo",
                "last_name": "Owner",
            },
        )
        if created:
            owner.set_password("DemoOwner@123")
            owner.save(update_fields=["password"])
        return owner

    def _ensure_seed_image(self):
        image_name = "parking/demo/demo-parking-seed.png"
        if default_storage.exists(image_name):
            return image_name

        img = Image.new("RGB", (1200, 800), color=(18, 24, 42))
        draw = ImageDraw.Draw(img)
        draw.rectangle((90, 120, 1110, 690), outline=(99, 102, 241), width=8)
        draw.rectangle((120, 150, 1080, 660), fill=(24, 33, 58))
        draw.ellipse((520, 280, 680, 440), fill=(16, 185, 129))
        draw.text((460, 500), "ParkSpotShare Demo Parking", fill=(255, 255, 255))

        buffer = BytesIO()
        img.save(buffer, format="PNG")
        buffer.seek(0)
        default_storage.save(image_name, ContentFile(buffer.getvalue()))
        return image_name

    def _get_image_pool(self):
        static_images_dir = Path("static/images")
        if not static_images_dir.exists():
            return []

        image_files = []
        for path in sorted(static_images_dir.glob("*")):
            if path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
                continue
            image_files.append(path)

        if not image_files:
            return []

        media_paths = []
        for file_path in image_files:
            safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", file_path.name)
            target = f"parking/demo/library/{safe_name}"

            if not default_storage.exists(target):
                with file_path.open("rb") as img_file:
                    default_storage.save(target, ContentFile(img_file.read()))

            media_paths.append(target)

        return media_paths

    def _cleanup_non_tn_dummy_spots(self, owner):
        deleted_count, _ = ParkingSpot.objects.filter(
            owner=owner,
            name__icontains="Smart Parking Package",
        ).exclude(city__in=CITY_COORDINATES.keys()).delete()
        return deleted_count
