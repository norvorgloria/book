/* The only file to edit for everyday changes. */
window.BOOK = {
  /* "launch" sells the book. "waitlist" hides buying and collects names for the launch. */
  mode: "waitlist",

  /* true shows the site with pretend payments and sends nothing anywhere. */
  demo: false,

  /* true offers the early draft to people who have just read Chapter 1. The main page never mentions it. */
  early: true,

  /* Prices in Ghana cedis. If you change these, change them in supabase/book/index.ts too. */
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
  /* Checks payments with Paystack and opens paid ebooks */
  api: "https://hvuksdrxruvstvbgtyxe.supabase.co/functions/v1/book",

  /* Public key of the same service. It is safe to be seen. */
  apiKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh2dWtzZHJ4cnV2c3R2Ymd0eXhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc5Mzc1MTYsImV4cCI6MjExMzUxMzUxNn0.4uWeEnHrs8Ya3Llf3Ypsi66xbliplgrKAkcnFHIq2dY",

  /* The Google Sheet's web app. It saves every signup and sends the emails. */
  sheet: "https://script.google.com/macros/s/AKfycbycqEHJ5OWwZ0d5ObtJYzS9kAXfGCMXHrtA_V8EKm6ZT1NkrJ2CtY8mpNji4ajLJI8HSw/exec",
  /* Kit form that collects book readers */
  kitForm: "10380108"
};
