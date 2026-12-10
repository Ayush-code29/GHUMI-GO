
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Bike from "../models/Bike.js";

import {
  USER_ROLES,
  ACCOUNT_STATUS,
  VERIFICATION_STATUS,
  BIKE_STATUS,
  BIKE_TYPES,
  FUEL_TYPES,
  TRANSMISSION_TYPES
} from "../utils/constants.js";

const DEMO_EMAIL = "demo.owner@ghumigo.test";
const SEED_PREFIX = "GG-DEMO-";

const demoBikes = [
  {
    brand: "Honda",
    model: "Activa 6G",
    modelYear: 2024,
    bikeType: BIKE_TYPES.SCOOTER,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.AUTOMATIC,
    pricePerDay: 350,
    securityDeposit: 1000,
    description: "Comfortable and reliable scooter, perfect for daily campus rides and short trips around Bhopal.",
    features: ["Helmet included", "Comfortable seating", "Good mileage"],
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39"
  },
  {
    brand: "Royal Enfield",
    model: "Classic 350",
    modelYear: 2023,
    bikeType: BIKE_TYPES.MOTORCYCLE,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.MANUAL,
    pricePerDay: 900,
    securityDeposit: 3000,
    description: "A comfortable cruiser for longer rides and weekend exploration around Bhopal.",
    features: ["Helmet included", "Cruiser seating", "Disc brakes"],
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc"
  },
  {
    brand: "Bajaj",
    model: "Pulsar NS200",
    modelYear: 2024,
    bikeType: BIKE_TYPES.MOTORCYCLE,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.MANUAL,
    pricePerDay: 650,
    securityDeposit: 2000,
    description: "Sporty motorcycle with responsive performance, suitable for campus commuting and city rides.",
    features: ["Helmet included", "Sporty styling", "Disc brakes"],
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39"
  },
  {
    brand: "TVS",
    model: "Apache RTR 160",
    modelYear: 2023,
    bikeType: BIKE_TYPES.MOTORCYCLE,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.MANUAL,
    pricePerDay: 500,
    securityDeposit: 1500,
    description: "A practical and sporty bike for everyday travel between hostel, classes and nearby places.",
    features: ["Helmet included", "LED lighting", "Digital console"],
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc"
  },
  {
    brand: "Suzuki",
    model: "Access 125",
    modelYear: 2024,
    bikeType: BIKE_TYPES.SCOOTER,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.AUTOMATIC,
    pricePerDay: 300,
    securityDeposit: 1000,
    description: "Easy to ride automatic scooter with comfortable seating for everyday campus travel.",
    features: ["Helmet included", "Storage space", "Comfortable seat"],
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39"
  },
  {
    brand: "Hero",
    model: "Splendor Plus",
    modelYear: 2022,
    bikeType: BIKE_TYPES.MOTORCYCLE,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.MANUAL,
    pricePerDay: 250,
    securityDeposit: 800,
    description: "Budget-friendly and dependable motorcycle for affordable daily commuting around campus.",
    features: ["Helmet included", "Fuel efficient", "Lightweight"],
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc"
  },
  {
    brand: "TVS",
    model: "Jupiter 125",
    modelYear: 2024,
    bikeType: BIKE_TYPES.SCOOTER,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.AUTOMATIC,
    pricePerDay: 350,
    securityDeposit: 1000,
    description: "Spacious and convenient scooter for comfortable everyday rides and local errands.",
    features: ["Helmet included", "Large storage", "Comfortable seating"],
    image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39"
  },
  {
    brand: "Bajaj",
    model: "Pulsar 150",
    modelYear: 2023,
    bikeType: BIKE_TYPES.MOTORCYCLE,
    fuelType: FUEL_TYPES.PETROL,
    transmission: TRANSMISSION_TYPES.MANUAL,
    pricePerDay: 450,
    securityDeposit: 1500,
    description: "Reliable all-rounder motorcycle for students who need a practical city and campus ride.",
    features: ["Helmet included", "Comfortable riding position", "Disc brakes"],
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc"
  }
];

const seedBikes = async () => {
  try {
    await connectDB();

    // Create or reuse a dedicated demo owner.
    const owner = await User.findOneAndUpdate(
      { email: DEMO_EMAIL },
      {
        $set: {
          name: "Ghumi-Go Demo Owner",
          email: DEMO_EMAIL,
          role: USER_ROLES.OWNER,
          authProvider: "google",
          accountStatus: ACCOUNT_STATUS.ACTIVE,
          studentVerificationStatus: VERIFICATION_STATUS.VERIFIED,
          ownerVerificationStatus: VERIFICATION_STATUS.VERIFIED
        }
      },
      {
        new: true,
        upsert: true,
        runValidators: true
      }
    );

    // Remove only records created by this demo seed.
    await Bike.deleteMany({
      registrationNumber: {
        $regex: `^${SEED_PREFIX}`
      }
    });

    const bikes = demoBikes.map((bike, index) => ({
      owner: owner._id,
      brand: bike.brand,
      model: bike.model,
      modelYear: bike.modelYear,
      bikeType: bike.bikeType,
      fuelType: bike.fuelType,
      transmission: bike.transmission,
      pricePerDay: bike.pricePerDay,
      securityDeposit: bike.securityDeposit,
      description: bike.description,
      features: bike.features,

      registrationNumber: `${SEED_PREFIX}${String(index + 1).padStart(3, "0")}`,

      location: {
        campus: "Maulana Azad National Institute of Technology",
        area: "MANIT Campus, Bhopal",
        pickupInstructions: "Contact the demo owner for pickup details."
      },

      images: [
        {
          url: bike.image,
          publicId: `demo-bike-${index + 1}`
        }
      ],

      status: BIKE_STATUS.AVAILABLE,
      verificationStatus: VERIFICATION_STATUS.VERIFIED,
      averageRating: 0,
      totalReviews: 0,
      totalRentals: 0,
      approvedAt: new Date()
    }));

    await Bike.insertMany(bikes);

    console.log(`Successfully seeded ${bikes.length} demo bikes.`);
    console.log(`Demo owner: ${DEMO_EMAIL}`);
  } catch (error) {
    console.error("Bike seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedBikes();
