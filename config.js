/* The only file to edit for everyday changes. */
window.BOOK = {
  /* "launch" sells the book. "waitlist" hides buying and collects names for the launch. */
  mode: "waitlist",

  /* true shows the site with pretend payments and sends nothing anywhere. */
  demo: false,

  /* Prices in Ghana cedis. If you change these, change them in netlify/functions/_lib.js too. */
  prices: { ebook: 150, print: 200, both: 300 },
  accraDelivery: 30,

  /* One to one session, in Ghana cedis */
  coachingPrice: 5000,

  freeCopyEvery: 10,

  /* What buyers are told about printed copies */
  printPromise: "Delivery starts on 19 April 2027",
  launchDate: "Saturday 3 April 2027",

  affiliatePercent: 15,

  /* Paystack PUBLIC key only (starts with pk_). The secret key lives in Netlify. */
  paystackKey: "pk_live_ced0a82e95e51f80353aff57558395c9d79debff",

  whatsapp: "233538860811",
  email: "admin@glorianorvor.com",
  /* Used only on launch day, for paid ebooks */
  api: "/.netlify/functions/",

  /* The Google Sheet's web app. It saves every signup and sends the emails. */
  sheet: "",
  /* Kit form that collects book readers */
  kitForm: "10380108"
};
