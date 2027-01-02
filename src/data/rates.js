// Prices used by the automatic quotation. Nothing is listed until it is filled in
// here: a service without a price is quoted as "To be confirmed".
//
// Key:   the address of the service, as in navigation.js, or "product:" and the
//        designer's name for it (wardrobe, kitchen, curtain ... see src/tools/products.js).
// Value: [price in QAR, unit]. Units: "m2", "m", "pc", "set", "hour", "day", "month", "job".
//        A designed product priced by "m2" uses its width times its height.
//
// Example (with your own prices):
//   "/painting-services-qatar": [price, "m2"],
//   "product:wardrobe": [price, "m2"],
export const rates = {};
