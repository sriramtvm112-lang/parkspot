import random
import re
from decimal import Decimal
from pathlib import Path

import pandas as pd
from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from django.core.management.base import BaseCommand, CommandError

from parking.models import ParkingSpot


User = get_user_model()

DISTRICTS = [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore",
    "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram",
    "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai",
    "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai",
    "Ramanathapuram", "Ranipet", "Salem", "Sivagangai", "Tenkasi",
    "Thanjavur", "Theni", "Thiruvarur", "Thoothukudi", "Tirunelveli",
    "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Trichy",
    "Vellore", "Villupuram", "Virudhunagar",
]

DISTRICT_BASE_COORDS = {
    district: (
        Decimal(str(round(8.10 + (idx * 0.11), 6))),
        Decimal(str(round(76.20 + (idx * 0.11), 6))),
    )
    for idx, district in enumerate(DISTRICTS)
}

REQUIRED_COLUMNS = {
    "parking_name",
    "district",
    "address",
    "landmark",
    "price_per_hour",
    "total_slots",
    "available_slots",
    "is_available",
    "package_name",
}


class Command(BaseCommand):
    help = "Import Tamil Nadu parking dummy data from xlsx into ParkingSpot."

    def add_arguments(self, parser):
        parser.add_argument("xlsx_path", type=str, help="Absolute path to Tamil Nadu xlsx file.")
        parser.add_argument(
            "--replace-demo",
            action="store_true",
            help="Remove old demo owner parking records before importing.",
        )

    def handle(self, *args, **options):
        xlsx_path = Path(options["xlsx_path"])
        if not xlsx_path.exists():
            raise CommandError(f"File not found: {xlsx_path}")

        df = pd.read_excel(xlsx_path)
        missing = REQUIRED_COLUMNS - set(df.columns)
        if missing:
            raise CommandError(f"Missing required columns: {sorted(missing)}")

        owner = self._get_or_create_owner()
        if options.get("replace_demo"):
            deleted, _ = ParkingSpot.objects.filter(owner=owner).delete()
            self.stdout.write(self.style.WARNING(f"Deleted {deleted} old demo records."))

        image_pool = self._get_image_pool()
        if not image_pool:
            raise CommandError("No images found in static/images. Add parking images and retry.")

        created = 0
        updated = 0
        image_index = 0

        for row_index, row in df.iterrows():
            district = str(row.get("district", "")).strip()
            if district not in DISTRICT_BASE_COORDS:
                continue

            base_lat, base_lng = DISTRICT_BASE_COORDS[district]
            jitter_lat = Decimal(str(round(random.uniform(-0.02, 0.02), 6)))
            jitter_lng = Decimal(str(round(random.uniform(-0.02, 0.02), 6)))

            total_slots = int(row.get("total_slots", 1) or 1)
            available_slots = int(row.get("available_slots", 0) or 0)
            is_available = bool(row.get("is_available", True))
            package = str(row.get("package_name", "")).strip().lower()
            parking_type = self._package_to_parking_type(package)
            selected_image = image_pool[image_index % len(image_pool)]
            image_index += 1

            parking_name = str(row.get("parking_name", "")).strip()
            address = str(row.get("address", "")).strip()
            landmark = str(row.get("landmark", "")).strip()

            defaults = {
                "owner": owner,
                "description": (
                    f"{landmark}. {district} district parking package ({row.get('package_name', 'Standard')}). "
                    f"Available slots: {available_slots}/{total_slots}."
                ),
                "address": f"{address}, Near {landmark}" if landmark else address,
                "city": district,
                "state": "Tamil Nadu",
                "country": "India",
                "pincode": self._pseudo_pincode(district, row_index),
                "latitude": base_lat + jitter_lat,
                "longitude": base_lng + jitter_lng,
                "parking_type": parking_type,
                "is_paid": True,
                "price_per_hour": Decimal(str(row.get("price_per_hour", 0))).quantize(Decimal("0.01")),
                "price_per_day": (Decimal(str(row.get("price_per_hour", 0))) * Decimal("10")).quantize(Decimal("0.01")),
                "capacity": max(total_slots, 1),
                "has_cctv": True,
                "has_security": package in {"vip parking", "premium parking", "business parking"},
                "has_electric_charging": package in {"premium parking", "business parking"},
                "is_24_7": package in {"vip parking", "business parking"},
                "has_handicap_access": True,
                "status": "approved",
                "is_active": True,
                "main_image": selected_image,
            }

            obj, was_created = ParkingSpot.objects.update_or_create(
                owner=owner,
                name=parking_name,
                city=district,
                defaults=defaults,
            )
            if was_created:
                created += 1
            else:
                updated += 1

        districts_in_db = sorted(
            set(
                ParkingSpot.objects.filter(owner=owner)
                .values_list("city", flat=True)
            )
        )
        self.stdout.write(
            self.style.SUCCESS(
                f"Import complete. Created={created}, Updated={updated}, "
                f"Rows={len(df)}, Districts={len(districts_in_db)}"
            )
        )
        self.stdout.write(f"Districts: {districts_in_db}")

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

    def _get_image_pool(self):
        static_images_dir = Path("static/images")
        if not static_images_dir.exists():
            return []

        media_paths = []
        for file_path in sorted(static_images_dir.glob("*")):
            if file_path.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
                continue
            safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", file_path.name)
            target = f"parking/demo/library/{safe_name}"

            if not default_storage.exists(target):
                with file_path.open("rb") as fh:
                    default_storage.save(target, ContentFile(fh.read()))
            media_paths.append(target)
        return media_paths

    def _package_to_parking_type(self, package_name):
        if "vip" in package_name:
            return "covered"
        if "premium" in package_name:
            return "underground"
        if "business" in package_name:
            return "indoor"
        return "outdoor"

    def _pseudo_pincode(self, district, row_index):
        seed = abs(hash(f"{district}-{row_index}")) % 900000
        return str(100000 + seed)
