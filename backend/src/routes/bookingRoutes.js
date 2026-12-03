const express = require('express');
const bookingController = require('../controllers/bookingController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createBookingSchema,
  updateBookingSchema,
  updateStatusSchema,
  listBookingsQuerySchema,
} = require('../validators/bookingValidator');

const router = express.Router();

router.use(requireAuth);

router.get('/', validate({ query: listBookingsQuerySchema }), bookingController.getBookings);
router.get('/:id', bookingController.getBookingById);
router.post('/', validate({ body: createBookingSchema }), bookingController.createBooking);
router.put('/:id', validate({ body: updateBookingSchema }), bookingController.updateBooking);
router.patch('/:id/status', validate({ body: updateStatusSchema }), bookingController.updateBookingStatus);
router.delete('/:id', bookingController.deleteBooking);

module.exports = router;
