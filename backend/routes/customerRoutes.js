import express from "express";
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  getCustomerProfile
} from "../controllers/customerController.js";
import  asyncHandler  from "../middlewares/asyncHandler.js";
//  

//initalize router and middleware
const router = express.Router();
// router.use(protectOwner)

router
  .route("/")
  .get(asyncHandler(getCustomers))
  .post(asyncHandler(createCustomer));

router
  .route("/:id")
  .get(asyncHandler(getCustomerById))
  .put(asyncHandler(updateCustomer))
  .delete(asyncHandler(deleteCustomer));

router
.get("/:id/profile", asyncHandler(getCustomerProfile));

export default router;