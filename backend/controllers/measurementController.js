import Measurement from "../models/measurementModel.js";
import Customer from "../models/customerModel.js";

/* =========================
    CREATE MEASUREMENT
========================= */
export const createMeasurement = async (req, res) => {
  const {
    customer, // ObjectId
    kameezLambai,
    aasteen,
    teera,
    chorai,
    kalarType,
    shalwarType,
    shalwarLambai,
    paancha,
    shalwarPocket,
    shalwarGhair,
    silaiType,
    damanType,
    kuffType,
    extraDetails
  } = req.body;

  if (!customer) {
    res.status(400);
    throw new Error("Customer is required");
  }

  // get customer data
  const existingCustomer = await Customer.findById(customer);

  if (!existingCustomer) {
    res.status(404);
    throw new Error("Customer not found");
  }

  const measurement = await Measurement.create({
    customer,
    customerName: existingCustomer.name,
    phone: existingCustomer.phone,

    kameezLambai,
    aasteen,
    teera,
    chorai,
    kalarType,
    shalwarType,
    shalwarLambai,
    paancha,
    shalwarPocket,
    shalwarGhair,
    silaiType,
    damanType,
    kuffType,
    extraDetails
  });

  res.status(201).json({
    success: true,
    data: measurement
  });
};

/* =========================
    GET ALL + SEARCH
========================= */
export const getMeasurements = async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { customerName: { $regex: req.query.search, $options: "i" } },
          { phone: { $regex: req.query.search, $options: "i" } }
        ]
      }
    : {};

  const measurements = await Measurement.find(keyword)
    .populate("customer", "name phone")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: measurements.length,
    data: measurements
  });
};

/* =========================
    GET SINGLE
========================= */
export const getMeasurementById = async (req, res) => {
  const measurement = await Measurement.findById(req.params.id).populate(
    "customer",
    "name phone"
  );

  if (!measurement) {
    res.status(404);
    throw new Error("Measurement not found");
  }

  res.status(200).json({
    success: true,
    data: measurement
  });
};

/* =========================
    UPDATE
========================= */
export const updateMeasurement = async (req, res) => {
  const measurement = await Measurement.findById(req.params.id);

  if (!measurement) {
    res.status(404);
    throw new Error("Measurement not found");
  }

  Object.assign(measurement, req.body);

  const updatedMeasurement = await measurement.save();

  res.status(200).json({
    success: true,
    data: updatedMeasurement
  });
};

/* =========================
    DELETE
========================= */
export const deleteMeasurement = async (req, res) => {
  const measurement = await Measurement.findById(req.params.id);

  if (!measurement) {
    res.status(404);
    throw new Error("Measurement not found");
  }

  await measurement.deleteOne();

  res.status(200).json({
    success: true,
    message: "Measurement deleted successfully"
  });
};